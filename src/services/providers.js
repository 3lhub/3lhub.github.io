import { request } from '../core/api.js'
import { WIDE } from '../config/regions.js'

/*
 * Watch providers known to TMDB, with the countries each one works in.
 * Used to confirm provider ids and to tell "no such service here" from "nothing found".
 */
let table = null

function parse(json) {
    const result = {}

    ;((json && json.results) || []).forEach(p => {
        result[p.provider_id] = { name: String(p.provider_name || '').toLowerCase().trim(), regions: Object.keys(p.display_priorities || {}) }
    })

    return result
}

// done(ok): on failure the built-in ids are trusted and every region is considered possible.
export function load(done) {
    if (table) return done(true)

    const loaded = {}
    let wait = 2

    ;['tv', 'movie'].forEach(media => {
        request('watch/providers/' + media, { language: 'en-US' }, 'providers', (error, json) => {
            if (!error) loaded[media] = parse(json)

            if (--wait === 0) {
                if (loaded.tv && loaded.movie) table = loaded

                done(Boolean(table))
            }
        })
    })
}

export function reset(value) {
    table = value || null
}

/** Provider ids of a platform, limited to a region when it is given. */
export function resolve(platform, region) {
    const known = platform.providers || []

    if (!table) return known

    const all = {}

    ;['tv', 'movie'].forEach(media => {
        for (const id in table[media]) {
            const entry = all[id] || (all[id] = { name: table[media][id].name, regions: [] })

            entry.regions = entry.regions.concat(table[media][id].regions)
        }
    })

    let ids = known.filter(id => all[id])

    // Names only help when TMDB replaced an id: "Apple TV" the shop must not be mixed with the service.
    if (!ids.length) ids = Object.keys(all).filter(id => (platform.names || []).indexOf(all[id].name) >= 0).map(Number)

    return region && region !== WIDE ? ids.filter(id => all[id].regions.indexOf(region) >= 0) : ids
}

export function regionsOf(platform) {
    if (!table) return []

    const found = {}

    resolve(platform).forEach(id => {
        ;['tv', 'movie'].forEach(media => {
            const entry = table[media][id]

            if (entry) entry.regions.forEach(code => { found[code] = true })
        })
    })

    return Object.keys(found).sort()
}

export function allRegions() {
    const found = {}

    if (table) ['tv', 'movie'].forEach(media => {
        for (const id in table[media]) table[media][id].regions.forEach(code => { found[code] = true })
    })

    return Object.keys(found).sort()
}
