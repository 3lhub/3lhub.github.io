import { uk } from './uk.js'
import { en } from './en.js'
import { ru } from './ru.js'

/*
 * The interface follows Lampa's language: Ukrainian, English or Russian, English for any other.
 * Names of platforms, collections, genres and so on are written in Ukrainian in src/config; other languages
 * translate them by id in the nested dictionaries.
 */
export const DICTIONARIES = { uk, en, ru }

export function language() {
    // Very old builds may lack the storage; they only get the "update Lampa" message.
    const ready = typeof Lampa !== 'undefined' && Lampa.Storage
    const code = String((ready && Lampa.Storage.get('language', 'uk')) || 'uk')

    return DICTIONARIES[code] ? code : 'en'
}

export function t(key, values) {
    const own = DICTIONARIES[language()][key]
    let text = own === undefined ? (uk[key] === undefined ? key : uk[key]) : own

    for (const name in values || {}) text = text.replace('{' + name + '}', values[name])

    return text
}

/** Name of a configuration item, e.g. label('genres', 'comedy', 'Комедії'). The last argument is the Ukrainian name. */
export function label(kind, id, fallback) {
    const names = DICTIONARIES[language()][kind]

    return (names && names[id]) || fallback
}

export const platformName = p => label('platforms', p.id, p.title)
// Years are generated, so their names are templates; kids copies of a franchise share its name.
export const collectionName = c => (c.template ? t(c.template[0], { year: c.template[1] }) : label('collections', c.nameId || c.id, c.title))
export const genreName = g => label('genres', g.key, g.title)
