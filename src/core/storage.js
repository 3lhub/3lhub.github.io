// All settings live under this prefix; nothing else in Lampa's storage is written except menu order (components/menu.js).
export const PREFIX = 'streamhub_'

export const DEFAULTS = {
    enabled: true,
    content_lang: 'auto',
    region: 'ALL',
    mode: 'provider',
    monetization: 'flatrate|free|ads',
    compact_menu: false,
    menu_icons: true,
    show_votes: true,
    hide_watched: false,
    hide_russian: true,
    cards: '20',
    first_rows: '4',
    min_votes: '200',
    picks_menu: true,
    kids_menu: true,
    kids_age: 'preschool',
    kids_hide_unknown: true,
    kids_runtime: '0',
    adult_menu: false,
    light: false,
    cache_time: 'normal',
    poster: 'lampa'
}

export function get(name) {
    const fallback = DEFAULTS[name]
    const value = Lampa.Storage.get(PREFIX + name, fallback === undefined ? '' : String(fallback))

    return typeof fallback === 'string' ? String(value) : value
}

export function set(name, value) {
    Lampa.Storage.set(PREFIX + name, value)
}

// Objects are cloned: Lampa returns the same instance it keeps in memory.
export function getObject(name, fallback) {
    const value = Lampa.Storage.get(PREFIX + name, JSON.stringify(fallback))

    if (!value || typeof value !== 'object' || Array.isArray(value) !== Array.isArray(fallback)) return clone(fallback)

    return clone(value)
}

export function clone(value) {
    return JSON.parse(JSON.stringify(value))
}
