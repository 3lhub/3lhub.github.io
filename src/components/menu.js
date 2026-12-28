import * as storage from '../core/storage.js'
import * as preferences from '../services/preferences.js'
import { platformName, t } from '../locales/index.js'
import { badge, KIDS, PICKS, STAR, STREAMS } from './icons.js'
import { choose, keepFocus } from './dialogs.js'
import { openAdult, openPlatform } from './platform.js'
import { isChild } from '../core/compatibility.js'
import { openCollection } from './catalog.js'

/*
 * Items of Lampa's side menu. Lampa sorts the menu by the names saved in `menu_sort` (interaction/menu/editor.js),
 * so new items are added to that list after "Серіали"; afterwards the user's own order in Lampa's editor is respected
 * until the order changes in StreamHub.
 */
const CLASS = 'streamhub-menu'

export function entries() {
    if (!storage.get('enabled')) return []

    const list = []

    if (storage.get('compact_menu')) list.push({ id: 'streams', title: t('streams'), icon: STREAMS, run: showPlatforms })
    else preferences.enabledPlatforms().forEach(p => {
        list.push({ id: p.id, title: platformName(p), icon: storage.get('menu_icons') ? badge(p.badge) : STREAMS, run: () => openPlatform(p.id) })
    })

    preferences.customList().filter(c => c.menu).forEach(c => {
        list.push({ id: c.id, title: c.title, icon: STAR, run: () => openCollection(c.id) })
    })

    if (storage.get('picks_menu')) list.push({ id: preferences.PICKS, title: t('picks'), icon: PICKS, run: () => openPlatform(preferences.PICKS) })
    if (storage.get('kids_menu')) list.push({ id: preferences.KIDS, title: t('kids'), icon: KIDS, run: () => openPlatform(preferences.KIDS) })

    if (storage.get('adult_menu') && !isChild()) list.push({ id: preferences.ADULT, title: '18+', icon: badge('18+'), run: openAdult })

    return list
}

function showPlatforms() {
    const back = keepFocus()

    choose(t('streams'), preferences.enabledPlatforms().map(p => ({ title: platformName(p), value: p.id })), openPlatform, back)
}

// Puts `names` as one block into the saved order. Returns null when nothing has to change.
export function placeNames(saved, names, previous, anchor) {
    const missing = names.some(name => saved.indexOf(name) < 0)

    if (!missing && previous.join('|') === names.join('|')) return null

    const ours = previous.concat(names)
    let at = -1

    // Stay where the block already was, otherwise go right after the anchor.
    for (let i = 0; i < saved.length && at < 0; i++) if (ours.indexOf(saved[i]) >= 0) at = i

    const before = at < 0 ? null : saved.slice(0, at)
    const rest = saved.filter(name => ours.indexOf(name) < 0)

    if (before) at = before.length
    else at = rest.indexOf(anchor) + 1 || rest.length

    return rest.slice(0, at).concat(names, rest.slice(at))
}

/**
 * The saved order consists of names, which change with Lampa's language, so every language gets its own order.
 * state: { language, orders }. Returns the order to use and the new state, or null when the language is the same.
 */
export function switchLanguage(saved, state, language, native, anchor) {
    // The first run remembers the language; a saved order without the anchor belongs to another one.
    if (state.language ? state.language === language : saved.indexOf(anchor) >= 0) return null

    const orders = storage.clone(state.orders || {})

    if (state.language) orders[state.language] = saved

    const known = orders[language]

    delete orders[language]

    return { order: known || native, known: Boolean(known), state: { language, orders } }
}

export function render() {
    const root = Lampa.Menu.render()
    const menu = root.find('.menu__list').eq(0)
    const list = entries()

    menu.find('.' + CLASS).remove()

    const text = item => $(item).find('.menu__text').text().trim()
    const anchor = menu.find('[data-action="tv"]')
    const names = list.map(e => e.title)
    let saved = storage.clone(Lampa.Storage.get('menu_sort', '[]') || [])

    const native = []

    menu.find('.menu__item').each(function () { native.push(text(this)) })

    // On the first start Lampa has not saved the order yet.
    if (!saved.length) saved = native.slice()

    const language = String(Lampa.Storage.get('language', 'uk'))
    const state = storage.getObject('menu_language', { language: '', orders: {} })
    const changed = list.length ? switchLanguage(saved, state, language, native, text(anchor)) : null

    if (changed) {
        saved = changed.order
        storage.set('menu_language', changed.state)
    }
    else if (list.length && !state.language) storage.set('menu_language', { language, orders: {} })

    // StreamHub's own names are translated too, so names saved in another language say nothing about this order.
    const previous = changed ? names : storage.getObject('menu_names', [])
    const order = placeNames(saved, names, previous, text(anchor)) || (changed && saved)

    let last = anchor

    list.forEach(entry => {
        const item = Lampa.Menu.addButton(entry.icon, entry.title, entry.run)

        item.addClass(CLASS).attr('data-action', 'streamhub_' + entry.id)

        if (last.length) item.insertAfter(last)

        last = item
    })

    if (order) {
        Lampa.Storage.set('menu_sort', order)
        storage.set('menu_names', names)
    }
}
