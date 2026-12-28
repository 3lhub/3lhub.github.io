import { request } from '../core/api.js'
import * as storage from '../core/storage.js'
import { isSmallChild } from '../core/compatibility.js'
import { isForbidden } from '../config/adult.js'
import { AGE_GROUPS, FAMILY_AGE, LIST_AGE, flattenReleases, minimalAge } from '../config/ratings.js'
import { WIDE, WIDE_REGIONS } from '../config/regions.js'
import { applyFilters, buildQuery, compare, matches } from './query.js'
import * as providers from './providers.js'

/*
 * Turns a collection and one or more platforms into pages of cards.
 */
const PORTION = 20
const TITLES = { uk: 'uk-UA', en: 'en-US', ru: 'ru-RU' }

const KEEP = ['id', 'title', 'name', 'original_title', 'original_name', 'poster_path', 'backdrop_path', 'overview', 'vote_average',
    'vote_count', 'release_date', 'first_air_date', 'genre_ids', 'origin_country', 'original_language', 'popularity', 'adult']

// Hebrew, Arabic, Indic, Thai, Hangul, kana and CJK: unreadable without a translation.
const FOREIGN = /[\u0590-\u109f\u1100-\u11ff\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/

export function settings() {
    return {
        language: contentLanguage(),
        min_votes: storage.get('min_votes'),
        only_released: Boolean(Lampa.Storage.field('tmdb_only_released')),
        small_child: isSmallChild(),
        kids_age: storage.get('kids_age'),
        kids_hide_unknown: storage.get('kids_hide_unknown'),
        kids_runtime: parseInt(storage.get('kids_runtime'), 10) || 0,
        hide_watched: storage.get('hide_watched'),
        hide_russian: storage.get('hide_russian')
    }
}

function contentLanguage() {
    const choice = storage.get('content_lang')
    const own = Lampa.Storage.field('tmdb_lang') || 'en'

    if (choice === 'lampa') return own

    // Lampa in Polish, say: the interface is English, but the titles can still be Polish.
    return TITLES[choice === 'auto' ? Lampa.Storage.get('language', 'uk') : choice] || own
}

/**
 * target: { platform, region, mode } -> sources of queries. The widest catalogue is several countries plus the platform's
 * own networks, whose series are often missing from JustWatch.
 */
export function sourcesOf(target) {
    const p = target.platform
    const build = (mode, region) => ({
        mode,
        region,
        monetization: storage.get('monetization'),
        providers: mode === 'provider' ? providers.resolve(p, region) : [],
        networks: p.networks || [],
        companies: p.companies || [],
        studio: p.kind === 'studio'
    })

    if (target.mode === 'any') return [build('any', '')]
    if (target.mode !== 'provider' || target.region !== WIDE) return [build(target.mode, target.region)]

    const countries = WIDE_REGIONS.slice(0, storage.get('light') ? 3 : WIDE_REGIONS.length)
        .map(region => build('provider', region))
        .filter(source => source.providers.length)
    const own = build('origin', '')

    // Films of a studio are not necessarily on its service, so companies are only used when there is nothing else.
    if (countries.length) own.companies = []

    return countries.concat(own)
}

// Platforms of one region share a request: with_watch_providers=8|350. The same goes for networks and studios.
export function mergeSources(sources) {
    const groups = {}

    sources.forEach(source => {
        const key = source.mode === 'provider' ? 'p:' + source.region : source.studio ? 's' : 'o'
        const group = groups[key]

        if (!group) return void (groups[key] = storage.clone(source))

        ;['providers', 'networks', 'companies'].forEach(name => {
            source[name].forEach(id => { if (group[name].indexOf(id) < 0) group[name].push(id) })
        })
    })

    return Object.keys(groups).map(key => groups[key])
}

export function cardKey(card) {
    return (card.name || card.original_name ? 'tv' : 'movie') + ':' + card.id
}

export function slim(card) {
    const result = {}

    KEEP.forEach(name => { if (card[name] !== undefined) result[name] = card[name] })
    result.source = 'tmdb'

    return result
}

// The 18+ section keeps only what TMDB marks as adult.
function pickAdultPage(json) {
    return { total_pages: json.total_pages || 0, results: (json.results || []).filter(c => c.adult === true).map(slim) }
}

function pickAdultCheck(json) {
    const keywords = ((json.keywords && (json.keywords.keywords || json.keywords.results)) || []).map(k => k.name)

    return { allowed: !isForbidden(keywords.concat(json.title, json.original_title, json.overview, json.tagline)) }
}

function pickPage(json) {
    return { total_pages: json.total_pages || 0, results: (json.results || []).filter(c => !c.adult).map(slim) }
}

function pickDetails(json) {
    const ratings = json.release_dates ? flattenReleases(json.release_dates.results) : json.content_ratings && json.content_ratings.results

    return { seasons: json.number_of_seasons || 0, age: minimalAge(ratings) }
}

// A title of a fixed list: the card itself, its rating and where it can be watched.
function pickListed(json) {
    const regions = (json['watch/providers'] && json['watch/providers'].results) || {}
    const watch = {}

    Object.keys(regions).forEach(code => {
        ;['flatrate', 'free', 'ads'].forEach(type => (regions[code][type] || []).forEach(p => {
            watch[code] = watch[code] || []
            if (watch[code].indexOf(p.provider_id) < 0) watch[code].push(p.provider_id)
        }))
    })

    json.genre_ids = (json.genres || []).map(g => g.id)

    return {
        card: slim(json),
        age: minimalAge(json.content_ratings && json.content_ratings.results),
        runtime: (json.episode_run_time || [])[0] || (json.last_episode_to_air || {}).runtime || 0,
        networks: (json.networks || []).map(n => n.id),
        watch
    }
}

// Film lists carry no country, so it is asked for Russian-language films only.
function pickCountries(json) {
    return { countries: (json.origin_country || []).concat((json.production_countries || []).map(c => c.iso_3166_1)) }
}

/** true or false, or null when the country decides and is not known yet. */
export function isRussian(language, countries) {
    const list = countries || []

    if (list.indexOf('RU') >= 0 || list.indexOf('SU') >= 0) return true
    if (language !== 'ru') return false

    // Ukrainian titles shot in Russian are not Russian ones.
    return list.length ? list.indexOf('UA') < 0 : null
}

function pickNames(json) {
    return { title: json.title || json.name || '', overview: json.overview || '', poster_path: json.poster_path || '' }
}

function pickParts(json) {
    return { results: (json.parts || []).filter(c => !c.adult && c.release_date).map(slim) }
}

// First of every list, then second of every list, without duplicates.
export function interleave(lists, seen) {
    const result = []
    const longest = lists.reduce((max, l) => Math.max(max, l.length), 0)

    for (let i = 0; i < longest; i++) {
        lists.forEach(l => {
            const card = l[i]

            if (!card || seen[cardKey(card)]) return

            seen[cardKey(card)] = true
            result.push(card)
        })
    }

    return result
}

function isWatched(card) {
    try {
        if (Lampa.Favorite.check(card).viewed) return true

        return !card.original_name && Lampa.Timeline.watched(card) >= 90
    }
    catch (e) {
        return false
    }
}

/**
 * A reader of one collection. Options: { collection, targets, filters, everywhere }.
 * Every spec is a stream: its sources (countries, networks) are read page by page and merged in the order of the sort key.
 * `everywhere` shows titles of fixed lists on any platform.
 * reader.next(done) -> done(error, { results, stale }); reader.ended says that nothing is left.
 */
export function createReader(options) {
    const handles = []
    const seen = {}
    const conf = settings()
    const brand = options.collection.brand
    const sources = mergeSources(options.targets.reduce((all, target) => all.concat(sourcesOf(target)), []))
    let destroyed = false

    const streams = options.collection.specs.map(createStream).filter(Boolean)
    const reader = { page: 0, ended: !streams.length, possible: streams.length > 0, next, cancel }

    function createStream(original) {
        let spec = applyFilters(original, options.filters)

        if (spec && options.collection.group === 'kids' && conf.kids_runtime && spec.media === 'tv') spec = applyFilters(spec, { max_runtime: conf.kids_runtime })
        if (!spec) return null
        if (spec.ids) return { spec, sources: [], queue: spec.ids.slice() }

        if (spec.collections) return { spec, sources: [], sorted: null }

        const readable = sources.filter(source => buildQuery(spec, source, conf, 1, brand))

        return readable.length ? { spec, sources: readable.map(source => ({ source, page: 0, total: 1, cards: [] })) } : null
    }

    function ask(path, params, kind, done, pick) {
        handles.push(request(path, params, kind, (error, json, info) => {
            if (!destroyed) done(error, json, info)
        }, pick))
    }

    function next(done) {
        step(done, [], 0)
    }

    // Per-title checks can empty a portion, so keep reading until there is something to show.
    function step(done, collected, depth) {
        const active = streams.filter(s => !finished(s))

        if (!active.length) {
            reader.ended = true

            return done(null, { results: collected })
        }

        parallel(active, take, answers => {
            const failed = answers.filter(a => a.error)

            if (failed.length === active.length) return done(collected.length ? null : failed[0].error, { results: collected })

            const results = collected.concat(interleave(answers.map(a => a.cards), {}))
            const stale = answers.some(a => a.stale)

            reader.page++
            reader.ended = streams.every(finished)

            if (results.length < 10 && !reader.ended && depth < 4) step(done, results, depth + 1)
            else done(null, { results, stale })
        })
    }

    function parallel(items, run, done) {
        const answers = []
        let wait = items.length

        if (!wait) return done(answers)

        items.forEach((item, index) => run(item, answer => {
            answers[index] = answer

            if (--wait === 0) done(answers)
        }))
    }

    function finished(stream) {
        if (stream.spec.ids) return !stream.queue.length && !(stream.sorted && stream.sorted.length)

        if (stream.spec.collections) return Boolean(stream.sorted && !stream.sorted.length)

        return stream.sources.every(s => !s.cards.length && s.page >= s.total)
    }

    // The next portion of a stream, checked and ready to show.
    function take(stream, done) {
        const ready = (error, cards, stale) => {
            if (error) return done({ error, cards: [] })

            const fresh = conf.hide_watched ? cards.filter(c => !isWatched(c)) : cards

            dropRussian(fresh, stream.spec.media, kept => verify(kept, stream.spec, checked => translate(checked, stream.spec.media, named => done({ cards: named, stale }))))
        }

        if (stream.spec.ids) return takeListed(stream, ready)

        if (stream.spec.collections) return takeFranchise(stream, ready)

        collect(stream, [], false, ready)
    }

    // All films of a franchise in the order of release; announced ones without a date are left out.
    function takeFranchise(stream, done) {
        const cut = stale => done(null, stream.sorted.splice(0, PORTION), stale)

        if (stream.sorted) return cut(false)

        parallel(stream.spec.collections, (id, ready) => {
            ask('collection/' + id, { language: conf.language }, options.collection.ttl, (error, json, info) => ready({ error, json, stale: info && info.stale }), pickParts)
        }, answers => {
            const good = answers.filter(a => !a.error)

            if (!good.length) return done(answers[0].error, [])

            stream.sorted = interleave(good.map(a => a.json.results.map(slim)), {}).sort((a, b) => compare('old', a, b))
            cut(good.some(a => a.stale))
        })
    }

    function collect(stream, cards, stale, done) {
        const hungry = stream.sources.filter(s => !s.cards.length && s.page < s.total)

        parallel(hungry, (item, ready) => loadPage(stream.spec, item, ready), answers => {
            const failed = answers.filter(a => a.error)

            // A country that does not answer after retries is left out; the rest is still worth showing.
            if (failed.length && failed.length === stream.sources.filter(s => s.cards.length || s.page < s.total || s.failed).length) {
                stream.sources.forEach(s => { delete s.failed })

                return cards.length ? done(null, cards, stale) : done(failed[0].error, [])
            }

            stream.sources.forEach(s => {
                if (s.failed) s.total = s.page

                delete s.failed
            })

            const old = stale || answers.some(a => a.stale)

            // Merge while every source that may still have cards shows its next one.
            while (cards.length < PORTION) {
                const open = stream.sources.filter(s => s.cards.length)

                if (!open.length || stream.sources.some(s => !s.cards.length && s.page < s.total)) break

                const best = open.reduce((a, b) => (compare(stream.spec.sort, a.cards[0], b.cards[0]) <= 0 ? a : b))
                const card = best.cards.shift()

                if (seen[cardKey(card)]) continue

                seen[cardKey(card)] = true
                cards.push(card)
            }

            if (cards.length < PORTION && !finished(stream)) collect(stream, cards, old, done)
            else done(null, cards, old)
        })
    }

    function loadPage(spec, item, done) {
        const query = buildQuery(spec, item.source, conf, item.page + 1, brand)

        ask(query.path, query.params, options.collection.ttl, (error, json, info) => {
            if (error) {
                item.failed = true

                return done({ error })
            }

            // TMDB answers at most 500 pages whatever total_pages says.
            item.total = Math.min(500, json.total_pages || 0)
            item.page++

            // Copies: the cached answer must stay as TMDB sent it.
            item.cards = json.results.map(slim)
            done({ stale: info.stale })
        }, spec.adult ? pickAdultPage : pickPage)
    }

    // Titles of a list are read in portions; another order needs all of them at once.
    function takeListed(stream, done) {
        const spec = stream.spec
        const sort = options.filters && options.filters.sort

        if (sort && stream.sorted) return done(null, stream.sorted.splice(0, PORTION), false)

        parallel(stream.queue.splice(0, sort ? stream.queue.length : PORTION), (id, ready) => {
            ask('tv/' + id, { append_to_response: 'content_ratings,watch/providers', language: conf.language }, 'details', (error, json) => ready({ error, json }), pickListed)
        }, answers => {
            const good = answers.filter(a => !a.error).map(a => a.json)

            if (!good.length) return done(answers[0].error, [])

            const cards = good
                .filter(item => (item.age === null || item.age <= LIST_AGE) && (options.everywhere || onPlatform(item)) && matches(item.card, spec.params, item.runtime))
                .map(item => slim(item.card))

            if (!sort) return done(null, cards, false)

            stream.sorted = cards.sort((a, b) => compare(sort, a, b))
            done(null, stream.sorted.splice(0, PORTION), false)
        })
    }

    function onPlatform(item) {
        return sources.some(source => {
            if (source.mode !== 'provider') return source.networks.some(id => item.networks.indexOf(id) >= 0)

            return (item.watch[source.region] || []).some(id => source.providers.indexOf(id) >= 0)
        })
    }

    // Replaces titles in unreadable scripts with English ones; asked per title and kept for a month.
    function translate(cards, media, done) {
        const field = media === 'tv' ? 'name' : 'title'

        parallel(cards.filter(c => !c[field] || FOREIGN.test(c[field])), (card, ready) => {
            ask(media + '/' + card.id, { language: 'en-US' }, 'details', (error, english) => {
                if (!error) {
                    if (english.title) card[field] = english.title
                    if (!card.poster_path) card.poster_path = english.poster_path
                    if (!card.overview) card.overview = english.overview
                }

                ready()
            }, pickNames)
        }, () => done(cards))
    }

    function dropRussian(cards, media, done) {
        if (!conf.hide_russian) return done(cards)

        parallel(cards, (card, ready) => {
            const known = isRussian(card.original_language, card.origin_country)

            if (known !== null) return ready(!known)

            ask(media + '/' + card.id, {}, 'details', (error, json) => {
                // Still unknown means Russian-language with no country at all: hidden.
                ready(!error && isRussian(card.original_language, json.countries) === false)
            }, pickCountries)
        }, allowed => done(cards.filter((card, index) => allowed[index])))
    }

    function verify(cards, spec, done) {
        if (!spec.verify || spec.ids) return done(cards)

        if (spec.verify === 'adult') {
            return parallel(cards, (card, ready) => {
                if (isForbidden([card.title, card.original_title, card.overview])) return ready(false)

                ask('movie/' + card.id, { append_to_response: 'keywords', language: 'en-US' }, 'details', (error, json) => ready(!error && json.allowed), pickAdultCheck)
            }, allowed => done(cards.filter((card, index) => allowed[index])))
        }

        const rule = spec.verify.split(':')
        const group = rule[1] === 'user' ? conf.kids_age : rule[1]

        parallel(cards, (card, ready) => {
            ask(spec.media + '/' + card.id, { append_to_response: spec.media === 'tv' ? 'content_ratings' : 'release_dates' }, 'details', (error, json) => {
                ready(!error && (rule[0] === 'one_season' ? json.seasons === 1 : fits(json.age, group, rule[1] === 'user')))
            }, pickDetails)
        }, allowed => done(cards.filter((card, index) => allowed[index])))
    }

    function fits(age, group, optional) {
        // The preschool collections never show unrated titles; the general one follows the setting.
        if (age === null) return optional && !conf.kids_hide_unknown

        return age <= (group === 'family' ? FAMILY_AGE : (AGE_GROUPS[group] || AGE_GROUPS.preschool).max)
    }

    function cancel() {
        destroyed = true
        handles.forEach(h => h.cancel())
    }

    return reader
}
