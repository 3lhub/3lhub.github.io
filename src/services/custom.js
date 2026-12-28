import { genreByKey } from '../config/genres.js'
import { platformById, PLATFORMS } from '../config/platforms.js'
import { collectionById } from '../config/collections.js'
import { WIDE } from '../config/regions.js'
import { DEFAULTS } from '../core/storage.js'
import { applyFilters, SORTS } from './query.js'
import { t } from '../locales/index.js'

/*
 * User collections and settings import. Everything that comes from outside is rebuilt field by field,
 * so unknown keys never reach the storage and names cannot carry markup.
 */
const MAX_CUSTOM = 50
const MAX_IMPORT = 200000
const CODE = /^[A-Za-z]{2}$/

const CHOICES = {
    content_lang: ['auto', 'uk', 'en', 'lampa'],
    mode: ['provider', 'origin'],
    monetization: ['flatrate', 'flatrate|free|ads'],
    cards: ['10', '15', '20'],
    first_rows: ['3', '4', '5'],
    min_votes: ['20', '50', '100', '200', '500'],
    kids_age: ['toddler', 'preschool', 'school'],
    kids_runtime: ['0', '10', '15', '30'],
    cache_time: ['short', 'normal', 'long'],
    poster: ['lampa', 'w200', 'w300', 'w500']
}

function number(value, min, max) {
    const n = parseFloat(value)

    return isNaN(n) ? 0 : Math.min(max, Math.max(min, n))
}

export function cleanName(value) {
    return String(value === undefined || value === null ? '' : value).replace(/[<>&"'`{}]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60)
}

function code(value) {
    return CODE.test(value || '') ? String(value) : ''
}

// A country or the merged catalogue.
function region(value) {
    return value === WIDE ? WIDE : code(value).toUpperCase()
}

export function newCustomId() {
    return 'custom_' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36)
}

export function validateCustom(item) {
    if (!item || typeof item !== 'object') return null

    const title = cleanName(item.title)

    if (!title || !platformById(item.platform) || !/^custom_[a-z0-9]{1,20}$/.test(item.id)) return null

    return {
        id: item.id,
        title,
        platform: item.platform,
        media: ['tv', 'movie', 'both'].indexOf(item.media) >= 0 ? item.media : 'both',
        genres: (Array.isArray(item.genres) ? item.genres : []).filter(key => genreByKey(key)).slice(0, 5),
        max_runtime: number(item.max_runtime, 0, 400),
        min_rating: number(item.min_rating, 0, 9.5),
        year_from: number(item.year_from, 0, 2100),
        year_to: number(item.year_to, 0, 2100),
        country: code(item.country).toUpperCase(),
        lang: code(item.lang).toLowerCase(),
        sort: SORTS[item.sort] ? item.sort : 'popular',
        enabled: item.enabled !== false,
        menu: item.menu === true
    }
}

export function customToCollection(item) {
    const medias = item.media === 'both' ? ['tv', 'movie'] : [item.media]
    const specs = medias
        .map(media => applyFilters({ media, params: {}, sort: item.sort, votes: item.sort === 'rating' ? 'min' : 0 }, item))
        .filter(Boolean)

    return { id: item.id, title: item.title, group: 'custom', ttl: item.sort === 'new' ? 'new' : 'genre', custom: true, specs }
}

function fail() {
    throw new Error(t('import_invalid'))
}

function plain(value) {
    if (value === undefined) return {}
    if (!value || typeof value !== 'object' || Array.isArray(value)) fail()

    return value
}

function list(value) {
    if (value === undefined) return []
    if (!Array.isArray(value)) fail()

    return value
}

export function validateExport(text) {
    if (typeof text !== 'string' || text.length > MAX_IMPORT) fail()

    let source

    try { source = JSON.parse(text) } catch (e) { fail() }

    if (!source || source.app !== 'lampa-streamhub' || source.format !== 1) fail()

    const result = { general: {}, platforms: { order: [], enabled: {}, region: {}, mode: {} }, rows: {}, custom: [], kids_excluded: [] }
    const general = plain(source.general)
    const saved = plain(source.platforms)
    const isPlatform = id => typeof id === 'string' && Boolean(platformById(id))

    for (const name in DEFAULTS) {
        const value = general[name]

        if (value === undefined || name === 'adult_menu') continue

        if (typeof DEFAULTS[name] === 'boolean') {
            if (typeof value !== 'boolean') fail()
        }
        else if (name === 'region') {
            if (!region(value)) fail()
        }
        else if (CHOICES[name].indexOf(String(value)) < 0) fail()

        result.general[name] = name === 'region' ? region(value) : value
    }

    result.platforms.order = list(saved.order).filter(isPlatform)
    result.kids_excluded = list(source.kids_excluded).filter(isPlatform)

    const enabled = plain(saved.enabled)
    const regions = plain(saved.region)
    const mode = plain(saved.mode)

    PLATFORMS.forEach(p => {
        if (typeof enabled[p.id] === 'boolean') result.platforms.enabled[p.id] = enabled[p.id]
        if (region(regions[p.id])) result.platforms.region[p.id] = region(regions[p.id])
        if (CHOICES.mode.indexOf(mode[p.id]) >= 0) result.platforms.mode[p.id] = mode[p.id]
    })

    result.custom = list(source.custom).slice(0, MAX_CUSTOM).map(item => validateCustom(item) || fail())

    const rows = plain(source.rows)
    const isRow = id => Boolean(collectionById(id)) || result.custom.some(c => c.id === id)

    PLATFORMS.map(p => p.id).concat('kids', 'picks').forEach(id => {
        if (rows[id] === undefined) return

        const states = plain(plain(rows[id]).enabled)
        const clean = { order: list(rows[id].order).filter(isRow), enabled: {} }

        Object.keys(states).filter(isRow).forEach(row => { clean.enabled[row] = states[row] === true })
        result.rows[id] = clean
    })

    return result
}
