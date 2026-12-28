// Generates docs/collections.md from the configuration.
import { writeFileSync } from 'node:fs'
import { COLLECTIONS, GROUPS } from '../src/config/collections.js'

const SORT = { popular: 'популярність', rating: 'рейтинг', new: 'дата прем’єри', votes: 'кількість оцінок' }
const CHECK = { 'age:user': 'вік із налаштувань', 'age:toddler': 'до 3 років', 'age:preschool': '3–6 років', 'age:family': 'не вище PG', 'age:list': 'не вище 6 років', one_season: 'рівно один сезон' }

const describe = s => [
    '**' + (s.media === 'tv' ? 'серіали' : 'фільми') + '**',
    ...Object.entries(s.params).map(([k, v]) => '`' + k + '=' + String(v).replace(/\|/g, '\\|') + '`'),
    s.ids && 'перевірений список із ' + s.ids.length + ' назв (`src/config/kids.js`)',
    s.days && 'прем’єра за останні ' + s.days + ' днів',
    s.older && 'старші за ' + s.older + ' років',
    s.votes && (s.votes === 'min' ? 'поріг оцінок із налаштувань' : 'від ' + s.votes + ' оцінок'),
    s.verify && 'перевірка кожної назви: ' + CHECK[s.verify],
    s.sort && 'порядок: ' + SORT[s.sort]
].filter(Boolean).join(', ')

const lines = ['# Умови добірок', '', 'Файл створює `npm run docs` з `src/config/collections.js`.', '',
    'До кожного запиту додаються умови платформи: сервіс, країна й тип доступності або мережа чи студія. Типовий порядок: популярність на TMDB. Числа є ID жанрів, тегів, мереж і студій TMDB; `,` означає «і», `|` означає «або».', '']

for (const group in GROUPS) {
    lines.push('## ' + GROUPS[group], '', '| Добірка | Умови |', '|---|---|')
    COLLECTIONS.filter(c => c.group === group).forEach(c => lines.push('| ' + c.title + ' | ' + c.specs.map(describe).join('<br>') + ' |'))
    lines.push('')
}

writeFileSync('docs/collections.md', lines.join('\n'))
