import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { createLampa } from './helpers.js'
import { DICTIONARIES, collectionName, label, language, platformName, t } from '../src/locales/index.js'
import { COLLECTIONS, GROUPS } from '../src/config/collections.js'
import { PLATFORMS } from '../src/config/platforms.js'
import { GENRES } from '../src/config/genres.js'
import { LANGUAGES, REGION_NAMES, regionName } from '../src/config/regions.js'
import { AGE_GROUPS } from '../src/config/ratings.js'
import { SORTS } from '../src/services/query.js'
import { settings } from '../src/services/collections.js'

const { uk, en, ru } = DICTIONARIES
const NAMES = { groups: Object.keys(GROUPS), ages: Object.keys(AGE_GROUPS), sorts: Object.keys(SORTS), genres: GENRES.map(g => g.key), regions: Object.keys(REGION_NAMES), languages: Object.keys(LANGUAGES), collections: COLLECTIONS.filter(c => !c.template && !c.nameId).map(c => c.id) }

test('every string and name is translated, with the same placeholders', () => {
    for (const dictionary of [en, ru]) {
        const strings = Object.keys(dictionary).filter(k => typeof dictionary[k] === 'string')

        assert.deepEqual(strings.sort(), Object.keys(uk).sort())
        strings.forEach(k => assert.deepEqual((dictionary[k].match(/\{\w+\}/g) || []).sort(), (uk[k].match(/\{\w+\}/g) || []).sort(), k))
        for (const kind in NAMES) assert.deepEqual(Object.keys(dictionary[kind]).sort(), NAMES[kind].slice().sort(), kind)
        PLATFORMS.filter(p => /[а-яіїєґ]/i.test(p.title)).forEach(p => assert.ok(dictionary.platforms[p.id], p.id))
    }
})

test('no language leaks into another one', () => {
    const texts = value => (typeof value === 'string' ? [value] : Object.values(value).flatMap(texts))

    texts(en).forEach(text => assert.ok(!/[а-яіїєґё]/i.test(text), text))
    texts(ru).forEach(text => assert.ok(!/[іїєґ]/i.test(text), text))
    texts(uk).forEach(text => assert.ok(!/[ыэъё]/i.test(text), text))
})

test('the interface has no texts outside the dictionaries and the configuration', () => {
    for (const folder of ['components', 'services', 'core']) readdirSync('src/' + folder).forEach(file => {
        const code = readFileSync('src/' + folder + '/' + file, 'utf8').replace(/\/\*[^]*?\*\//g, '').replace(/\/\/.*$/gm, '')
        const rest = file === 'query.js' ? code.replace(/title: '[^']+'/g, '') : code

        assert.ok(!/['"`][^'"`\n]*[а-яіїєґ]/i.test(rest), folder + '/' + file)
    })
})

// Lampa finds menu items by containing text.
test('menu names of every language do not contain one another', () => {
    for (const code of ['uk', 'en', 'ru']) {
        createLampa(() => ({})).data.language = code

        const names = PLATFORMS.map(platformName).concat(t('kids'), t('streams'), t('picks'), '18+')

        names.forEach((a, i) => names.forEach((b, j) => assert.ok(i === j || !b.includes(a), code + ': ' + a + ' / ' + b)))
    }
})

test('the language follows Lampa, titles follow the interface unless chosen otherwise', () => {
    const lampa = createLampa(() => ({}))
    const check = (code, own) => {
        lampa.data.language = code
        lampa.fields.tmdb_lang = own || code

        return [language(), t('kids'), regionName('ALL'), collectionName({ id: 'anime', title: 'Аніме' }), settings().language]
    }

    assert.deepEqual(check('uk'), ['uk', 'Дітям', 'Максимум країн', 'Аніме', 'uk-UA'])
    assert.deepEqual(check('en'), ['en', 'Kids', 'Most countries', 'Anime', 'en-US'])
    assert.deepEqual(check('ru'), ['ru', 'Детям', 'Максимум стран', 'Аниме', 'ru-RU'])
    assert.deepEqual(check('pl'), ['en', 'Kids', 'Most countries', 'Anime', 'pl'])
    lampa.data.streamhub_content_lang = 'uk'
    assert.equal(check('en')[4], 'uk-UA')
    lampa.data.streamhub_content_lang = 'lampa'
    assert.equal(check('en', 'de')[4], 'de')
    assert.equal(label('collections', 'custom_1', 'Моя'), 'Моя', 'names given by the user stay')
})
