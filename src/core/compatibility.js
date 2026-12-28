// Lampa 3.0 introduced Lampa.Maker, which the plugin's screens are built on.
export const MIN_LAMPA = 300

export function supported() {
    return Boolean(Lampa.Manifest && Lampa.Manifest.app_digital >= MIN_LAMPA && Lampa.Maker && Lampa.SettingsApi && Lampa.Router)
}

export function permit() {
    return (Lampa.Account && Lampa.Account.Permit) || {}
}

export function isChild() {
    return Boolean(permit().child)
}

// Lampa limits profiles up to 14 years to the animation genre (core/api/sources/tmdb.js), so do we.
export function isSmallChild() {
    return Boolean(permit().child_small)
}
