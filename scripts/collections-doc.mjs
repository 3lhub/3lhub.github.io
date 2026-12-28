// Generates docs/collections.md (English) and docs/collections.uk.md from the configuration.
import { writeFileSync } from 'node:fs'
import { COLLECTIONS, GROUPS } from '../src/config/collections.js'
import { en } from '../src/locales/en.js'

const ENGLISH = en.collections

const LANGUAGES = {
    en: {
        file: 'docs/collections.md',
        head: ['# Rules of the collections', '', '**English** · [Українська](collections.uk.md)', '', '`npm run docs` writes this file from `src/config/collections.js`.', '',
            'Conditions of the platform are added to every request: service, country and availability type, or network or studio. The usual order is popularity on TMDB. Numbers are TMDB ids of genres, keywords, networks and studios; `,` means "and", `|` means "or".', ''],
        columns: ['Collection', 'Rules'],
        groups: en.groups,
        media: { tv: 'series', movie: 'films' },
        sort: { popular: 'popularity', rating: 'rating', new: 'premiere date', votes: 'number of votes' },
        check: { 'age:user': 'age from the settings', 'age:toddler': 'up to 3 years', 'age:preschool': '3–6 years', 'age:family': 'PG at most', 'age:list': '6 years at most', one_season: 'exactly one season', adult: 'nothing about minors, violence or incest' },
        list: n => 'hand-picked list of ' + n + ' titles (`src/config/kids.js`)', days: n => 'premiered in the last ' + n + ' days', older: n => 'older than ' + n + ' years',
        votes: n => (n === 'min' ? 'vote threshold from the settings' : 'at least ' + n + ' votes'), parts: 'all films of the TMDB collections ', verify: 'every title is checked: ', order: 'order: '
    },
    uk: {
        file: 'docs/collections.uk.md',
        head: ['# Умови добірок', '', '[English](collections.md) · **Українська**', '', 'Файл створює `npm run docs` з `src/config/collections.js`.', '',
            'До кожного запиту додаються умови платформи: сервіс, країна й тип доступності або мережа чи студія. Типовий порядок: популярність на TMDB. Числа є ID жанрів, тегів, мереж і студій TMDB; `,` означає «і», `|` означає «або».', ''],
        columns: ['Добірка', 'Умови'],
        groups: GROUPS,
        media: { tv: 'серіали', movie: 'фільми' },
        sort: { popular: 'популярність', rating: 'рейтинг', new: 'дата прем’єри', votes: 'кількість оцінок' },
        check: { 'age:user': 'вік із налаштувань', 'age:toddler': 'до 3 років', 'age:preschool': '3–6 років', 'age:family': 'не вище PG', 'age:list': 'не вище 6 років', one_season: 'рівно один сезон', adult: 'нічого про неповнолітніх, насильство чи інцест' },
        list: n => 'перевірений список із ' + n + ' назв (`src/config/kids.js`)', days: n => 'прем’єра за останні ' + n + ' днів', older: n => 'старші за ' + n + ' років',
        votes: n => (n === 'min' ? 'поріг оцінок із налаштувань' : 'від ' + n + ' оцінок'), parts: 'усі фільми колекцій TMDB ', verify: 'перевірка кожної назви: ', order: 'порядок: '
    }
}

const describe = (s, l) => [
    '**' + l.media[s.media] + '**',
    ...Object.entries(s.params).map(([k, v]) => '`' + k + '=' + String(v).replace(/\|/g, '\\|') + '`'),
    s.ids && l.list(s.ids.length),
    s.path && '`' + s.path + '`',
    s.collections && l.parts + s.collections.map(id => '[' + id + '](https://www.themoviedb.org/collection/' + id + ')').join(', '),
    s.days && l.days(s.days),
    s.older && l.older(s.older),
    s.votes && l.votes(s.votes),
    s.verify && l.verify + l.check[s.verify],
    s.sort && l.order + l.sort[s.sort]
].filter(Boolean).join(', ')

const englishName = c => (c.template ? en[c.template[0]].replace('{year}', c.template[1]) : ENGLISH[c.nameId || c.id])
const missing = COLLECTIONS.filter(c => !englishName(c)).map(c => c.id)

if (missing.length) throw new Error('No English name for ' + missing.join(', '))

for (const code in LANGUAGES) {
    const l = LANGUAGES[code]
    const lines = l.head.slice()

    for (const group in l.groups) {
        lines.push('## ' + l.groups[group], '', '| ' + l.columns.join(' | ') + ' |', '|' + l.columns.map(() => '---|').join(''))
        COLLECTIONS.filter(c => c.group === group).forEach(c => {
            lines.push('| ' + [code === 'en' ? englishName(c) : c.title].concat(c.specs.map(s => describe(s, l)).join('<br>')).join(' | ') + ' |')
        })
        lines.push('')
    }

    writeFileSync(l.file, lines.join('\n'))
}
