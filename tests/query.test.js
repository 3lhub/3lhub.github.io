import test from 'node:test'
import assert from 'node:assert/strict'
import { applyFilters, buildQuery } from '../src/services/query.js'
import { collectionById } from '../src/config/collections.js'

const NETFLIX = { mode: 'provider', region: 'UA', monetization: 'flatrate', providers: [8], networks: [213], companies: [178464], studio: false }
const SETTINGS = { language: 'uk-UA', min_votes: '100', now: Date.UTC(2026, 11, 28) }
const spec = (id, n = 0) => collectionById(id).specs[n]

test('animated series available on Netflix in Ukraine', () => {
    const { path, params } = buildQuery(spec('cartoon_tv'), NETFLIX, SETTINGS, 1)

    assert.equal(path, 'discover/tv')
    assert.deepEqual(params, {
        with_genres: '16', with_watch_providers: '8', watch_region: 'UA', with_watch_monetization_types: 'flatrate',
        sort_by: 'popularity.desc', include_adult: 'false', language: 'uk-UA', page: 1
    })
})

test('kids series need both genres', () => {
    assert.equal(buildQuery(spec('kids_tv'), NETFLIX, SETTINGS, 1).params.with_genres, '16,10762')
})

test('origin mode uses networks for series and companies for movies, never providers', () => {
    const source = { ...NETFLIX, mode: 'origin' }
    const series = buildQuery(spec('cartoon_tv'), source, SETTINGS, 1).params
    const movies = buildQuery(spec('cartoon_movie'), source, SETTINGS, 1).params

    assert.equal(series.with_networks, '213')
    assert.equal(series.with_companies, undefined)
    assert.equal(movies.with_companies, '178464')
    assert.equal(movies.with_networks, undefined)
    assert.equal(series.with_watch_providers || movies.with_watch_providers, undefined)
    assert.equal(series.watch_region, undefined)
})

test('no request when the source cannot answer', () => {
    assert.equal(buildQuery(spec('all_movie'), { ...NETFLIX, mode: 'origin', companies: [] }, SETTINGS, 1), null)
    assert.equal(buildQuery(spec('all_tv'), { ...NETFLIX, providers: [] }, SETTINGS, 1), null)
})

test('a studio uses companies for series too', () => {
    const params = buildQuery(spec('all_tv'), { mode: 'origin', networks: [], companies: [3], studio: true }, SETTINGS, 1).params

    assert.equal(params.with_companies, '3')
})

test('a sub-brand keeps the regional catalogue and replaces the platform in origin mode', () => {
    const disney = { ...NETFLIX, providers: [337], networks: [2739], companies: [2] }
    const regional = buildQuery(spec('pixar'), disney, SETTINGS, 1, true).params
    const origin = buildQuery(spec('pixar'), { ...disney, mode: 'origin' }, SETTINGS, 1, true).params

    assert.equal(regional.with_companies, '3')
    assert.equal(regional.with_watch_providers, '337')
    assert.equal(origin.with_companies, '3')
})

test('ratings use the vote threshold, page and dates are set', () => {
    assert.equal(buildQuery(spec('top_movie'), NETFLIX, SETTINGS, 3).params['vote_count.gte'], 100)
    assert.equal(buildQuery(spec('top_movie'), NETFLIX, SETTINGS, 3).params.page, 3)

    const fresh = buildQuery(spec('new_movie'), NETFLIX, SETTINGS, 1).params

    assert.equal(fresh.sort_by, 'primary_release_date.desc')
    assert.equal(fresh['primary_release_date.lte'], '2026-12-28')
    assert.equal(fresh['primary_release_date.gte'], '2025-07-06')
})

test('a small child profile always gets animation', () => {
    assert.equal(buildQuery(spec('comedy'), NETFLIX, { ...SETTINGS, small_child: true }, 1).params.with_genres, '35,16')
})

test('filters keep platform, region and the collection itself', () => {
    const filtered = applyFilters(spec('cartoon_tv'), { genre: 'comedy', year_from: 2020, year_to: 2022, min_rating: 7, max_runtime: 20, lang: 'en', sort: 'title' })
    const params = buildQuery(filtered, NETFLIX, SETTINGS, 2).params

    assert.equal(params.with_genres, '16,35')
    assert.equal(params['first_air_date.gte'], '2020-01-01')
    assert.equal(params['first_air_date.lte'], '2022-12-31')
    assert.equal(params['vote_average.gte'], 7)
    assert.equal(params['vote_count.gte'], 100)
    assert.equal(params['with_runtime.lte'], 20)
    assert.equal(params['with_runtime.gte'], 1)
    assert.equal(params.with_original_language, 'en')
    assert.equal(params.sort_by, 'name.asc')
    assert.equal(params.with_watch_providers, '8')
    assert.equal(params.watch_region, 'UA')
    assert.deepEqual(spec('cartoon_tv').params, { with_genres: '16' }, 'configuration is not modified')
})

test('filters never widen a collection', () => {
    assert.equal(applyFilters(spec('movie_8'), { min_rating: 6 }).params['vote_average.gte'], 8)
    assert.equal(applyFilters(spec('movie_90'), { max_runtime: 120 }).params['with_runtime.lte'], 90)
    assert.equal(applyFilters(spec('british'), { country: 'US' }), null)
    assert.equal(applyFilters(spec('european'), { country: 'FR' }).params.with_origin_country, 'FR')
    assert.equal(applyFilters(spec('all_tv'), { type: 'movie' }), null)
    assert.equal(applyFilters(spec('all_tv'), { genre: 'horror' }), null, 'series have no horror genre')
})

test('every sort order', () => {
    const order = sort => buildQuery(applyFilters(spec('all_movie'), { sort }), NETFLIX, SETTINGS, 1).params

    assert.equal(order('popular').sort_by, 'popularity.desc')
    assert.equal(order('rating').sort_by, 'vote_average.desc')
    assert.equal(order('rating')['vote_count.gte'], 100)
    assert.equal(order('new').sort_by, 'primary_release_date.desc')
    assert.equal(order('old').sort_by, 'primary_release_date.asc')
    assert.equal(order('votes').sort_by, 'vote_count.desc')
})
