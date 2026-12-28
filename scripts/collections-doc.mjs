// Generates docs/collections.md (English) and docs/collections.uk.md from the configuration.
import { writeFileSync } from 'node:fs'
import { COLLECTIONS, GROUPS } from '../src/config/collections.js'

const ENGLISH = {
    popular: 'Popular now', popular_tv: 'Popular series', popular_movie: 'Popular films', new_tv: 'New series', new_movie: 'New films', top_tv: 'Top series', top_movie: 'Top films',
    cartoon_tv: 'Animated series', kids_tv: 'Kids animated series', cartoon_movie: 'Animated films', family: 'Family', all_tv: 'All series', all_movie: 'All films',
    scifi: 'Sci-fi', fantasy: 'Fantasy', adventure: 'Adventure', action: 'Action', comedy: 'Comedy', drama: 'Drama', thriller: 'Thriller', mystery: 'Mystery', crime: 'Crime', horror: 'Horror',
    romance: 'Romance', history: 'History', war: 'War', doc_movie: 'Documentary films', doc_tv: 'Documentary series', reality: 'Reality', anime: 'Anime', adult_animation: 'Adult animation', miniseries: 'Miniseries',
    one_season: 'Series with one season', ended: 'Ended series', movie_8: 'Films rated 8 and above', tv_8: 'Series rated 8 and above', movie_90: 'Films under 90 minutes', tv_short: 'Series with short episodes',
    korean: 'Korean series', british: 'British series', european: 'European cinema', ukrainian: 'Ukrainian films and series', christmas: 'Christmas and New Year films', nature: 'Nature and animals', space: 'Space',
    dinosaurs: 'Dinosaurs', science: 'Technology and science', superheroes: 'Superheroes', hidden_gems: 'Hidden gems', classics: 'Classics of the platform',
    netflix_originals: 'Netflix network series', crime_docs: 'True crime series', standup: 'Stand-up', disney_animation: 'Disney Animation', pixar: 'Pixar', marvel: 'Marvel', lucasfilm: 'Star Wars and Lucasfilm',
    natgeo: 'National Geographic', disney_junior: 'Disney Junior', disney_classic: 'Classic Disney animated films', hbo_series: 'HBO series', dc: 'DC', warner: 'Warner Bros.', cartoon_network: 'Cartoon Network',
    adult_swim: 'Adult Swim', crime_drama: 'Crime dramas', apple_series: 'Apple TV+ series', apple_movies: 'Apple Studios films', amazon_originals: 'Prime Video series', nickelodeon: 'Nickelodeon', nick_jr: 'Nick Jr.',
    star_trek: 'Star Trek', showtime: 'Showtime',
    k_series: 'Kids animated series', k_age3: 'Series for age 3', k_age4: 'Series for age 4', k_age5: 'Series for age 5', k_age6: 'Series for age 6', k_new: 'New animated series', k_top: 'Top animated series',
    k_classic: 'Classic animated series', k_disney_junior: 'Disney Junior series', k_nick_jr: 'Nick Jr. series', k_pbs: 'PBS Kids series', k_cbeebies: 'CBeebies series', k_movies: 'Animated films', k_toddler: 'For toddlers',
    k_preschool: 'For preschoolers', k_education: 'Learning', k_animals: 'Animals', k_cars: 'Cars', k_trains: 'Trains', k_dinosaurs: 'Dinosaurs', k_music: 'Music', k_short: 'Under 15 minutes', k_family: 'For the whole family',
    x_popular: 'Popular 18+', x_new: 'New 18+', x_top: 'Top rated 18+', x_parody: 'Parodies 18+', x_classic: 'Classics 18+', x_all: 'Everything 18+'
}

const LANGUAGES = {
    en: {
        file: 'docs/collections.md',
        head: ['# Rules of the collections', '', '**English** · [Українська](collections.uk.md)', '', '`npm run docs` writes this file from `src/config/collections.js`.', '',
            'Conditions of the platform are added to every request: service, country and availability type, or network or studio. The usual order is popularity on TMDB. Numbers are TMDB ids of genres, keywords, networks and studios; `,` means "and", `|` means "or".', ''],
        columns: ['On screen', 'English', 'Rules'],
        groups: { main: 'Main', genre: 'Genres', theme: 'Themes', brand: 'Platform rows', kids: 'Kids', adult: '18+' },
        media: { tv: 'series', movie: 'films' },
        sort: { popular: 'popularity', rating: 'rating', new: 'premiere date', votes: 'number of votes' },
        check: { 'age:user': 'age from the settings', 'age:toddler': 'up to 3 years', 'age:preschool': '3–6 years', 'age:family': 'PG at most', 'age:list': '6 years at most', one_season: 'exactly one season', adult: 'nothing about minors, violence or incest' },
        list: n => 'hand-picked list of ' + n + ' titles (`src/config/kids.js`)', days: n => 'premiered in the last ' + n + ' days', older: n => 'older than ' + n + ' years',
        votes: n => (n === 'min' ? 'vote threshold from the settings' : 'at least ' + n + ' votes'), verify: 'every title is checked: ', order: 'order: '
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
        votes: n => (n === 'min' ? 'поріг оцінок із налаштувань' : 'від ' + n + ' оцінок'), verify: 'перевірка кожної назви: ', order: 'порядок: '
    }
}

const describe = (s, l) => [
    '**' + l.media[s.media] + '**',
    ...Object.entries(s.params).map(([k, v]) => '`' + k + '=' + String(v).replace(/\|/g, '\\|') + '`'),
    s.ids && l.list(s.ids.length),
    s.days && l.days(s.days),
    s.older && l.older(s.older),
    s.votes && l.votes(s.votes),
    s.verify && l.verify + l.check[s.verify],
    s.sort && l.order + l.sort[s.sort]
].filter(Boolean).join(', ')

const missing = COLLECTIONS.filter(c => !ENGLISH[c.id]).map(c => c.id)

if (missing.length) throw new Error('No English name for ' + missing.join(', '))

for (const code in LANGUAGES) {
    const l = LANGUAGES[code]
    const lines = l.head.slice()

    for (const group in l.groups) {
        lines.push('## ' + l.groups[group], '', '| ' + l.columns.join(' | ') + ' |', '|' + l.columns.map(() => '---|').join(''))
        COLLECTIONS.filter(c => c.group === group).forEach(c => {
            const names = code === 'en' ? [c.title, ENGLISH[c.id]] : [c.title]

            lines.push('| ' + names.concat(c.specs.map(s => describe(s, l)).join('<br>')).join(' | ') + ' |')
        })
        lines.push('')
    }

    writeFileSync(l.file, lines.join('\n'))
}
