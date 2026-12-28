import test from 'node:test'
import assert from 'node:assert/strict'
import { PLATFORMS } from '../src/config/platforms.js'
import { FRANCHISES } from '../src/config/picks.js'
import { COLLECTIONS, PICK_GROUPS, collectionById } from '../src/config/collections.js'
import { BY_AGE } from '../src/config/kids.js'
import { GENRES } from '../src/config/genres.js'
import { certificateAge, flattenReleases, minimalAge } from '../src/config/ratings.js'
import { SORTS } from '../src/services/query.js'

test('platforms: unique ids and names, a way to get content, the requested defaults', () => {
    assert.equal(new Set(PLATFORMS.map(p => p.id)).size, 30)
    assert.equal(new Set(PLATFORMS.map(p => p.title)).size, 30)
    assert.deepEqual(PLATFORMS.filter(p => p.enabled).map(p => p.title), ['Netflix', 'Disney+', 'HBO Max', 'Apple TV+', 'Prime Video', 'Paramount+'])

    PLATFORMS.forEach(p => {
        assert.ok(p.networks.length || p.companies.length, p.id)
        assert.equal(p.kind === 'service', Array.isArray(p.providers), p.id + ': only services have watch providers')
        if (p.kind === 'studio') assert.equal(p.networks.length, 0, p.id)
        ;(p.rows || []).forEach(id => assert.ok(collectionById(id), p.id + ' -> ' + id))
    })
})

// Lampa finds menu items with :contains(name), so one name inside another would move both.
test('platforms: no name is a part of another one', () => {
    const titles = PLATFORMS.map(p => p.title)

    titles.forEach(a => titles.forEach(b => assert.ok(a === b || !b.includes(a), a + ' / ' + b)))
})

test('collections: unique ids, valid fields, no mixed AND/OR', () => {
    assert.equal(new Set(COLLECTIONS.map(c => c.id)).size, COLLECTIONS.length)
    assert.ok(COLLECTIONS.filter(c => ['main', 'genre', 'theme'].includes(c.group)).length >= 50)

    const movieGenres = GENRES.map(g => g.movie)
    const tvGenres = GENRES.map(g => g.tv).concat(10767)

    COLLECTIONS.forEach(c => c.specs.forEach(s => {
        assert.ok(SORTS[s.sort || 'popular'], c.id)
        assert.ok(['popular', 'new', 'genre'].includes(c.ttl), c.id)
        Object.values(s.params).forEach(v => assert.ok(!(String(v).includes(',') && String(v).includes('|')), c.id))
        ;[s.params.with_genres, s.params.without_genres].filter(Boolean).join(',').split(',').filter(Boolean)
            .forEach(g => assert.ok((s.media === 'tv' ? tvGenres : movieGenres).includes(Number(g)), c.id + ': genre ' + g + ' does not exist for ' + s.media))
        if (s.media === 'movie') assert.ok(!s.params.with_networks && !s.params.with_status && !s.params.with_type, c.id)
        if (s.media === 'tv') assert.ok(!s.params.certification_country, c.id + ': discover/tv has no certification')
    }))
})

test('kids: every collection of the section is limited by age', () => {
    COLLECTIONS.filter(c => c.group === 'kids').forEach(c => c.specs.forEach(s => {
        assert.match(s.verify, /^age:/, c.id)
        if (s.media === 'movie' && !s.collections) assert.match(s.params.certification, /^G(\|PG)?$/, c.id)
        // It would include unrated films, "The End of Evangelion" among them.
        assert.equal(s.params['certification.lte'], undefined, c.id)
    }))
})

test('age lists: enough unique titles, nobody is in two lists', () => {
    const all = Object.values(BY_AGE).flat()

    assert.deepEqual(Object.keys(BY_AGE), ['3', '4', '5', '6'])
    Object.values(BY_AGE).forEach(list => assert.ok(list.length >= 30))
    assert.equal(new Set(all).size, all.length)
})

test('age ratings', () => {
    assert.equal(certificateAge('US', 'TV-Y'), 0)
    assert.equal(certificateAge('DE', '12'), 12)
    assert.equal(certificateAge('UA', '16+'), 16)
    assert.equal(certificateAge('US', 'NR'), null)
    assert.equal(minimalAge([{ iso_3166_1: 'DE', rating: '12' }, { iso_3166_1: 'US', rating: 'TV-Y' }]), 0)
    assert.equal(minimalAge([{ iso_3166_1: 'DE', rating: '6' }, { iso_3166_1: 'BR', rating: '14' }]), 14)
    assert.equal(minimalAge([{ iso_3166_1: 'US', rating: 'TV-Y' }, { iso_3166_1: 'US', rating: 'TV-14' }]), 14)
    assert.equal(minimalAge(flattenReleases([{ iso_3166_1: 'US', release_dates: [{ certification: '' }, { certification: 'PG' }] }])), 8)
    assert.equal(minimalAge([]), null)
})

test('picks: blocks, years and franchises', () => {
    const picks = COLLECTIONS.filter(c => c.section === 'picks')
    const year = new Date().getFullYear()

    assert.deepEqual([...new Set(picks.map(c => c.group))], PICK_GROUPS)
    assert.ok(picks.some(c => c.id === 'best_' + year) && picks.some(c => c.id === 'best_1990s'))
    assert.deepEqual(collectionById('best_1990s').specs[0].params, { 'primary_release_date.gte': '1990-01-01', 'primary_release_date.lte': '1999-12-31' })

    const ids = FRANCHISES.flatMap(f => f.collections)

    assert.equal(new Set(ids).size, ids.length)
    assert.ok(COLLECTIONS.filter(c => c.id.startsWith('kf_')).every(c => c.specs[0].verify === 'age:family'))
})
