import { genreByKey } from '../config/genres.js'
import { EXCLUDED_KEYWORDS } from '../config/adult.js'

/*
 * Builds TMDB discover requests. Pure functions: everything user dependent comes in arguments.
 * In TMDB filters "," means AND and "|" means OR; one filter cannot mix them.
 */
export const SORTS = {
    popular: { title: 'За популярністю', movie: 'popularity.desc', tv: 'popularity.desc' },
    rating: { title: 'За рейтингом', movie: 'vote_average.desc', tv: 'vote_average.desc' },
    new: { title: 'Спочатку нові', movie: 'primary_release_date.desc', tv: 'first_air_date.desc' },
    old: { title: 'Спочатку старі', movie: 'primary_release_date.asc', tv: 'first_air_date.asc' },
    votes: { title: 'За кількістю оцінок', movie: 'vote_count.desc', tv: 'vote_count.desc' },
    title: { title: 'За назвою', movie: 'title.asc', tv: 'name.asc' }
}

const DATE = { movie: 'primary_release_date', tv: 'first_air_date' }

function copy(object) {
    const result = {}

    for (const key in object) result[key] = object[key]

    return result
}

function tighten(params, name, value) {
    if (value === undefined || value === null || value === '') return

    const current = params[name]

    if (current === undefined) params[name] = value
    else if (/\.gte$/.test(name)) params[name] = value > current ? value : current
    else params[name] = value < current ? value : current
}

// Sets a single-value filter; false when the collection already demands something else.
function narrow(params, name, value) {
    const current = params[name]

    if (current !== undefined && String(current).split('|').indexOf(value) < 0) return false

    params[name] = value

    return true
}

/**
 * Adds user filters to a collection spec. Returns null when they contradict the spec,
 * e.g. "Корейська" inside "Британські серіали" would otherwise silently leave the collection.
 */
export function applyFilters(spec, filters) {
    const result = copy(spec)
    const params = result.params = copy(spec.params)
    const date = DATE[spec.media]
    const f = filters || {}

    if (f.type && f.type !== spec.media) return null

    const keys = f.genres || (f.genre ? [f.genre] : [])

    for (let i = 0; i < keys.length; i++) {
        const genre = genreByKey(keys[i])
        const other = spec.media === 'tv' ? 'movie' : 'tv'

        // "Анімація" + "Дитячі" for movies: movies have no kids genre, family is the closest one.
        const id = genre && (genre[spec.media] || (genre.key === 'kids' ? 10751 : null))

        if (!id) return null

        const present = params.with_genres ? String(params.with_genres).split(',') : []

        if (present.indexOf(String(id)) < 0) present.push(String(id))

        params.with_genres = present.join(',')

        if (params.without_genres && genre[other] !== undefined) {
            params.without_genres = String(params.without_genres).split(',').filter(g => g !== String(id)).join(',') || undefined
        }
    }

    if (f.year_from) tighten(params, date + '.gte', f.year_from + '-01-01')
    if (f.year_to) tighten(params, date + '.lte', f.year_to + '-12-31')
    if (f.min_rating) tighten(params, 'vote_average.gte', Number(f.min_rating))
    if (f.min_runtime) tighten(params, 'with_runtime.gte', Number(f.min_runtime))

    if (f.max_runtime) {
        tighten(params, 'with_runtime.lte', Number(f.max_runtime))
        tighten(params, 'with_runtime.gte', 1) // titles without a known runtime are stored as 0
    }

    if (f.country && !narrow(params, 'with_origin_country', f.country)) return null
    if (f.lang && !narrow(params, 'with_original_language', f.lang)) return null

    // A rating filter without enough votes only finds noise.
    if (f.min_rating && !result.votes) result.votes = 'min'

    if (f.sort && SORTS[f.sort]) {
        result.sort = f.sort

        if (f.sort === 'rating' && !result.votes) result.votes = 'min'

        // "Нові" are limited to recent months; another order means the user wants the whole list.
        if (f.sort !== 'new') delete result.days
    }

    return result
}

export function isoDate(time) {
    return new Date(time).toISOString().slice(0, 10)
}

function yearsAgo(now, years) {
    const date = new Date(now)

    date.setUTCFullYear(date.getUTCFullYear() - years)

    return isoDate(date.getTime())
}

// The same filters for titles that come from a list and not from discover.
export function matches(card, params, runtime) {
    const values = {
        first_air_date: card.first_air_date || '', primary_release_date: card.release_date || '',
        vote_average: card.vote_average || 0, vote_count: card.vote_count || 0, with_runtime: runtime || 0
    }
    const has = (list, wanted) => String(wanted).split('|').some(v => (list || []).map(String).indexOf(v) >= 0)

    return Object.keys(params).every(name => {
        const wanted = params[name]
        const range = name.match(/^(.+)\.(gte|lte)$/)

        if (wanted === undefined) return true
        if (range) return range[2] === 'gte' ? values[range[1]] >= wanted : values[range[1]] && values[range[1]] <= wanted
        if (name === 'with_genres') return String(wanted).split(',').every(id => has(card.genre_ids, id))
        if (name === 'with_origin_country') return has(card.origin_country, wanted)
        if (name === 'with_original_language') return has([card.original_language], wanted)

        return true
    })
}

/** Order of two cards under a sort key, the same one TMDB applies. */
export function compare(sort, a, b) {
    const date = c => c.release_date || c.first_air_date || ''
    const name = c => c.title || c.name || ''

    if (sort === 'rating') return b.vote_average - a.vote_average
    if (sort === 'votes') return b.vote_count - a.vote_count
    if (sort === 'new') return date(b) < date(a) ? -1 : date(b) > date(a) ? 1 : 0
    if (sort === 'old') return date(a) < date(b) ? -1 : date(a) > date(b) ? 1 : 0
    if (sort === 'title') return name(a).localeCompare(name(b))

    return b.popularity - a.popularity
}

/**
 * source: { mode, region, monetization, providers, networks, companies, studio }
 * settings: { language, min_votes, now, only_released, small_child }
 * Returns { path, params } or null when TMDB has no way to answer (e.g. movies of a TV network without a studio).
 */
export function buildQuery(spec, source, settings, page, brand) {
    // Trending lists take no conditions.
    if (spec.path) return { path: spec.path, params: { language: settings.language, page } }

    const params = copy(spec.params)
    const date = DATE[spec.media]
    const now = settings.now || Date.now()
    const sort = SORTS[spec.sort || 'popular']

    if (source.mode === 'provider') {
        if (!source.providers.length) return null

        params.with_watch_providers = source.providers.join('|')
        params.watch_region = source.region
        params.with_watch_monetization_types = source.monetization || 'flatrate'
    }
    else if (source.mode === 'origin' && !(brand && (params.with_networks || params.with_companies || params.with_keywords))) {
        if (spec.media === 'tv' && !source.studio) {
            if (!source.networks.length) return null

            params.with_networks = source.networks.join('|')
        }
        else {
            if (!source.companies.length) return null

            params.with_companies = source.companies.join('|')
        }
    }

    if (spec.days) tighten(params, date + '.gte', isoDate(now - spec.days * 86400000))
    if (spec.older) tighten(params, date + '.lte', yearsAgo(now, spec.older))

    // Announced titles have no place in date-sorted lists.
    if (spec.sort === 'new' || spec.sort === 'old' || settings.only_released) tighten(params, date + '.lte', isoDate(now))

    const votes = spec.votes === 'min' ? Number(settings.min_votes) : spec.votes

    if (votes) tighten(params, 'vote_count.gte', votes)

    if (settings.small_child) {
        const genres = params.with_genres ? String(params.with_genres).split(',') : []

        if (genres.indexOf('16') < 0) genres.push('16')

        params.with_genres = genres.join(',')
    }

    params.sort_by = sort[spec.media]
    params.include_adult = spec.adult ? 'true' : 'false'

    if (spec.adult) params.without_keywords = EXCLUDED_KEYWORDS.join(',')

    params.language = settings.language
    params.page = page

    return { path: 'discover/' + spec.media, params }
}
