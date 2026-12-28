import * as storage from '../core/storage.js'
import * as preferences from '../services/preferences.js'
import * as providers from '../services/providers.js'
import { createReader } from '../services/collections.js'
import { isChild } from '../core/compatibility.js'
import { platformById } from '../config/platforms.js'
import { GROUPS, PICK_GROUPS } from '../config/collections.js'
import { AGE_GROUPS } from '../config/ratings.js'
import { regionName, WIDE } from '../config/regions.js'
import { collectionName, label, platformName, t } from '../locales/index.js'
import { createToolbar, fitEmpty } from './toolbar.js'
import { bindCard, applyVotes } from './cards.js'
import * as guard from './guard.js'
import { choose, chooseMode, chooseRegion } from './dialogs.js'

/*
 * Page of a platform and the "Дітям" section: rows of cards loaded in portions.
 * Activity fields: sh_platform (id or 'kids'), sh_only (kids: one platform), sh_pos { row, card }.
 */
export const COMPONENT = 'streamhub_platform'

export function openPlatform(id) {
    Lampa.Activity.push({ url: '', title: titleOf(id), component: COMPONENT, sh_platform: id, page: 1 })
}

export function openAdult() {
    guard.unlock(ok => { if (ok) openPlatform(preferences.ADULT) })
}

export function titleOf(id) {
    if (id === preferences.PICKS) return t('picks')
    if (id === preferences.ADULT) return '18+'

    return platformById(id) ? platformName(platformById(id)) : t('kids')
}

// What to read from: one platform, or all kids platforms at once.
export function targetsOf(platformId, only) {
    if (platformId === preferences.ADULT || platformId === preferences.PICKS) return [{ platform: { id: platformId, kind: 'any' }, region: '', mode: 'any' }]

    const list = platformId === preferences.KIDS
        ? preferences.kidsPlatforms().filter(p => !only || p.id === only)
        : [platformById(platformId)]

    return list.filter(Boolean).map(platform => ({ platform, region: preferences.platformRegion(platform.id), mode: preferences.platformMode(platform.id) }))
}

export function modeTitle(target) {
    return target.mode === 'provider' ? t('mode_provider') : t('origin_short')
}

// A page opened without the PIN, e.g. restored as the last one on start.
export function showLocked(showEmpty) {
    const possible = storage.get('adult_menu') && !isChild()

    showEmpty('18+', t(possible ? 'x_locked' : 'x_off'), possible ? [{ title: t('x_pin'), onEnter: () => guard.unlock(ok => { if (ok) reload() }) }] : [])
}

export function reload(changes) {
    const fields = { page: 1, sh_pos: null }

    for (const key in changes || {}) fields[key] = changes[key]

    Lampa.Activity.replace(fields)
}

export default function component(object) {
    const comp = Lampa.Maker.make('Main', object)
    const id = object.sh_platform
    const kids = id === preferences.KIDS
    const adult = id === preferences.ADULT
    const picks = id === preferences.PICKS
    const targets = targetsOf(id, object.sh_only)
    const target = targets[0]
    const readers = []
    const position = object.sh_pos && object.sh_pos.row ? object.sh_pos : null
    let queue = []
    let toolbar = null

    function buildToolbar() {
        if (adult) return createToolbar([])
        if (picks) return createToolbar([{ label: t('section'), value: object.sh_only ? label('groups', object.sh_only, GROUPS[object.sh_only]) : t('all_platforms'), run: chooseBlock }])

        if (kids) return createToolbar([
            { label: t('platform'), value: object.sh_only ? titleOf(object.sh_only) : t('all_platforms'), run: choosePlatform },
            { label: t('age'), value: label('ages', storage.get('kids_age'), AGE_GROUPS[storage.get('kids_age')].title), run: chooseAge }
        ])

        return createToolbar([
            target.mode === 'provider' && { label: t('region'), value: regionName(target.region), run: pickRegion },
            { label: t('mode'), value: modeTitle(target), run: target.platform.kind === 'service' ? pickMode : back => back() }
        ])
    }

    function chooseBlock(back) {
        const items = [''].concat(PICK_GROUPS).map(group => ({ title: group ? label('groups', group, GROUPS[group]) : t('all_platforms'), value: group, selected: group === (object.sh_only || '') }))

        choose(t('section'), items, value => reload({ sh_only: value }), back)
    }

    function choosePlatform(back) {
        const items = [{ title: t('all_platforms'), value: '', selected: !object.sh_only }]
            .concat(preferences.kidsPlatforms().map(p => ({ title: platformName(p), value: p.id, selected: p.id === object.sh_only })))

        choose(t('platform'), items, value => reload({ sh_only: value }), back)
    }

    function chooseAge(back) {
        const items = Object.keys(AGE_GROUPS).map(key => ({ title: label('ages', key, AGE_GROUPS[key].title), value: key, selected: key === storage.get('kids_age') }))

        choose(t('age'), items, value => {
            storage.set('kids_age', value)
            reload()
        }, back)
    }

    function pickRegion(back) {
        // "Netflix Україна" is a fixed regional view of the same service.
        if (target.platform.region) {
            Lampa.Noty.show(platformName(target.platform) + ': ' + t('region_locked'))

            return back()
        }

        chooseRegion(target.region, providers.regionsOf(target.platform), code => {
            preferences.setPlatformOption(id, 'region', code)
            reload()
        }, back)
    }

    function pickMode(back) {
        chooseMode(target.mode, mode => {
            preferences.setPlatformOption(id, 'mode', mode)
            reload()
        }, back)
    }

    function showEmpty(title, descr, buttons) {
        comp.params.empty = { title, descr, buttons: buttons || [] }
        comp.empty()
        fitEmpty(comp, toolbar)

        // Keep the toolbar reachable from the empty state.
        comp.empty_class.use({ onController: controller => { controller.up = () => (Navigator.canmove('up') ? Navigator.move('up') : toolbar.toggle()) } })
        comp.activity.toggle()
    }

    function toContent() {
        Lampa.Controller.toggle('content')
    }

    function unavailable() {
        const regions = providers.regionsOf(target.platform)
        const buttons = []

        if (regions.length) {
            const near = ['US', 'PL', 'GB', 'DE'].filter(code => regions.indexOf(code) >= 0)[0] || regions[0]

            if (!target.platform.region) {
                buttons.push({ title: t('open_region', { region: regionName(near) }), onEnter: () => { preferences.setPlatformOption(id, 'region', near); reload() } })
                buttons.push({ title: t('change_region'), onEnter: () => pickRegion(toContent) })
            }
        }

        buttons.push({ title: t('open_origin'), onEnter: () => { preferences.setPlatformOption(id, 'mode', 'origin'); reload() } })

        const values = { platform: platformName(target.platform), region: regionName(target.region) }

        if (regions.length) showEmpty(t('no_region_title', values), t('no_region_descr'), buttons)
        else showEmpty(t('no_provider_title', values), t('no_provider_descr'), buttons)
    }

    // Loads the next `count` rows together; empty rows are skipped and replaced by following ones.
    function loadRows(count, done, ready) {
        const batch = queue.splice(0, count)
        const lines = ready || []
        let wait = batch.length
        let failed = 0
        const loaded = []

        if (!wait) return done(lines, 0)

        batch.forEach((collection, index) => {
            const reader = createReader({ collection, targets, everywhere: kids && !object.sh_only })
            const finish = (error, data) => {
                if (error) failed++
                else if (data.results.length) loaded[index] = line(collection, reader, data)
                if (!error && data.stale) warnStale()

                if (--wait) return

                const all = lines.concat(loaded.filter(Boolean))

                // A dead connection fails for every row, so there is no point in asking for the rest.
                if (failed === batch.length) done(all, failed)
                else if (all.length < Math.min(2, count) && queue.length) loadRows(count, done, all)
                else done(all, failed)
            }

            readers.push(reader)

            if (reader.possible) reader.next(finish)
            else finish(null, { results: [] })
        })
    }

    let warned = false

    function warnStale() {
        if (warned) return

        warned = true
        Lampa.Noty.show(t('stale'))
    }

    function line(collection, reader, data) {
        const limit = storage.get('light') ? 10 : parseInt(storage.get('cards'), 10)

        return {
            title: collectionName(collection),
            results: data.results.slice(0, limit),
            total_pages: reader.ended && data.results.length <= limit ? 1 : 2,
            sh_collection: collection.id
        }
    }

    function more(collection) {
        Lampa.Activity.push({
            url: '', title: collectionName(collection) + ' · ' + titleOf(picks ? id : object.sh_only || id),
            component: 'streamhub_catalog', sh_platform: id, sh_only: object.sh_only || '', sh_collection: collection.id, page: 1
        })
    }

    function focusMore(item) {
        const button = $(item.html).find('.items-line__more')

        if (!button.length) return false

        const toCards = () => item.toggle()

        Lampa.Controller.add('streamhub_more', {
            invisible: true,
            link: comp,
            toggle: () => {
                Lampa.Controller.collectionSet(button.parent())
                Lampa.Controller.collectionFocus(button[0], button.parent())
            },
            left: () => Lampa.Controller.toggle('menu'),
            right: toCards,
            down: toCards,
            up: () => comp.emit('up'),
            back: () => Lampa.Activity.backward()
        })
        Lampa.Controller.toggle('streamhub_more')

        return true
    }

    // After the screen was destroyed by Lampa's history limit, put focus back on the same card.
    function restore() {
        if (!position) return

        const index = comp.items.map(i => i.data.sh_collection).indexOf(position.row)
        const item = comp.items[index]

        if (!item) return

        item.active = position.card
        item.emit('scroll')

        const card = item.items[Math.min(position.card, item.items.length - 1)]

        item.last = card.render(true)
        item.active = item.items.indexOf(card)
        item.scroll.immediate(item.last, true)
        comp.active = index
        comp.scroll.immediate(item.render(true))
    }

    comp.use({
        onCreate() {
            // The same kids rules apply when a child profile gets here, e.g. from a saved start page.
            const child = isChild()

            applyVotes(this.html)

            if (adult && !guard.allowed()) {
                toolbar = createToolbar([])

                return showLocked(showEmpty)
            }

            queue = preferences.rows(child ? preferences.KIDS : id).filter(r => r.enabled).map(r => r.collection)
                .filter(c => !picks || child || !object.sh_only || c.group === object.sh_only)
            if (!targets.length) {
                toolbar = createToolbar([])

                return showEmpty(t('empty_title'), t('kids_empty'))
            }

            toolbar = buildToolbar()
            this.html.insertBefore(toolbar.html[0], this.html.firstChild)
            this.scroll.minus(toolbar.html)
            Lampa.Layer.update(this.html)

            providers.load(() => {
                if (comp.destroyed) return
                if (!kids && target.mode === 'provider' && target.region !== WIDE && !providers.resolve(target.platform, target.region).length) return unavailable()

                let first = parseInt(storage.get('first_rows'), 10)

                if (position) first = Math.max(first, queue.map(c => c.id).indexOf(position.row) + 2)

                loadRows(first, (lines, failed) => {
                    if (comp.destroyed) return
                    if (lines.length) return comp.build(lines)

                    if (failed) showEmpty(t('error_title'), t('error_descr'))
                    else showEmpty(t('empty_title'), t('empty_descr'))
                })
            })
        },

        onBuild() {
            restore()
        },

        onNext(resolve, reject) {
            if (!queue.length) return reject()

            loadRows(3, lines => (lines.length ? resolve(lines) : reject()))
        },

        // Up from the first row goes to the toolbar before Lampa's header.
        onlyUp() {
            if (this.active > 0) {
                this.active--
                this.items[this.active].toggle()
            }
            else toolbar.toggle()
        },

        onInstance(item, data) {
            const collection = preferences.findCollection(data.sh_collection)

            item.use({
                onMore: () => more(collection),
                onCreate: () => $(item.html).addClass('streamhub-row'),
                onVisible: () => $(item.html).find('.items-line__more').text(t('show_all')),
                // Left from the first card leads to "Показати всі", so the remote does not have to pass the whole row.
                onlyLeft: () => (focusMore(item) ? null : Lampa.Controller.toggle('menu')),
                onInstance: (card, cardData) => {
                    bindCard(card, cardData, () => { object.sh_pos = { row: data.sh_collection, card: data.results.indexOf(cardData) } })
                }
            })
        },

        onDestroy() {
            readers.forEach(r => r.cancel())
        }
    })

    return comp
}
