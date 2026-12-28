import * as storage from '../core/storage.js'
import * as cache from '../core/cache.js'
import * as api from '../core/api.js'
import logger from '../core/logger.js'
import * as preferences from '../services/preferences.js'
import * as providers from '../services/providers.js'
import { newCustomId } from '../services/custom.js'
import { SORTS } from '../services/query.js'
import { GENRES, genreByKey } from '../config/genres.js'
import { GROUPS } from '../config/collections.js'
import { AGE_GROUPS } from '../config/ratings.js'
import { regionName, MAIN_REGIONS, REGION_NAMES, WIDE, WIDE_REGIONS } from '../config/regions.js'
import { platformById, PLATFORMS } from '../config/platforms.js'
import { VERSION, CHANNEL, DATE, REPO } from '../version.js'
import { collectionName, genreName, label, platformName, t } from '../locales/index.js'
import { STREAMS } from './icons.js'
import { choose, chooseMode, chooseRegion, message } from './dialogs.js'
import { fieldItems } from './filters.js'
import * as menu from './menu.js'
import * as guard from './guard.js'
import { titleOf } from './platform.js'
import { isChild } from '../core/compatibility.js'

/* Section "StreamHub" of Lampa's settings. Lists with order are edited in Select dialogs. */
const COMPONENT = 'streamhub'

function back() {
    Lampa.Controller.toggle('settings_component')
}

export function applyPerformance() {
    const light = storage.get('light')

    api.options.parallel = light ? 3 : 6
    cache.setLimit(light ? 800 : 2500)
}

function add(type, name, title, extra) {
    const more = extra || {}
    const param = { name: storage.PREFIX + name, type }

    if (type === 'select') param.values = more.values
    if (type !== 'button' && type !== 'title') param.default = storage.DEFAULTS[name]

    Lampa.SettingsApi.addParam({ component: COMPONENT, param, field: { name: title, description: more.descr }, onChange: more.change })
}

const heading = key => add('title', 'title_' + key, t(key))
const button = (name, change, descr) => add('button', name, t(name), { change, descr: descr && t(descr) })
const toggle = (name, key, change, descr) => add('trigger', name, t(key), { change, descr: descr && t(descr) })
const select = (name, key, values, change, descr) => add('select', name, t(key), { values, change, descr: descr && t(descr) })

export function register() {
    const redraw = () => menu.render()
    const regions = {}
    const ages = {}

    const first = [WIDE].concat(MAIN_REGIONS)

    first.concat(Object.keys(REGION_NAMES).filter(c => first.indexOf(c) < 0)).forEach(code => { regions[code] = regionName(code) })
    Object.keys(AGE_GROUPS).forEach(key => { ages[key] = label('ages', key, AGE_GROUPS[key].title) })

    Lampa.SettingsApi.addComponent({ component: COMPONENT, name: 'StreamHub', icon: STREAMS })

    heading('s_general')
    toggle('enabled', 's_enabled', redraw, 's_enabled_d')
    select('content_lang', 's_lang', { auto: t('lang_auto'), uk: t('lang_uk'), en: t('lang_en'), lampa: t('lang_lampa') }, null, 's_lang_d')
    add('select', 'region', t('s_region'), { values: regions, descr: t('s_region_d', { list: WIDE_REGIONS.map(regionName).join(', ') }) })
    select('mode', 's_mode', { provider: t('mode_provider'), origin: t('mode_origin') })
    select('monetization', 's_money', { flatrate: t('money_flat'), 'flatrate|free|ads': t('money_free') })
    toggle('compact_menu', 's_compact', redraw, 's_compact_d')
    toggle('menu_icons', 's_icons', redraw)
    toggle('show_votes', 's_votes')
    toggle('hide_watched', 's_watched', null, 's_watched_d')
    toggle('hide_russian', 's_russian', null, 's_russian_d')
    select('cards', 's_cards', { 10: '10', 15: '15', 20: '20' })
    select('first_rows', 's_first', { 3: '3', 4: '4', 5: '5' })
    select('min_votes', 's_votes_min', { 20: '20', 50: '50', 100: '100', 200: '200', 500: '500' })

    heading('s_platforms')
    button('s_platforms_btn', () => managePlatforms(), 's_platforms_d')

    heading('s_rows')
    toggle('picks_menu', 's_picks_menu', redraw, 's_picks_d')
    button('s_rows_btn', () => chooseRowsPlatform(), 's_rows_d')
    button('s_custom_btn', () => manageCustom(), 's_custom_d')

    heading('s_kids')
    toggle('kids_menu', 's_kids_menu', redraw)
    button('s_kids_platforms', () => manageKids())
    select('kids_age', 's_age', ages)
    toggle('kids_hide_unknown', 's_unknown', null, 's_unknown_d')
    select('kids_runtime', 's_kids_runtime', { 0: t('no_limit'), 10: '10 ' + t('minutes'), 15: '15 ' + t('minutes'), 30: '30 ' + t('minutes') })

    if (!isChild()) {
        heading('x_title')
        toggle('adult_menu', 'x_switch', value => switchAdult(String(value) === 'true'), 'x_switch_d')
    }

    heading('s_perf')
    toggle('light', 's_light', applyPerformance, 's_light_d')
    select('cache_time', 's_cache', { short: t('cache_short'), normal: t('cache_normal'), long: t('cache_long') })
    select('poster', 's_poster', { lampa: t('poster_lampa'), w200: t('poster_low'), w300: t('poster_mid'), w500: t('poster_high') })
    button('s_clear', () => cache.clear(() => { providers.reset(); Lampa.Noty.show(t('cleared')) }), 's_clear_d')
    button('s_diag', () => diagnostics())
    button('s_export', () => exportDialog())
    button('s_import', () => importDialog(), 's_import_d')

    heading('s_about')
    add('button', 'about', 'StreamHub ' + VERSION + (CHANNEL === 'beta' ? ' beta' : ''), { descr: t('about_text'), change: about })
}

// Turned on only after the age is confirmed and the PIN is entered or created; until then the value stays off.
function switchAdult(on) {
    const finish = ok => {
        storage.set('adult_menu', ok)
        menu.render()
        Lampa.Settings.update()

        if (ok) Lampa.Noty.show(t('x_ready'), { time: 6000 })
    }

    if (!on) return menu.render()

    storage.set('adult_menu', false)
    choose(t('x_confirm'), [
        { title: t('x_no'), value: false, selected: true },
        { title: t('x_yes'), subtitle: t('x_yes_d'), value: true }
    ], yes => (yes ? guard.unlock(finish) : finish(false)), () => finish(false))
}

/* Generic list with order: shows items, opens actions for the chosen one, returns to the same item. */
function manageList(title, read, actions, exit, extra) {
    const show = focus => {
        const items = (extra ? extra(() => show(focus)) : []).concat(read().map(row => ({
            title: row.title,
            subtitle: row.subtitle,
            ghost: row.off,
            selected: row.id === focus,
            run: () => {
                const again = () => show(row.id)

                choose(row.title, actions(row, again).filter(Boolean).map(a => ({
                    title: a.title,
                    subtitle: a.subtitle,
                    run: () => {
                        a.run()

                        if (!a.stay) again()
                    }
                })), null, again)
            }
        })))

        choose(title, items, null, exit)
    }

    show()
}

function moves(change) {
    return [{ title: t('up'), run: () => change(-1) }, { title: t('down'), run: () => change(1) }]
}

function managePlatforms() {
    const read = () => preferences.platforms().map(({ platform: p, enabled }) => ({
        id: p.id,
        title: platformName(p),
        off: !enabled,
        enabled,
        platform: p,
        subtitle: [
            t(enabled ? 'enabled' : 'disabled'),
            p.kind === 'service' ? regionName(preferences.platformRegion(p.id)) : t('only_origin'),
            p.kind === 'service' && preferences.platformMode(p.id) === 'origin' ? t('origin_short') : '',
            p.limited ? t('limited') : ''
        ].filter(Boolean).join(' · ')
    }))
    const actions = (row, again) => {
        const p = row.platform
        const service = p.kind === 'service'
        const save = option => value => {
            preferences.setPlatformOption(p.id, option, value)
            again()
        }
        const general = option => [{ title: t('as_general'), value: '', selected: !preferences.platformOption(p.id, option) }]

        return [{ title: t(row.enabled ? 'turn_off' : 'turn_on'), run: () => { preferences.setPlatformEnabled(p.id, !row.enabled); menu.render() } }]
            .concat(moves(step => { preferences.movePlatform(p.id, step); menu.render() }), [
                service && !p.region && {
                    title: t('region'), subtitle: regionName(preferences.platformRegion(p.id)), stay: true,
                    run: () => providers.load(() => chooseRegion(preferences.platformOption(p.id, 'region'), providers.regionsOf(p), save('region'), again, general('region')))
                },
                service && {
                    title: t('mode'), subtitle: t('mode_' + preferences.platformMode(p.id)), stay: true,
                    run: () => chooseMode(preferences.platformOption(p.id, 'mode'), save('mode'), again, general('mode'))
                }
            ])
    }

    manageList(t('s_platforms_btn'), read, actions, back)
}

function chooseRowsPlatform() {
    const items = preferences.platforms().filter(p => p.enabled).map(p => ({ title: platformName(p.platform), value: p.platform.id }))
        .concat({ title: t('picks'), value: preferences.PICKS }, { title: t('kids'), value: preferences.KIDS })

    choose(t('s_rows_btn'), items, manageRows, back)
}

function manageRows(platformId) {
    const title = titleOf(platformId)
    const read = () => preferences.rows(platformId).map(({ collection: c, enabled }) => ({
        id: c.id, title: collectionName(c), off: !enabled, enabled, subtitle: t(enabled ? 'enabled' : 'disabled') + ' · ' + (GROUPS[c.group] ? label('groups', c.group, GROUPS[c.group]) : t('s_custom_btn'))
    }))
    const actions = row => [{ title: t(row.enabled ? 'turn_off' : 'turn_on'), run: () => preferences.setRowEnabled(platformId, row.id, !row.enabled) }]
        .concat(moves(step => preferences.moveRow(platformId, row.id, step)))

    manageList(title, read, actions, chooseRowsPlatform, again => [{
        title: t('r_all'),
        run: () => {
            preferences.enableAllRows(platformId)
            again()
        }
    }, {
        title: t('r_reset'),
        run: () => {
            preferences.resetRows(platformId)
            Lampa.Noty.show(t('r_reset_done'))
            again()
        }
    }])
}

function manageKids() {
    const show = () => {
        const included = preferences.kidsPlatforms().map(p => p.id)
        const list = preferences.enabledPlatforms().filter(p => !p.nokids)

        Lampa.Select.show({
            title: t('s_kids_platforms'),
            items: list.map(p => ({ title: platformName(p), checkbox: true, checked: included.indexOf(p.id) >= 0, id: p.id })),
            onCheck: item => preferences.setKidsPlatform(item.id, item.checked),
            onBack: back
        })
    }

    show()
}

/* Custom collections */

function manageCustom() {
    const read = () => preferences.customList().map(c => ({
        id: c.id, title: c.title, off: !c.enabled, item: c,
        subtitle: platformName(platformById(c.platform)) + ' · ' + t(c.enabled ? 'enabled' : 'disabled') + (c.menu ? ' · ' + t('c_menu') : '')
    }))
    const actions = row => [
        { title: t('c_edit'), stay: true, run: () => editCustom(row.item) },
        { title: t(row.item.enabled ? 'turn_off' : 'turn_on'), run: () => { row.item.enabled = !row.item.enabled; preferences.saveCustom(row.item) } }
    ].concat(moves(step => { preferences.moveCustom(row.id, step); menu.render() }), [
        { title: t('remove'), run: () => { preferences.removeCustom(row.id); menu.render() } }
    ])

    manageList(t('s_custom_btn'), read, actions, back, () => [{ title: t('c_new'), run: () => editCustom() }])
}

function editCustom(source) {
    const item = storage.clone(source || { id: newCustomId(), title: '', platform: preferences.platforms()[0].platform.id, media: 'tv', genres: [], sort: 'popular', enabled: true, menu: false })

    const show = () => {
        const medias = { tv: t('series'), movie: t('movies'), both: t('both') }
        const items = [
            { title: t('c_name'), subtitle: item.title || '—', run: () => Lampa.Input.edit({ title: t('c_name'), value: item.title, free: true, nosave: true, nomic: true }, value => { item.title = value; show() }) },
            { title: t('c_platform'), subtitle: platformName(platformById(item.platform)), run: () => choose(t('c_platform'), PLATFORMS.map(p => ({ title: platformName(p), value: p.id, selected: p.id === item.platform })), value => { item.platform = value; show() }, show) },
            { title: t('f_type'), subtitle: medias[item.media], run: () => choose(t('f_type'), Object.keys(medias).map(key => ({ title: medias[key], value: key, selected: key === item.media })), value => { item.media = value; show() }, show) },
            { title: t('c_genres'), subtitle: item.genres.map(key => genreName(genreByKey(key))).join(', ') || t('any'), run: chooseGenres }
        ].concat(fieldItems(item, ['max_runtime', 'min_rating', 'year_from', 'year_to', 'country', 'lang'], show), [
            { title: t('sort'), subtitle: label('sorts', item.sort, SORTS[item.sort].title), run: () => choose(t('sort'), Object.keys(SORTS).map(key => ({ title: label('sorts', key, SORTS[key].title), value: key, selected: key === item.sort })), value => { item.sort = value; show() }, show) },
            { title: t('c_enabled'), subtitle: t(item.enabled ? 'yes' : 'no'), run: () => { item.enabled = !item.enabled; show() } },
            { title: t('c_menu'), subtitle: t(item.menu ? 'yes' : 'no'), run: () => { item.menu = !item.menu; show() } },
            { title: t('save'), run: save }
        ])

        choose(item.title || t('c_new'), items, null, manageCustom)
    }

    function chooseGenres() {
        Lampa.Select.show({
            title: t('c_genres'),
            items: GENRES.map(g => ({ title: genreName(g), checkbox: true, checked: item.genres.indexOf(g.key) >= 0, key: g.key })),
            onCheck: genre => {
                item.genres = item.genres.filter(key => key !== genre.key)

                if (genre.checked) item.genres.push(genre.key)
            },
            onBack: show
        })
    }

    function save() {
        if (!preferences.saveCustom(item)) {
            Lampa.Noty.show(t('c_need_name'))

            return show()
        }

        menu.render()
        Lampa.Noty.show(t('c_saved'))
        manageCustom()
    }

    show()
}

/* Service dialogs */

function paragraph(text) {
    return $('<p></p>').text(text)
}

function exportDialog() {
    const json = JSON.stringify(preferences.exportSettings())

    message(t('s_export'), $('<div class="streamhub-json"></div>').text(json), back)
    Lampa.Utils.copyTextToClipboard(json, () => Lampa.Noty.show(t('copied')), () => {})
}

function importDialog() {
    Lampa.Input.edit({ title: t('s_import'), value: '', free: true, nosave: true, nomic: true }, text => {
        if (!text) return back()

        try {
            preferences.importSettings(text)
            applyPerformance()
            menu.render()
            Lampa.Noty.show(t('imported'))
        }
        catch (e) {
            Lampa.Noty.show(e.message)
        }

        // Redraws the values of the open section.
        Lampa.Settings.update()
    })
}

function about() {
    const body = $('<div></div>')

    ;[
        t('about_text'),
        t(CHANNEL === 'beta' ? 'about_beta' : 'about_version', { version: VERSION, date: DATE }),
        'GitHub: ' + REPO,
        t('about_changes') + ': ' + REPO + '/releases',
        t('tmdb_uk'),
        t('tmdb_credit'),
        t('justwatch')
    ].forEach(text => body.append(paragraph(text)))

    message('StreamHub', body, back)
}

function diagnostics() {
    const started = Date.now()

    providers.load(ok => cache.size(count => {
        const body = $('<div></div>')
        const lines = [
            'StreamHub ' + VERSION + ' (' + CHANNEL + '), Lampa ' + Lampa.Manifest.app_version,
            t('g_tmdb', { state: t(ok ? 'g_ok' : 'g_fail'), ms: Date.now() - started, proxy: t(Lampa.Storage.field('proxy_tmdb') ? 'd_yes' : 'd_no') }),
            t('g_cache', { count })
        ]

        preferences.enabledPlatforms().filter(p => p.kind === 'service').forEach(p => {
            const region = preferences.platformRegion(p.id)
            const here = providers.resolve(p, region)

            lines.push(platformName(p) + ': ' + regionName(region) + ' — ' + (here.length ? 'ID ' + here.join(', ') : t('g_none')) + '; ' + t('g_regions', { count: providers.regionsOf(p).length }))
        })

        logger.entries().slice(-6).forEach(e => lines.push(new Date(e.time).toLocaleTimeString() + ' ' + e.text))
        lines.forEach(text => body.append(paragraph(text)))
        message(t('s_diag'), body, back)
    }))
}
