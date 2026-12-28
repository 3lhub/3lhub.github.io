import * as preferences from '../services/preferences.js'
import * as providers from '../services/providers.js'
import { createReader } from '../services/collections.js'
import { SORTS } from '../services/query.js'
import { regionName } from '../config/regions.js'
import { platformById } from '../config/platforms.js'
import { label, platformName, t } from '../locales/index.js'
import { createToolbar, fitEmpty } from './toolbar.js'
import { bindCard, applyVotes } from './cards.js'
import { choose, chooseRegion } from './dialogs.js'
import { countFilters, editFilters } from './filters.js'
import * as guard from './guard.js'
import { modeTitle, reload, showLocked, targetsOf } from './platform.js'

/*
 * "Показати всі": the whole collection as a grid with paging, sorting and filters.
 * Activity fields: sh_platform, sh_only, sh_collection, sh_filters { sort, genre, ... }, sh_pos (index of the focused card).
 */
export const COMPONENT = 'streamhub_catalog'
const RESTORE_CARDS = 400

export default function component(object) {
    const comp = Lampa.Maker.make('Category', object)
    const collection = preferences.findCollection(object.sh_collection)
    const targets = targetsOf(object.sh_platform, object.sh_only)
    const target = targets[0]
    const adult = Boolean(collection && collection.adult)
    const single = object.sh_platform !== preferences.KIDS && Boolean(platformById(object.sh_platform))
    // Trends and franchises have their own order and contents.
    const fixed = Boolean(collection && collection.specs.some(s => s.path || s.collections))
    const filters = object.sh_filters || {}
    const wanted = object.sh_pos || 0
    let reader = null
    let toolbar = null

    function change(next) {
        reload({ sh_filters: next })
    }

    function buildToolbar() {
        if (fixed) return createToolbar([])

        const count = countFilters(filters)
        const sort = filters.sort || (collection.specs[0] && collection.specs[0].sort) || 'popular'

        return createToolbar([
            { label: t('sort'), value: label('sorts', sort, SORTS[sort].title), run: back => choose(t('sort'), Object.keys(SORTS).map(key => ({ title: label('sorts', key, SORTS[key].title), value: key, selected: key === sort })), value => {
                const next = {}

                for (const key in filters) next[key] = filters[key]

                next.sort = value
                change(next)
            }, back) },
            { label: t('filter'), value: count ? String(count) : '', run: back => editFilters(filters, collection.specs.length > 1, next => {
                if (filters.sort) next.sort = filters.sort

                change(next)
            }, back) },
            single && target.mode === 'provider' && { label: t('region'), value: regionName(target.region), run: back => {
                if (target.platform.region) return back()

                chooseRegion(target.region, providers.regionsOf(target.platform), code => {
                    preferences.setPlatformOption(target.platform.id, 'region', code)
                    reload()
                }, back)
            } },
            single && { label: t('mode'), value: modeTitle(target), run: back => back() }
        ])
    }

    function showEmpty(title, descr, extra) {
        const buttons = extra || (countFilters(filters) ? [{ title: t('f_reset'), onEnter: () => change({}) }] : [])

        comp.params.empty = { title, descr, buttons }
        comp.empty()
        fitEmpty(comp, toolbar)
        comp.empty_class.use({ onController: controller => { controller.up = () => (Navigator.canmove('up') ? Navigator.move('up') : toolbar.toggle()) } })
        comp.activity.toggle()
    }

    // Reads pages until the previously focused card is loaded again.
    function load(cards, done) {
        reader.next((error, data) => {
            const all = cards.concat(data ? data.results : [])

            if (data && data.stale) Lampa.Noty.show(t('stale'))
            if (!error && !reader.ended && all.length <= Math.min(wanted, RESTORE_CARDS)) load(all, done)
            else done(error, all)
        })
    }

    // The grid compares object.page with total_pages to decide whether there is a next page.
    function sync() {
        object.page = reader.page
        comp.total_pages = reader.ended ? reader.page : reader.page + 1
    }

    comp.use({
        onCreate() {
            applyVotes(this.html)

            if (adult && !guard.allowed()) {
                toolbar = createToolbar([])

                return showLocked(showEmpty)
            }

            if (!collection || !targets.length) {
                toolbar = createToolbar([])

                return showEmpty(t('empty_title'), t('empty_descr'))
            }

            toolbar = buildToolbar()
            this.html.insertBefore(toolbar.html[0], this.html.firstChild)
            this.scroll.minus(toolbar.html)
            Lampa.Layer.update(this.html)

            providers.load(() => {
                if (comp.destroyed) return

                reader = createReader({ collection, targets, filters, everywhere: object.sh_platform === preferences.KIDS && !object.sh_only })

                if (!reader.possible) return showEmpty(t('empty_title'), t('empty_descr'))

                load([], (error, cards) => {
                    if (comp.destroyed) return
                    if (!cards.length) return error ? showEmpty(t('error_title'), t('error_descr')) : showEmpty(t('empty_title'), t('empty_descr'))

                    comp.build({ results: cards, total_pages: reader.ended ? 1 : 2 })
                })
            })
        },

        onBuild() {
            sync()

            const card = this.items[Math.min(wanted, this.items.length - 1)]

            if (!wanted || !card) return

            this.last = card.render(true)
            this.active = this.items.indexOf(card)
            this.scroll.immediate(this.last)
        },

        onNext(resolve, reject) {
            reader.next((error, data) => {
                sync()

                if (error || !data.results.length) reject()
                else resolve({ results: data.results })
            })
        },

        onController(controller) {
            controller.up = () => (Navigator.canmove('up') ? Navigator.move('up') : toolbar.toggle())
        },

        onInstance(card, data) {
            bindCard(card, data, () => { object.sh_pos = comp.items.indexOf(card) })
        },

        onDestroy() {
            if (reader) reader.cancel()
        }
    })

    return comp
}

export function openCollection(id) {
    const custom = preferences.customList().filter(c => c.id === id)[0]

    if (!custom) return

    Lampa.Activity.push({
        url: '', title: custom.title + ' · ' + platformName(platformById(custom.platform)),
        component: COMPONENT, sh_platform: custom.platform, sh_only: '', sh_collection: id, page: 1
    })
}
