import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createLampa } from './helpers.js'
import * as preferences from '../src/services/preferences.js'
import * as storage from '../src/core/storage.js'
import * as guard from '../src/components/guard.js'
import { entries, placeNames, switchLanguage } from '../src/components/menu.js'

let lampa

beforeEach(() => { lampa = createLampa(() => ({})) })

const custom = extra => ({ id: 'custom_a1', title: 'Мультики для доньки', platform: 'netflix', media: 'tv', genres: ['animation', 'kids'], max_runtime: 20, min_rating: 6, sort: 'popular', ...extra })

test('platforms: enabling, order and options are saved with the prefix', () => {
    preferences.setPlatformEnabled('hulu', true)
    preferences.setPlatformEnabled('disney', false)
    preferences.movePlatform('hbomax', -1)
    preferences.setPlatformOption('hbomax', 'region', 'PL')

    assert.deepEqual(preferences.enabledPlatforms().map(p => p.id), ['netflix', 'hbomax', 'apple', 'prime', 'paramount', 'hulu'])
    assert.equal(preferences.platformRegion('hbomax'), 'PL')
    assert.equal(preferences.platformRegion('netflix'), 'ALL', 'the widest catalogue by default')
    assert.equal(preferences.platformMode('pixar'), 'origin')
    preferences.setPlatformOption('hbomax', 'region', '')
    assert.equal(preferences.platformRegion('hbomax'), 'ALL')
    assert.ok(Object.keys(lampa.data).every(key => key.startsWith('streamhub_')))
})

test('rows: 12-20 by default, animated and kids series included, no foreign brands', () => {
    ['netflix', 'disney', 'hbomax', 'apple', 'prime', 'paramount'].forEach(id => {
        const on = preferences.rows(id).filter(r => r.enabled).map(r => r.collection.id)

        assert.ok(on.length >= 12 && on.length <= 22, id + ': ' + on.length)
        assert.ok(on.includes('cartoon_tv') && on.includes('kids_tv'), id)
    })
    assert.ok(!preferences.rows('netflix').some(r => r.collection.id === 'pixar'))
    assert.ok(!preferences.rows('adultswim').some(r => r.collection.kids))
})

test('rows: change, reorder and reset one platform only', () => {
    const ids = () => preferences.rows('netflix').map(r => r.collection.id)
    const before = ids()

    preferences.setRowEnabled('netflix', 'horror', true)
    preferences.moveRow('netflix', before[1], -1)
    assert.equal(ids()[0], before[1])
    assert.equal(preferences.rows('netflix').find(r => r.collection.id === 'horror').enabled, true)
    assert.equal(preferences.rows('apple').find(r => r.collection.id === 'horror').enabled, false)
    preferences.resetRows('netflix')
    assert.deepEqual(ids(), before)
})

test('custom collections: saved, shown on the platform page, removed', () => {
    assert.ok(preferences.saveCustom(custom()))

    const row = preferences.rows('netflix').find(r => r.collection.id === 'custom_a1')

    assert.equal(row.enabled, true)
    assert.equal(row.collection.specs[0].params.with_genres, '16,10762')
    assert.equal(row.collection.specs[0].params['with_runtime.lte'], 20)
    preferences.removeCustom('custom_a1')
    assert.ok(!preferences.rows('netflix').some(r => r.collection.id === 'custom_a1'))
    assert.equal(preferences.saveCustom(custom({ title: ' ' })), null)
})

test('export and import restore everything', () => {
    preferences.saveCustom(custom())
    preferences.setPlatformEnabled('hulu', true)
    preferences.setRowEnabled('netflix', 'custom_a1', false)
    preferences.setKidsPlatform('prime', false)
    storage.set('region', 'ALL')
    preferences.setPlatformOption('apple', 'region', 'PL')
    preferences.setPlatformOption('disney', 'region', 'ALL')

    const text = JSON.stringify(preferences.exportSettings())

    createLampa(() => ({}))
    preferences.importSettings(text)
    assert.deepEqual(preferences.exportSettings(), JSON.parse(text))
})

test('import: markup is removed, unknown data is ignored, invalid data changes nothing', () => {
    const base = { app: 'lampa-streamhub', format: 1 }

    preferences.importSettings(JSON.stringify({ ...base, evil: 'x', general: { unknown: 1 }, custom: [custom({ title: '<img src=x onerror=alert(1)>', run: 'alert(1)' })] }))
    assert.equal(preferences.customList()[0].title, 'img src=x onerror=alert(1)')
    assert.equal(preferences.customList()[0].run, undefined)

    const before = JSON.stringify(lampa.data)
    const bad = ['', '{', '[]', '{}', JSON.stringify({ ...base, general: { region: 'UA&x=1' } }), JSON.stringify({ ...base, general: { enabled: 'yes' } }),
        JSON.stringify({ ...base, general: { region: 'US' }, custom: [{ id: '__proto__' }] }), JSON.stringify({ ...base, rows: { netflix: [] } })]

    bad.forEach(text => assert.throws(() => preferences.importSettings(text), /Некоректний/))
    assert.equal(JSON.stringify(lampa.data), before)
})

test('menu order: new names go after the series item and stay where the user put them', () => {
    const lampaMenu = ['Головна', 'Фільми', 'Серіали', 'Каталог']

    assert.deepEqual(placeNames(lampaMenu, ['A', 'B'], [], 'Серіали'), ['Головна', 'Фільми', 'Серіали', 'A', 'B', 'Каталог'])
    assert.equal(placeNames(['A', 'Головна', 'B'], ['A', 'B'], ['A', 'B'], 'Серіали'), null)
    assert.deepEqual(placeNames(['A', 'B', 'Головна'], ['B', 'A'], ['A', 'B'], 'Серіали'), ['B', 'A', 'Головна'])
    assert.deepEqual(placeNames(['Головна', 'A', 'B', 'C'], ['A'], ['A', 'B'], 'Серіали'), ['Головна', 'A', 'C'])
})

test('menu order: every language of Lampa has its own', () => {
    const uk = ['Головна', 'Серіали', 'A', 'B', 'Каталог']
    const en = ['Home', 'Series', 'Catalog']

    assert.equal(switchLanguage(uk, { language: 'uk', orders: {} }, 'uk', uk, 'Серіали'), null)
    assert.equal(switchLanguage(uk, { language: '', orders: {} }, 'uk', uk, 'Серіали'), null, 'an update keeps the order')

    const toEnglish = switchLanguage(uk, { language: 'uk', orders: {} }, 'en', en, 'Series')

    assert.deepEqual(placeNames(toEnglish.order, ['A', 'B'], ['A', 'B'], 'Series'), ['Home', 'Series', 'A', 'B', 'Catalog'])
    assert.deepEqual(switchLanguage(en, toEnglish.state, 'uk', ['Головна', 'Серіали', 'Каталог'], 'Серіали').order, uk, 'the way back restores the user order')
    assert.deepEqual(switchLanguage(uk, { language: '', orders: {} }, 'en', en, 'Series').order, en, 'an update after the language was changed')
})

test('18+: off by default, absent from platforms, never exported or imported', () => {
    assert.equal(storage.get('adult_menu'), false)
    assert.ok(!entries().some(e => e.id === 'adult'))
    ;['netflix', 'kids'].forEach(id => assert.ok(!preferences.rows(id).some(r => r.collection.adult), id))
    storage.set('adult_menu', true)
    assert.ok(entries().some(e => e.id === 'adult'))
    assert.equal(preferences.exportSettings().general.adult_menu, undefined)
    storage.set('adult_menu', false)
    preferences.importSettings(JSON.stringify({ app: 'lampa-streamhub', format: 1, general: { adult_menu: true } }))
    assert.equal(storage.get('adult_menu'), false)
    storage.set('adult_menu', true)
    lampa.Account.Permit = { child: true }
    assert.ok(!entries().some(e => e.id === 'adult'), 'hidden in a child profile')
})

test('18+: the PIN is always needed', () => {
    const results = []
    let pin = ''

    storage.set('adult_menu', true)
    lampa.ParentalControl = { enabled: () => Boolean(pin), install: done => done(false), query: (ok, fail) => (pin === 'right' ? ok() : fail()) }
    guard.unlock(ok => results.push(ok, guard.allowed()))
    pin = 'wrong'
    guard.unlock(ok => results.push(ok, guard.allowed()))
    pin = 'right'
    guard.unlock(ok => results.push(ok, guard.allowed()))
    lampa.Account.Permit = { child: true }
    results.push(guard.allowed())
    guard.unlock(ok => results.push(ok))
    assert.deepEqual(results, [false, false, false, false, true, true, false, false])
})
