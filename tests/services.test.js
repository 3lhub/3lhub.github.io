import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createLampa, movie, provider, settle, show } from './helpers.js'
import * as api from '../src/core/api.js'
import * as cache from '../src/core/cache.js'
import * as storage from '../src/core/storage.js'
import * as providers from '../src/services/providers.js'
import { createReader } from '../src/services/collections.js'
import { COLLECTIONS, collectionById } from '../src/config/collections.js'
import { platformById } from '../src/config/platforms.js'

api.options.delay = 1

const page = (results, total = 1) => ({ results, total_pages: total })
const read = reader => new Promise(resolve => reader.next((error, data) => resolve({ error, ...data })))
const target = (id, region = 'UA', mode = 'provider') => ({ platform: platformById(id), region, mode })
const call = (path, params = {}, kind = 'popular') => new Promise(resolve => api.request(path, params, kind, (error, json, info) => resolve({ error, json, info })))

beforeEach(() => new Promise(resolve => {
    providers.reset()
    cache.setLimit(1500)
    cache.clear(resolve)
}))

test('requests: key comes from Lampa, same requests are shared, answers are cached', async () => {
    const lampa = createLampa(() => page([]))
    const [a, b] = await Promise.all([call('discover/tv', { page: 1 }), call('discover/tv', { page: 1 })])

    assert.equal(a.error, null)
    assert.equal(b.error, null)
    await call('discover/tv', { page: 1 })
    assert.equal(lampa.requests.length, 1)
    assert.match(lampa.requests[0], /api_key=TESTKEY$/)
    await call('discover/tv', { page: 2 })
    assert.equal(lampa.requests.length, 2)
})

test('requests: 429 and 5xx are retried a limited number of times, 404 is not', async () => {
    let lampa = createLampa((url, n) => (n < 3 ? { status: 429 } : page([])))
    assert.equal((await call('a')).error, null)
    assert.equal(lampa.requests.length, 3)

    lampa = createLampa(() => ({ status: 503 }))
    assert.equal((await call('b')).error.status, 503)
    assert.equal(lampa.requests.length, 3)

    lampa = createLampa(() => ({ status: 404 }))
    assert.equal((await call('c')).error.status, 404)
    assert.equal(lampa.requests.length, 1)
})

test('requests: old cached data is used while TMDB is down', async t => {
    createLampa(() => page([show(1)]))
    await call('d')
    createLampa(() => ({ status: 0 }))
    t.mock.method(Date, 'now', () => new Date().getTime() + 5 * 3600 * 1000)

    const { error, json, info } = await call('d')

    assert.equal(error, null)
    assert.equal(json.results[0].id, 1)
    assert.equal(info.stale, true)
})

test('requests: at most 6 in parallel, cancelled ones are not sent', async () => {
    let running = 0
    let most = 0
    const lampa = createLampa(() => page([]))
    const original = lampa.Reguest.prototype.silent

    lampa.Reguest.prototype.silent = function (url, ok, fail) {
        most = Math.max(most, ++running)
        original.call(this, url, json => { running--; ok(json) }, fail)
    }

    let called = false
    const jobs = Array.from({ length: 15 }, (_, i) => call('p' + i))

    api.request('cancelled', {}, 'popular', () => { called = true }).cancel()
    await Promise.all(jobs)
    await settle()
    assert.equal(most, 6)
    assert.equal(called, false)
    assert.ok(!lampa.requests.some(u => u.includes('cancelled')))
})

test('cache: size limit removes the oldest entries', async () => {
    createLampa(() => page([]))
    cache.setLimit(3)
    ;['1', '2', '3', '4'].forEach(k => cache.write(k, k))
    assert.equal(await new Promise(r => cache.size(r)), 3)
    assert.equal(await new Promise(r => cache.read('1', r)), null)
    assert.equal((await new Promise(r => cache.read('4', r))).v, '4')
})

test('cache: lifetimes', () => {
    assert.equal(cache.lifetime('popular', 'normal'), 3 * 3600000)
    assert.equal(cache.lifetime('new', 'normal'), 6 * 3600000)
    assert.equal(cache.lifetime('genre', 'normal'), 24 * 3600000)
    assert.equal(cache.lifetime('providers', 'normal'), 7 * 24 * 3600000)
})

const LIST = [provider(8, 'Netflix', ['UA', 'US']), provider(337, 'Disney Plus', ['US', 'PL']), provider(2, 'Apple TV', ['UA']), provider(350, 'Apple TV Plus', ['UA', 'US']), provider(900, 'MEGOGO', ['UA'])]

test('providers: ids are confirmed per region, names are only a fallback', async () => {
    createLampa(() => ({ results: LIST }))
    assert.equal(await new Promise(r => providers.load(r)), true)
    assert.deepEqual(providers.resolve(platformById('netflix'), 'UA'), [8])
    assert.deepEqual(providers.resolve(platformById('disney'), 'UA'), [])
    assert.deepEqual(providers.regionsOf(platformById('disney')), ['PL', 'US'])
    assert.deepEqual(providers.resolve(platformById('apple'), 'UA'), [350], 'the Apple TV shop is another provider')
    assert.deepEqual(providers.resolve(platformById('megogo'), 'UA'), [900])
})

test('reader: pages, end of the list and no duplicates between pages', async () => {
    const lampa = createLampa(url => {
        const n = Number(url.searchParams.get('page'))

        return page(Array.from({ length: 20 }, (_, i) => show((n - 1) * 19 + i + 1)), 2)
    })
    const reader = createReader({ collection: collectionById('cartoon_tv'), targets: [target('netflix')] })
    const first = await read(reader)
    const second = await read(reader)
    const ids = first.results.concat(second.results).map(c => c.id)

    assert.equal(first.results.length, 20)
    assert.equal(ids.length, 39)
    assert.equal(new Set(ids).size, 39)
    assert.equal(reader.ended, true)
    lampa.requests.forEach(u => assert.match(u, /with_watch_providers=8&watch_region=UA/))
})

test('reader: the widest catalogue merges countries and networks in order, without duplicates', async () => {
    const provided = { US: [[1, 90], [2, 50], [3, 10]], PL: [[1, 90], [4, 70]], DE: [[5, 60]] }
    const lampa = createLampa(url => {
        if (url.pathname.includes('/watch/')) return { results: [provider(337, 'Disney Plus', ['US', 'PL', 'DE'])] }

        const list = url.searchParams.get('with_networks') ? [[6, 80]] : provided[url.searchParams.get('watch_region')]

        return page(list.map(([id, popularity]) => show(id, { popularity })))
    })

    await new Promise(r => providers.load(r))

    const { results } = await read(createReader({ collection: collectionById('all_tv'), targets: [target('disney', 'ALL')] }))
    const discover = lampa.requests.filter(u => u.includes('/discover/'))

    assert.deepEqual(results.map(c => c.id), [1, 6, 4, 5, 2, 3])
    assert.equal(discover.length, 4, 'three countries where it works and the network')
    assert.ok(discover.every(u => /with_networks=|watch_region=(US|PL|DE)/.test(u)), 'TMDB ignores the provider without a country')
})

test('reader: a country that fails is left out, the others are shown', async () => {
    createLampa(url => (url.searchParams.get('watch_region') === 'US' ? { status: 500 } : page([show(1)])))
    assert.deepEqual((await read(createReader({ collection: collectionById('all_tv'), targets: [target('netflix', 'ALL')] }))).results.map(c => c.id), [1])
})

test('reader: a platform unknown to TMDB still shows its own titles', async () => {
    createLampa(url => (url.pathname.includes('/watch/') ? { results: LIST.slice(0, 4) } : page([movie(1)])))
    await new Promise(r => providers.load(r))
    assert.equal((await read(createReader({ collection: collectionById('all_movie'), targets: [target('megogo', 'ALL')] }))).results.length, 1)
})

test('reader: age lists keep their order, drop older ratings, respect the platform and filters', async () => {
    const [a, b, c, d] = collectionById('k_age3').specs[0].ids
    const rating = { [b]: 'TV-14' }
    const lampa = createLampa(url => {
        const id = Number(url.pathname.split('/').pop())

        return show(id, {
            genres: [{ id: 16 }], first_air_date: id === c ? '2001-01-01' : '2020-01-01', networks: [],
            content_ratings: { results: rating[id] ? [{ iso_3166_1: 'US', rating: rating[id] }] : [] },
            'watch/providers': { results: id === d ? { UA: { flatrate: [{ provider_id: 8 }] } } : {} }
        })
    })
    const ids = async options => (await read(createReader({ collection: collectionById('k_age3'), targets: [target('netflix')], ...options }))).results.map(x => x.id)
    const all = await ids({ everywhere: true })

    assert.deepEqual(all.slice(0, 3), [a, c, d])
    assert.ok(lampa.requests.every(u => u.includes('/tv/')))
    assert.equal(lampa.requests.length, 20, 'only the first portion is read')
    assert.deepEqual(await ids({}), [d])
    assert.equal((await ids({ everywhere: true, filters: { sort: 'old' } }))[0], c)
    assert.deepEqual(await ids({ everywhere: true, filters: { year_to: 2005 } }), [c])
})

test('reader: movies and series are mixed and keep their type', async () => {
    createLampa(url => page(url.pathname.endsWith('/tv') ? [show(1), show(2), show(3)] : [movie(1), movie(2), movie(3)]))

    const { results } = await read(createReader({ collection: collectionById('popular'), targets: [target('netflix')] }))

    assert.deepEqual(results.map(c => (c.original_name ? 'tv' : 'movie') + c.id), ['tv1', 'movie1', 'tv2', 'movie2', 'tv3', 'movie3'])
    assert.ok(results.every(c => c.source === 'tmdb'))
})

test('reader: a series on several platforms is requested and shown once', async () => {
    const lampa = createLampa(url => (url.pathname.includes('/discover/') ? page([show(1), show(1), show(2)]) : { content_ratings: { results: [{ iso_3166_1: 'US', rating: 'TV-Y' }] } }))
    const { results } = await read(createReader({ collection: collectionById('k_preschool'), targets: [target('netflix'), target('apple'), target('disney', 'US')] }))
    const discover = lampa.requests.filter(u => u.includes('/discover/'))

    assert.deepEqual(results.map(c => c.id), [1, 2])
    assert.equal(discover.length, 2, 'one request per region')
    assert.ok(discover.some(u => u.includes('with_watch_providers=8%7C350&watch_region=UA')))
})

test('reader: preschool hides older and unrated series, the setting only affects the general row', async () => {
    const ratings = { 1: 'TV-Y', 2: 'TV-MA', 3: 'TV-Y7', 4: null }
    const lampa = createLampa(url => {
        if (url.pathname.includes('/discover/')) return page([1, 2, 3, 4].map(id => show(id)))

        const rating = ratings[url.pathname.split('/').pop()]

        return { content_ratings: { results: rating ? [{ iso_3166_1: 'US', rating }] : [] } }
    })
    const ids = async id => (await read(createReader({ collection: collectionById(id), targets: [target('netflix')] }))).results.map(c => c.id)

    assert.deepEqual(await ids('k_preschool'), [1])
    assert.deepEqual(await ids('k_series'), [1])
    storage.set('kids_hide_unknown', false)
    assert.deepEqual(await ids('k_series'), [1, 4])
    assert.deepEqual(await ids('k_preschool'), [1])
    lampa.data.streamhub_kids_age = 'school'
    assert.deepEqual(await ids('k_series'), [1, 3, 4])
})

test('reader: kids films are checked one by one, unrated ones are never shown', async () => {
    const lampa = createLampa(url => {
        if (url.pathname.includes('/discover/')) return page([movie(1), movie(2), movie(3)])

        const certification = { 1: 'G', 2: 'NR', 3: 'R' }[url.pathname.split('/').pop()]

        return { release_dates: { results: [{ iso_3166_1: 'US', release_dates: [{ certification }] }] } }
    })

    storage.set('kids_hide_unknown', false)
    assert.deepEqual((await read(createReader({ collection: collectionById('k_movies'), targets: [target('netflix')] }))).results.map(c => c.id), [1])
    assert.ok(lampa.requests[0].includes('certification=G&'))
})

test('reader: unreadable titles are replaced with English ones', async () => {
    createLampa(url => (url.pathname.endsWith('/tv/1') ? show(1, { name: url.searchParams.get('language') === 'en-US' ? 'Squid Game' : '' }) : page([show(1, { name: '오징어 게임' }), show(2)])))

    const { results } = await read(createReader({ collection: collectionById('korean'), targets: [target('netflix')] }))

    assert.equal(results[0].name, 'Squid Game')
    assert.equal(results[1].name, 'Серіал 2')
})

test('reader: watched titles can be hidden', async () => {
    const lampa = createLampa(() => page([movie(1), movie(2), movie(3)]))

    lampa.Favorite.check = card => ({ viewed: card.id === 1 })
    lampa.Timeline.watched = card => (card.id === 2 ? 95 : 0)
    storage.set('hide_watched', true)
    assert.deepEqual((await read(createReader({ collection: collectionById('all_movie'), targets: [target('netflix')] }))).results.map(c => c.id), [3])
})

test('reader: Russian titles are hidden by default, Ukrainian ones in Russian stay', async () => {
    const countries = { 2: ['RU'], 3: ['UA'], 4: [], 5: ['UA', 'RU'] }
    const lampa = createLampa(url => {
        if (url.pathname.endsWith('discover/movie')) return page([movie(1, { original_language: 'en' }), ...[2, 3, 4, 5].map(id => movie(id, { original_language: 'ru' }))])
        if (url.pathname.endsWith('discover/tv')) return page([show(1, { origin_country: ['UA'], original_language: 'ru' }), show(2, { origin_country: ['RU'], original_language: 'ru' }), show(3, { origin_country: ['SU'], original_language: 'uk' }), show(4, { origin_country: ['US'], original_language: 'en' })])

        return { origin_country: countries[url.pathname.split('/').pop()], production_countries: [] }
    })
    const ids = async id => (await read(createReader({ collection: collectionById(id), targets: [target('netflix')] }))).results.map(c => c.id)

    assert.deepEqual(await ids('all_movie'), [1, 3])
    assert.equal(lampa.requests.filter(u => /movie\/\d/.test(u)).length, 4, 'only Russian-language films are looked up')
    assert.deepEqual(await ids('all_tv'), [1, 4])
    storage.set('hide_russian', false)
    assert.equal((await ids('all_movie')).length, 5)
})

test('reader: an error is reported, not shown as an empty list', async () => {
    createLampa(() => ({ status: 500 }))

    const { error } = await read(createReader({ collection: collectionById('all_movie'), targets: [target('netflix')] }))

    assert.equal(error.status, 500)
})

const ADULT = { platform: { id: 'adult', kind: 'any' }, region: '', mode: 'any' }

test('18+: only titles TMDB marks as adult, nothing that hints at minors or violence', async () => {
    const film = (id, extra) => movie(id, { adult: true, ...extra })
    const keywords = { 4: ['schoolgirl'], 5: ['rape'], 6: ['romance'] }
    const lampa = createLampa(url => {
        if (url.pathname.endsWith('discover/movie')) return page([film(1), movie(2, { adult: false }), film(3, { original_title: 'Teens Something' }), film(4), film(5), film(6), film(7, { title: 'Школярка' })])

        const id = url.pathname.split('/').pop()

        return { title: 'x', keywords: { keywords: (keywords[id] || []).map(name => ({ name })) } }
    })
    const { results } = await read(createReader({ collection: collectionById('x_popular'), targets: [ADULT] }))
    const url = new URL(lampa.requests[0])

    assert.deepEqual(results.map(c => c.id), [1, 6])
    assert.equal(url.searchParams.get('include_adult'), 'true')
    assert.equal(url.searchParams.get('without_genres'), '16')
    assert.ok(url.searchParams.get('without_keywords').split(',').length > 30)
})

test('18+: no other collection asks for adult titles or keeps them', async () => {
    const lampa = createLampa(() => page([movie(1, { adult: true }), movie(2)]))

    assert.deepEqual((await read(createReader({ collection: collectionById('all_movie'), targets: [target('netflix')] }))).results.map(c => c.id), [2])
    assert.match(lampa.requests[0], /include_adult=false/)
    COLLECTIONS.forEach(c => assert.equal(Boolean(c.adult), c.group === 'adult', c.id))
    COLLECTIONS.forEach(c => c.specs.forEach(s => assert.equal(Boolean(s.adult), c.group === 'adult', c.id)))
})

test('18+: a film whose keywords cannot be checked is not shown', async () => {
    createLampa(url => (url.pathname.endsWith('discover/movie') ? page([movie(1, { adult: true })]) : { status: 500 }))
    assert.deepEqual((await read(createReader({ collection: collectionById('x_popular'), targets: [ADULT] }))).results, [])
})

const PICKS = { platform: { id: 'picks', kind: 'any' }, region: '', mode: 'any' }

test('picks: best of a year asks all of TMDB, without a platform', async () => {
    const lampa = createLampa(() => page([movie(1)]))

    await read(createReader({ collection: collectionById('best_1990s'), targets: [PICKS] }))
    assert.equal(lampa.requests.length, 2)
    lampa.requests.forEach(u => {
        assert.match(u, /sort_by=vote_average.desc/)
        assert.match(u, /vote_count.gte=(1500|400)/)
        assert.ok(!/with_watch_providers|with_networks|with_companies|watch_region/.test(u))
    })
})

test('picks: trends are read from their own list and mixed', async () => {
    const lampa = createLampa(url => page(url.pathname.includes('/movie/') ? [movie(1), movie(2)] : [show(1), show(2)]))
    const { results } = await read(createReader({ collection: collectionById('p_trend_day'), targets: [PICKS] }))

    assert.equal(results.length, 4)
    assert.ok(lampa.requests.every(u => /trending\/(movie|tv)\/day\?language=uk-UA&page=1&/.test(u)))
})

test('picks: a franchise joins its parts in the order of release', async () => {
    const parts = { 1241: [movie(2, { release_date: '2002-01-01' }), movie(1, { release_date: '2001-01-01' }), movie(9, { release_date: '' })], 435259: [movie(3, { release_date: '2016-01-01' })] }
    const lampa = createLampa(url => ({ parts: parts[url.pathname.split('/').pop()] }))
    const reader = createReader({ collection: collectionById('f_potter'), targets: [PICKS] })

    assert.deepEqual((await read(reader)).results.map(c => c.id), [1, 2, 3])
    assert.equal(reader.ended, true)
    assert.equal(lampa.requests.length, 2)
})

test('kids: parts of a franchise are checked by age too', async () => {
    createLampa(url => {
        const id = url.pathname.split('/').pop()

        if (url.pathname.includes('/collection/')) return { parts: [1, 2, 3].map(n => movie(n, { release_date: '200' + n + '-01-01' })) }

        return { release_dates: { results: [{ iso_3166_1: 'US', release_dates: [{ certification: { 1: 'PG', 2: 'PG-13', 3: '' }[id] }] }] } }
    })
    assert.deepEqual((await read(createReader({ collection: collectionById('kf_shrek'), targets: [target('netflix')] }))).results.map(c => c.id), [1])
})
