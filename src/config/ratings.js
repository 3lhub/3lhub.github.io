// Age limits used by the kids collections. A value is the youngest age a certificate allows.
const BY_COUNTRY = {
    US: { 'TV-Y': 0, 'TV-G': 0, 'TV-Y7': 7, 'TV-Y7-FV': 7, 'TV-PG': 10, 'TV-14': 14, 'TV-MA': 17, G: 0, PG: 8, 'PG-13': 13, R: 17, 'NC-17': 18 },
    GB: { U: 0, UC: 0, PG: 8, '12A': 12 },
    CA: { C: 0, C8: 8, G: 0, PG: 10 },
    AU: { P: 0, C: 5, G: 0, PG: 10, M: 15, MA15: 15 },
    FR: { TP: 0, NR: null },
    BR: { L: 0, AL: 0 },
    NL: { AL: 0 },
    ES: { TP: 0, INFANTIL: 0, ALTA: 0 },
    IT: { T: 0 },
    KR: { ALL: 0 }
}

// 'TV-Y' -> 0, '12+' -> 12, unknown -> null
export function certificateAge(country, certificate) {
    const value = String(certificate || '').trim().toUpperCase()
    const map = BY_COUNTRY[country]

    if (!value) return null
    if (map && map.hasOwnProperty(value)) return map[value]

    const number = value.match(/^(?:FSK|VM|K|T|R)?[-\s]?(\d{1,2})\+?$/)

    return number ? parseInt(number[1], 10) : null
}

// The US certificate wins because it separates toddlers from older kids; otherwise the strictest known one.
export function minimalAge(ratings) {
    let us = null
    let strictest = null

    ;(ratings || []).forEach(r => {
        const age = certificateAge(r.iso_3166_1, r.rating)

        if (age === null) return
        if (r.iso_3166_1 === 'US' && (us === null || age > us)) us = age
        if (strictest === null || age > strictest) strictest = age
    })

    return us !== null ? us : strictest
}

// Film answers keep certificates one level deeper than series do.
export function flattenReleases(countries) {
    const result = []

    ;(countries || []).forEach(c => (c.release_dates || []).forEach(r => result.push({ iso_3166_1: c.iso_3166_1, rating: r.certification })))

    return result
}

// Hand-picked lists: a known rating above this still removes a title, a missing one does not.
export const LIST_AGE = 6

// PG films are fine for watching together with parents.
export const FAMILY_AGE = 8

export const AGE_GROUPS = {
    toddler: { title: 'До 3 років', max: 0 },
    preschool: { title: '3–6 років', max: 5 },
    school: { title: '7–12 років', max: 10 }
}
