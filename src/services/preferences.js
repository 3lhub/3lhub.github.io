import { PLATFORMS, platformById } from '../config/platforms.js'
import { COLLECTIONS, collectionById } from '../config/collections.js'
import * as storage from '../core/storage.js'
import { customToCollection, validateCustom, validateExport } from './custom.js'

/*
 * The user's choices on top of the built-in configuration. Only differences are stored,
 * so platforms and collections added by an update appear with their own defaults.
 *   streamhub_platforms: { order: [id], enabled: {id: bool}, region: {id: code}, mode: {id: mode} }
 *   streamhub_rows:      { platformId: { order: [id], enabled: {id: bool} } }
 *   streamhub_custom:    [custom collection]
 */
const EMPTY_PLATFORMS = { order: [], enabled: {}, region: {}, mode: {} }
export const KIDS = 'kids'
export const ADULT = 'adult'
export const PICKS = 'picks'

function state() {
    const value = storage.getObject('platforms', EMPTY_PLATFORMS)

    for (const key in EMPTY_PLATFORMS) if (!value[key]) value[key] = storage.clone(EMPTY_PLATFORMS[key])

    return value
}

// Saved order first, then new ids in their default place at the end.
function ordered(ids, saved) {
    const known = (saved || []).filter(id => ids.indexOf(id) >= 0)

    return known.concat(ids.filter(id => known.indexOf(id) < 0))
}

function swap(ids, id, step) {
    const from = ids.indexOf(id)
    const to = from + step

    if (from < 0 || to < 0 || to >= ids.length) return ids

    ids.splice(to, 0, ids.splice(from, 1)[0])

    return ids
}

/* Platforms */

export function platforms() {
    const saved = state()

    return ordered(PLATFORMS.map(p => p.id), saved.order).map(id => {
        const platform = platformById(id)

        return { platform, enabled: saved.enabled.hasOwnProperty(id) ? Boolean(saved.enabled[id]) : Boolean(platform.enabled) }
    })
}

export function enabledPlatforms() {
    return platforms().filter(p => p.enabled).map(p => p.platform)
}

export function setPlatformEnabled(id, enabled) {
    const saved = state()

    saved.enabled[id] = enabled
    storage.set('platforms', saved)
}

export function movePlatform(id, step) {
    const saved = state()

    saved.order = swap(platforms().map(p => p.platform.id), id, step)
    storage.set('platforms', saved)
}

export function platformRegion(id) {
    const platform = platformById(id)

    return (platform && platform.region) || state().region[id] || storage.get('region')
}

export function platformMode(id) {
    const platform = platformById(id)

    if (platform && platform.kind !== 'service') return 'origin'

    return state().mode[id] || storage.get('mode')
}

// An empty value returns the platform to the general setting.
export function setPlatformOption(id, option, value) {
    const saved = state()

    if (value) saved[option][id] = value
    else delete saved[option][id]

    storage.set('platforms', saved)
}

export function platformOption(id, option) {
    return state()[option][id] || ''
}

/* Custom collections */

export function customList() {
    return storage.getObject('custom', []).map(validateCustom).filter(Boolean)
}

export function saveCustom(item) {
    const clean = validateCustom(item)

    if (!clean) return null

    const list = customList()
    const at = list.map(c => c.id).indexOf(clean.id)

    if (at >= 0) list[at] = clean
    else list.push(clean)

    storage.set('custom', list)

    return clean
}

export function removeCustom(id) {
    storage.set('custom', customList().filter(c => c.id !== id))
}

export function moveCustom(id, step) {
    const list = customList()
    const ids = swap(list.map(c => c.id), id, step)

    storage.set('custom', ids.map(i => list.filter(c => c.id === i)[0]))
}

export function findCollection(id) {
    const builtin = collectionById(id)

    if (builtin) return builtin

    const custom = customList().filter(c => c.id === id)[0]

    return custom && customToCollection(custom)
}

/* Rows of a platform page */

function defaultRows(platformId) {
    if (platformId === KIDS || platformId === ADULT) return COLLECTIONS.filter(c => c.group === platformId).map(c => ({ id: c.id, on: true }))

    if (platformId === PICKS) return COLLECTIONS.filter(c => c.section === PICKS).map(c => ({ id: c.id, on: true }))

    const platform = platformById(platformId) || {}
    const own = platform.rows || []
    const allowed = c => c.group !== 'kids' && !c.adult && !c.section && (!c.only || c.only.indexOf(platformId) >= 0) && !(platform.nokids && c.kids)
    const common = COLLECTIONS.filter(c => allowed(c) && own.indexOf(c.id) < 0)
    const row = on => c => ({ id: c.id, on: on || Boolean(c.on) })
    const custom = customList().filter(c => c.platform === platformId).map(c => ({ id: c.id, on: c.enabled }))
    const middle = common.filter(c => c.on && !c.last)

    // Own collections of the platform go right after the three "now" rows, "all titles" rows close the page.
    return middle.slice(0, 3).map(row(true))
        .concat(custom)
        .concat(own.map(collectionById).filter(c => c && allowed(c)).map(row(true)))
        .concat(middle.slice(3).map(row(true)))
        .concat(common.filter(c => c.on && c.last).map(row(true)))
        .concat(common.filter(c => !c.on).map(row(false)))
}

export function rows(platformId) {
    const saved = storage.getObject('rows', {})[platformId] || {}
    const enabled = saved.enabled || {}
    const defaults = {}

    const ids = defaultRows(platformId).map(r => {
        defaults[r.id] = r.on

        return r.id
    })

    return ordered(ids, saved.order).map(id => ({
        collection: findCollection(id),
        enabled: enabled.hasOwnProperty(id) ? Boolean(enabled[id]) : defaults[id]
    })).filter(r => r.collection)
}

export function setRowEnabled(platformId, id, enabled) {
    changeRows(platformId, saved => { saved.enabled[id] = enabled })
}

export function enableAllRows(platformId) {
    const ids = rows(platformId).map(r => r.collection.id)

    changeRows(platformId, saved => ids.forEach(id => { saved.enabled[id] = true }))
}

export function moveRow(platformId, id, step) {
    const ids = swap(rows(platformId).map(r => r.collection.id), id, step)

    changeRows(platformId, saved => { saved.order = ids })
}

export function resetRows(platformId) {
    const all = storage.getObject('rows', {})

    delete all[platformId]
    storage.set('rows', all)
}

function changeRows(platformId, change) {
    const all = storage.getObject('rows', {})
    const saved = all[platformId] || {}

    saved.order = saved.order || []
    saved.enabled = saved.enabled || {}
    change(saved)
    all[platformId] = saved
    storage.set('rows', all)
}

/* Kids section */

// Platforms whose titles are merged into "Дітям": the chosen ones among those enabled in the menu.
export function kidsPlatforms() {
    const excluded = storage.getObject('kids_excluded', [])

    return enabledPlatforms().filter(p => !p.nokids && excluded.indexOf(p.id) < 0)
}

export function setKidsPlatform(id, included) {
    const excluded = storage.getObject('kids_excluded', []).filter(i => i !== id)

    if (!included) excluded.push(id)

    storage.set('kids_excluded', excluded)
}

/* Export and import */

export function exportSettings() {
    const general = {}

    // The 18+ section is switched on by hand on every device.
    for (const name in storage.DEFAULTS) if (name !== 'adult_menu') general[name] = storage.get(name)

    return {
        app: 'lampa-streamhub',
        format: 1,
        general,
        platforms: state(),
        rows: storage.getObject('rows', {}),
        custom: customList(),
        kids_excluded: storage.getObject('kids_excluded', [])
    }
}

// Throws an Error with a readable message; nothing is written unless the whole document is valid.
export function importSettings(text) {
    const data = validateExport(text)

    for (const name in data.general) storage.set(name, data.general[name])

    storage.set('platforms', data.platforms)
    storage.set('rows', data.rows)
    storage.set('custom', data.custom)
    storage.set('kids_excluded', data.kids_excluded)
}
