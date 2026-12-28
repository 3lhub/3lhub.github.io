import { GENRES, genreByKey } from '../config/genres.js'
import { COUNTRIES, LANGUAGES, regionName } from '../config/regions.js'
import { genreName, label, t } from '../locales/index.js'
import { choose } from './dialogs.js'

/*
 * Editors of the filter object { type, genre, year_from, year_to, min_rating, country, lang, min_runtime, max_runtime },
 * shared by the catalogue and by custom collections.
 */
const RATINGS = [5, 6, 6.5, 7, 7.5, 8, 8.5]
const RUNTIMES = [10, 15, 20, 30, 45, 60, 90, 120]

function years() {
    const list = []

    for (let y = new Date().getFullYear() + 1; y >= 1950; y -= y > 1990 ? 1 : 10) list.push(y)

    return list
}

function options(values, current, title, empty) {
    return [{ title: empty || t('any'), value: '', selected: !current }]
        .concat(values.map(v => ({ title: title ? title(v) : String(v), value: v, selected: v === current })))
}

export const FIELDS = {
    type: {
        title: 'f_type', show: v => (v === 'tv' ? t('series') : t('movies')), empty: 'both',
        items: v => options(['tv', 'movie'], v, x => FIELDS.type.show(x), t('both'))
    },
    genre: { title: 'f_genre', show: v => genreName(genreByKey(v)), items: v => options(GENRES.map(g => g.key), v, x => FIELDS.genre.show(x)) },
    year_from: { title: 'f_year_from', show: String, items: v => options(years(), v) },
    year_to: { title: 'f_year_to', show: String, items: v => options(years(), v) },
    min_rating: { title: 'f_rating', show: v => t('from') + ' ' + v, items: v => options(RATINGS, v, x => FIELDS.min_rating.show(x)) },
    country: { title: 'f_country', empty: 'any_f', show: regionName, items: v => options(COUNTRIES, v, regionName, t('any_f')) },
    lang: { title: 'f_lang', empty: 'any_f', show: v => label('languages', v, LANGUAGES[v] || v), items: v => options(Object.keys(LANGUAGES), v, x => FIELDS.lang.show(x), t('any_f')) },
    max_runtime: { title: 'f_runtime', empty: 'any_f', show: v => t('upto') + ' ' + v + ' ' + t('minutes'), items: v => options(RUNTIMES, v, x => FIELDS.max_runtime.show(x), t('any_f')) }
}

// Items of a menu that edits `values`; `again` reopens the menu after a choice.
export function fieldItems(values, names, again) {
    return names.map(name => {
        const field = FIELDS[name]
        const value = values[name]

        return {
            title: t(field.title),
            subtitle: value ? field.show(value) : t(field.empty || 'any'),
            run: () => choose(t(field.title), field.items(value), chosen => {
                if (chosen) values[name] = chosen
                else delete values[name]

                again()
            }, again)
        }
    })
}

export function countFilters(filters) {
    return Object.keys(FIELDS).filter(name => filters[name]).length
}

export function editFilters(filters, mixed, apply, back) {
    const values = {}

    for (const key in filters) values[key] = filters[key]

    const names = Object.keys(FIELDS).filter(name => name !== 'type' || mixed)
    const again = () => {
        const items = [{ title: t('f_apply'), run: () => apply(values), selected: true }]
            .concat(fieldItems(values, names, again))

        if (countFilters(values)) items.push({ title: t('f_reset'), run: () => apply({}) })

        choose(t('filter'), items, null, back)
    }

    again()
}
