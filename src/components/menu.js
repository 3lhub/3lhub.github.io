import * as storage from '../core/storage.js'
import * as preferences from '../services/preferences.js'
import { t } from '../locales/uk.js'
import { badge, KIDS, STAR, STREAMS } from './icons.js'
import { choose, keepFocus } from './dialogs.js'
import { openPlatform } from './platform.js'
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
        list.push({ id: p.id, title: p.title, icon: storage.get('menu_icons') ? badge(p.badge) : STREAMS, run: () => openPlatform(p.id) })
    })

    preferences.customList().filter(c => c.menu).forEach(c => {
        list.push({ id: c.id, title: c.title, icon: STAR, run: () => openCollection(c.id) })
    })

    if (storage.get('kids_menu')) list.push({ id: preferences.KIDS, title: t('kids'), icon: KIDS, run: () => openPlatform(preferences.KIDS) })

    return list
}

function showPlatforms() {
    const back = keepFocus()

    choose(t('streams'), preferences.enabledPlatforms().map(p => ({ title: p.title, value: p.id })), openPlatform, back)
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

export function render() {
    const root = Lampa.Menu.render()
    const menu = root.find('.menu__list').eq(0)
    const list = entries()

    menu.find('.' + CLASS).remove()

    const text = item => $(item).find('.menu__text').text().trim()
    const anchor = menu.find('[data-action="tv"]')
    const names = list.map(e => e.title)
    let saved = storage.clone(Lampa.Storage.get('menu_sort', '[]') || [])

    // On the first start Lampa has not saved the order yet.
    if (!saved.length) menu.find('.menu__item').each(function () { saved.push(text(this)) })

    const order = placeNames(saved, names, storage.getObject('menu_names', []), text(anchor))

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
