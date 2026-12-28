import { EUROPE } from './regions.js'
import { BY_AGE } from './kids.js'
import { DECADES, FRANCHISES, TOPICS } from './picks.js'

const ADULT = '445|284535|301766|345933|372918|378243|378244|377541|375524|343572|190370|155139|345881|375625'

/*
 * A collection is data only. Fields:
 *   ttl    - 'popular' (3 h), 'new' (6 h) or 'genre' (24 h), see core/cache.js
 *   specs  - one TMDB discover request per entry: { media, sort, params, votes, days, older, verify }
 *            votes  - 'min' uses the user's threshold, a number is used as is
 *            days   - released within the last N days
 *            older  - released more than N years ago
 *            ids    - a fixed list of titles instead of a discover request
 *            verify - per-title check that discover cannot do: 'age:<group>', 'one_season'
 *            path        - another TMDB list instead of discover, e.g. 'trending/movie/day'
 *            collections - TMDB collection ids: all films of a franchise in the order of release
 *   section - 'picks' for the rows of "Добірки", which do not depend on a platform
 *   brand  - the networks/companies of `params` name a sub-brand and replace the platform's own in origin mode
 *   adult  - belongs to the 18+ section, the only place that asks TMDB for adult titles
 *   only   - platform ids the collection makes sense for
 */
const ANIMALS = '18165|361118|267848|15162|977|9902'
const NATURE = '18330|9902|18165|361118|221355'
const TRAINS = '13008|256087|1544|163671|234673|282843|238738'
const CARS = '310324|286354|156546|9276|293629|191279'
const DINOSAURS = '12616|383768'
const SPACE = '9882|252634|3801|14626|191132'
const SCIENCE = '1576|287067|14760'
const EDUCATION = '18257|254384|357892|378932|378923|378931|294318'
const MUSIC = '4344|283297|12990|248301|155467'
const CHRISTMAS = '207317|613|252123|336526'
const ADULT_ANIMATION = '161919|315444'

const tv = (params, extra) => spec('tv', params, extra)
const movie = (params, extra) => spec('movie', params, extra)

function spec(media, params, extra) {
    const result = { media, params: params || {} }

    for (const key in extra || {}) result[key] = extra[key]

    return result
}

const RATING = { sort: 'rating', votes: 'min' }

// An exact certificate: "certification.lte" also lets unrated films through. Every film is checked again by `verify`.
const G = { certification_country: 'US', certification: 'G' }
const G_PG = { certification_country: 'US', certification: 'G|PG' }

function merge(a, b) {
    const result = {}

    for (const key in a) result[key] = a[key]
    for (const key in b || {}) result[key] = b[key]

    return result
}

function kidsTv(params, group, extra) {
    return tv(merge({ with_genres: '16' }, params), merge({ verify: 'age:' + (group || 'preschool') }, extra))
}

function byAge(age) {
    return { id: 'k_age' + age, title: 'Мультсеріали для ' + age + ' років', group: 'kids', ttl: 'genre', kids: true, specs: [tv({}, { ids: BY_AGE[age], verify: 'age:list' })] }
}

function kidsMovie(params) {
    return movie(merge(merge({ with_genres: '16' }, G), params), { verify: 'age:preschool' })
}

function familyMovie() {
    return movie(merge({ with_genres: '10751' }, G_PG), { verify: 'age:family' })
}

function kidsTopic(id, title, keywords) {
    return { id, title, group: 'kids', ttl: 'genre', kids: true, specs: [kidsTv({ with_keywords: keywords }), kidsMovie({ with_keywords: keywords })] }
}

function pick(id, title, group, ttl, specs, extra) {
    return merge({ id, title, group, ttl, section: 'picks', specs }, extra)
}

const trending = (media, period) => spec(media, {}, { path: 'trending/' + media + '/' + period })

// Films need more votes than series; the current year has not had time to collect them.
function bestOf(from, to, votes) {
    const range = (date, params) => merge({ [date + '.gte']: from + '-01-01', [date + '.lte']: to + '-12-31' }, params)

    return [movie(range('primary_release_date'), { sort: 'rating', votes: votes[0] }), tv(range('first_air_date'), { sort: 'rating', votes: votes[1] })]
}

const YEAR = new Date().getFullYear()
const BEST = [0, 1, 2, 3, 4, 5].map(ago => pick('best_' + (YEAR - ago), 'Найкраще ' + (YEAR - ago), 'best', 'genre', bestOf(YEAR - ago, YEAR - ago, ago ? [800, 250] : [200, 80]), { template: ['best_year', YEAR - ago] }))
    .concat(DECADES.map(year => pick('best_' + year + 's', 'Найкраще ' + year + '-х', 'best', 'genre', bestOf(year, year + 9, [1500, 400]), { template: ['best_decade', year] })))

const franchise = f => pick('f_' + f.id, f.title, 'franchise', 'genre', [movie({}, { collections: f.collections })])
const kidsFranchise = f => ({ id: 'kf_' + f.id, title: f.title, nameId: 'f_' + f.id, group: 'kids', ttl: 'genre', kids: true, specs: [movie({}, { collections: f.collections, verify: 'age:family' })] })
const topic = x => pick('t_' + x.id, x.title, 'topic', 'genre', [movie({ with_keywords: x.keywords }, { votes: x.votes }), tv({ with_keywords: x.keywords }, { votes: Math.round(x.votes / 3) })])

const PICKS = [
    pick('p_trend_day', 'У тренді сьогодні', 'trend', 'popular', [trending('movie', 'day'), trending('tv', 'day')]),
    pick('p_trend_week', 'У тренді цього тижня', 'trend', 'popular', [trending('movie', 'week'), trending('tv', 'week')]),
    pick('p_evening', 'Подивитися за вечір', 'mood', 'genre', [movie({ 'with_runtime.gte': 60, 'with_runtime.lte': 100, 'vote_average.gte': 6.8 }, { votes: 300 })]),
    pick('p_weekend', 'Мінісеріал на вихідні', 'mood', 'genre', [tv({ with_type: '2', 'vote_average.gte': 7.5 }, { votes: 100 })]),
    pick('p_mood', 'Для гарного настрою', 'mood', 'genre', [movie({ with_genres: '35', without_genres: '27,53,80', 'vote_average.gte': 7 }, { votes: 500 })]),
    pick('p_family', 'Уся родина біля екрана', 'mood', 'genre', [familyMovie()], { kids: true }),
    pick('p_best_all', 'Найкраще за весь час', 'best', 'genre', [movie({}, { sort: 'rating', votes: 5000 }), tv({}, { sort: 'rating', votes: 1000 })])
].concat(BEST, FRANCHISES.map(franchise), TOPICS.map(topic), [
    pick('p_ua_new', 'Нове українське кіно', 'ua', 'new', [movie({ with_origin_country: 'UA' }, { sort: 'new', days: 1500 })]),
    pick('p_ua_tv', 'Українські серіали', 'ua', 'genre', [tv({ with_origin_country: 'UA' })]),
    pick('p_ua_top', 'Найкраще українське кіно', 'ua', 'genre', [movie({ with_origin_country: 'UA' }, { sort: 'rating', votes: 20 })]),
    pick('p_ua_doc', 'Українське документальне', 'ua', 'genre', [movie({ with_origin_country: 'UA', with_genres: '99' }), tv({ with_origin_country: 'UA', with_genres: '99' })]),
    pick('p_ua_about', 'Україна на екрані', 'ua', 'genre', [movie({ with_keywords: '272265' }), tv({ with_keywords: '272265' })])
])

function adultMovie(params, extra) {
    return movie(merge({ with_keywords: ADULT, without_genres: '16' }, params), merge({ adult: true, verify: 'adult' }, extra))
}

export const COLLECTIONS = [
    // Main
    { id: 'popular', title: 'Популярне зараз', group: 'main', ttl: 'popular', on: true, specs: [tv(), movie()] },
    { id: 'popular_tv', title: 'Популярні серіали', group: 'main', ttl: 'popular', specs: [tv({ without_genres: '16,10764,10767' })] },
    { id: 'popular_movie', title: 'Популярні фільми', group: 'main', ttl: 'popular', specs: [movie({ without_genres: '16' })] },
    { id: 'new_tv', title: 'Нові серіали', group: 'main', ttl: 'new', on: true, specs: [tv({}, { sort: 'new', days: 540, votes: 3 })] },
    { id: 'new_movie', title: 'Нові фільми', group: 'main', ttl: 'new', on: true, specs: [movie({}, { sort: 'new', days: 540, votes: 3 })] },
    { id: 'top_tv', title: 'Найкращі серіали', group: 'main', ttl: 'genre', on: true, specs: [tv({}, RATING)] },
    { id: 'top_movie', title: 'Найкращі фільми', group: 'main', ttl: 'genre', on: true, specs: [movie({}, RATING)] },
    { id: 'cartoon_tv', title: 'Мультсеріали', group: 'main', ttl: 'popular', on: true, specs: [tv({ with_genres: '16' })] },
    { id: 'kids_tv', title: 'Дитячі мультсеріали', group: 'main', ttl: 'popular', on: true, kids: true, specs: [tv({ with_genres: '16,10762' })] },
    { id: 'cartoon_movie', title: 'Повнометражні мультфільми', group: 'main', ttl: 'popular', on: true, specs: [movie({ with_genres: '16', 'with_runtime.gte': 60 })] },
    { id: 'family', title: 'Сімейний перегляд', group: 'main', ttl: 'genre', on: true, kids: true, specs: [familyMovie()] },
    { id: 'all_tv', title: 'Усі серіали', group: 'main', ttl: 'genre', on: true, last: true, specs: [tv()] },
    { id: 'all_movie', title: 'Усі фільми', group: 'main', ttl: 'genre', on: true, last: true, specs: [movie()] },

    // Genres
    { id: 'scifi', title: 'Фантастика', group: 'genre', ttl: 'genre', on: true, specs: [tv({ with_genres: '10765' }), movie({ with_genres: '878' })] },
    { id: 'fantasy', title: 'Фентезі', group: 'genre', ttl: 'genre', specs: [movie({ with_genres: '14' })] },
    { id: 'adventure', title: 'Пригоди', group: 'genre', ttl: 'genre', specs: [movie({ with_genres: '12' }), tv({ with_genres: '10759' })] },
    { id: 'action', title: 'Бойовики', group: 'genre', ttl: 'genre', specs: [movie({ with_genres: '28' })] },
    { id: 'comedy', title: 'Комедії', group: 'genre', ttl: 'genre', on: true, specs: [movie({ with_genres: '35' }), tv({ with_genres: '35' })] },
    { id: 'drama', title: 'Драми', group: 'genre', ttl: 'genre', specs: [tv({ with_genres: '18' }), movie({ with_genres: '18' })] },
    { id: 'thriller', title: 'Трилери', group: 'genre', ttl: 'genre', specs: [movie({ with_genres: '53' })] },
    { id: 'mystery', title: 'Детективи', group: 'genre', ttl: 'genre', specs: [tv({ with_genres: '9648' }), movie({ with_genres: '9648' })] },
    { id: 'crime', title: 'Кримінал', group: 'genre', ttl: 'genre', specs: [tv({ with_genres: '80' }), movie({ with_genres: '80' })] },
    { id: 'horror', title: 'Жахи', group: 'genre', ttl: 'genre', specs: [movie({ with_genres: '27' })] },
    { id: 'romance', title: 'Романтичні фільми', group: 'genre', ttl: 'genre', specs: [movie({ with_genres: '10749' })] },
    { id: 'history', title: 'Історичні фільми', group: 'genre', ttl: 'genre', specs: [movie({ with_genres: '36' })] },
    { id: 'war', title: 'Воєнні фільми', group: 'genre', ttl: 'genre', specs: [movie({ with_genres: '10752' })] },
    { id: 'doc_movie', title: 'Документальні фільми', group: 'genre', ttl: 'genre', specs: [movie({ with_genres: '99' })] },
    { id: 'doc_tv', title: 'Документальні серіали', group: 'genre', ttl: 'genre', specs: [tv({ with_genres: '99' })] },
    { id: 'reality', title: 'Реаліті-шоу', group: 'genre', ttl: 'genre', specs: [tv({ with_genres: '10764' })] },
    { id: 'anime', title: 'Аніме', group: 'genre', ttl: 'genre', specs: [tv({ with_genres: '16', with_original_language: 'ja' }), movie({ with_genres: '16', with_original_language: 'ja' })] },
    { id: 'adult_animation', title: 'Анімація для дорослих', group: 'genre', ttl: 'genre', specs: [tv({ with_genres: '16', with_keywords: ADULT_ANIMATION }), movie({ with_genres: '16', with_keywords: ADULT_ANIMATION })] },
    { id: 'miniseries', title: 'Мінісеріали', group: 'genre', ttl: 'genre', specs: [tv({ with_type: '2' })] },

    // Themes
    { id: 'one_season', title: 'Серіали з одним сезоном', group: 'theme', ttl: 'genre', specs: [tv({ with_status: '3|4' }, { verify: 'one_season' })] },
    { id: 'ended', title: 'Завершені серіали', group: 'theme', ttl: 'genre', specs: [tv({ with_status: '3' })] },
    { id: 'movie_8', title: 'Фільми з рейтингом від 8', group: 'theme', ttl: 'genre', specs: [movie({ 'vote_average.gte': 8 }, RATING)] },
    { id: 'tv_8', title: 'Серіали з рейтингом від 8', group: 'theme', ttl: 'genre', specs: [tv({ 'vote_average.gte': 8 }, RATING)] },
    { id: 'movie_90', title: 'Фільми до 90 хвилин', group: 'theme', ttl: 'genre', specs: [movie({ 'with_runtime.gte': 40, 'with_runtime.lte': 90 })] },
    { id: 'tv_short', title: 'Серіали з короткими епізодами', group: 'theme', ttl: 'genre', specs: [tv({ 'with_runtime.gte': 1, 'with_runtime.lte': 30, without_genres: '10762' })] },
    { id: 'korean', title: 'Корейські серіали', group: 'theme', ttl: 'genre', specs: [tv({ with_original_language: 'ko' })] },
    { id: 'british', title: 'Британські серіали', group: 'theme', ttl: 'genre', specs: [tv({ with_origin_country: 'GB' })] },
    { id: 'european', title: 'Європейське кіно', group: 'theme', ttl: 'genre', specs: [movie({ with_origin_country: EUROPE })] },
    { id: 'ukrainian', title: 'Українські фільми та серіали', group: 'theme', ttl: 'genre', specs: [movie({ with_origin_country: 'UA' }), tv({ with_origin_country: 'UA' })] },
    { id: 'christmas', title: 'Різдвяні та новорічні фільми', group: 'theme', ttl: 'genre', specs: [movie({ with_keywords: CHRISTMAS })] },
    { id: 'nature', title: 'Про природу та тварин', group: 'theme', ttl: 'genre', specs: [tv({ with_genres: '99', with_keywords: NATURE }), movie({ with_genres: '99', with_keywords: NATURE })] },
    { id: 'space', title: 'Про космос', group: 'theme', ttl: 'genre', specs: [movie({ with_keywords: SPACE }), tv({ with_keywords: SPACE })] },
    { id: 'dinosaurs', title: 'Про динозаврів', group: 'theme', ttl: 'genre', specs: [movie({ with_keywords: DINOSAURS }), tv({ with_keywords: DINOSAURS })] },
    { id: 'science', title: 'Про технології та науку', group: 'theme', ttl: 'genre', specs: [tv({ with_genres: '99', with_keywords: SCIENCE }), movie({ with_genres: '99', with_keywords: SCIENCE })] },
    { id: 'superheroes', title: 'Супергерої', group: 'theme', ttl: 'genre', specs: [movie({ with_keywords: '9715' }), tv({ with_keywords: '9715' })] },
    { id: 'hidden_gems', title: 'Приховані перлини', group: 'theme', ttl: 'genre', specs: [movie({ 'vote_average.gte': 7.2, 'vote_count.lte': 600 }, { sort: 'rating', votes: 60 }), tv({ 'vote_average.gte': 7.6, 'vote_count.lte': 300 }, { sort: 'rating', votes: 30 })] },
    { id: 'classics', title: 'Класика платформи', group: 'theme', ttl: 'genre', specs: [movie({ 'vote_average.gte': 7 }, { sort: 'votes', older: 20, votes: 'min' }), tv({ 'vote_average.gte': 7 }, { sort: 'votes', older: 15, votes: 50 })] },

    // Platform specific
    { id: 'netflix_originals', title: 'Серіали мережі Netflix', group: 'brand', ttl: 'popular', brand: true, only: ['netflix', 'netflix_ua'], specs: [tv({ with_networks: '213' })] },
    { id: 'crime_docs', title: 'Кримінальні документальні серіали', group: 'brand', ttl: 'genre', specs: [tv({ with_genres: '99,80' })] },
    { id: 'standup', title: 'Стендап', group: 'brand', ttl: 'genre', specs: [movie({ with_keywords: '9716|276162' })] },
    { id: 'disney_animation', title: 'Disney Animation', group: 'brand', ttl: 'genre', brand: true, only: ['disney'], specs: [movie({ with_companies: '6125|171656' })] },
    { id: 'pixar', title: 'Pixar', group: 'brand', ttl: 'genre', brand: true, only: ['disney'], specs: [movie({ with_companies: '3' }), tv({ with_companies: '3' })] },
    { id: 'marvel', title: 'Marvel', group: 'brand', ttl: 'genre', brand: true, only: ['disney'], specs: [movie({ with_companies: '420|7505' }), tv({ with_companies: '420|7505|38679|13252' })] },
    { id: 'lucasfilm', title: 'Star Wars та Lucasfilm', group: 'brand', ttl: 'genre', brand: true, only: ['disney'], specs: [tv({ with_companies: '1|108270' }), movie({ with_companies: '1|108270' })] },
    { id: 'natgeo', title: 'National Geographic', group: 'brand', ttl: 'genre', brand: true, only: ['disney'], specs: [tv({ with_networks: '43|1043' }), movie({ with_companies: '7521|114038|189457' })] },
    { id: 'disney_junior', title: 'Disney Junior', group: 'brand', ttl: 'genre', brand: true, only: ['disney'], kids: true, specs: [tv({ with_networks: '281' })] },
    { id: 'disney_classic', title: 'Класичні мультфільми Disney', group: 'brand', ttl: 'genre', brand: true, only: ['disney'], specs: [movie({ with_companies: '2|3166|6125|171656', with_genres: '16' }, { sort: 'votes', older: 25 })] },
    { id: 'hbo_series', title: 'Серіали HBO', group: 'brand', ttl: 'popular', brand: true, only: ['hbomax'], specs: [tv({ with_networks: '49' })] },
    { id: 'dc', title: 'DC', group: 'brand', ttl: 'genre', brand: true, only: ['hbomax'], specs: [movie({ with_companies: '9993|128064|184898' }), tv({ with_companies: '9993|128064|184898' })] },
    { id: 'warner', title: 'Warner Bros.', group: 'brand', ttl: 'genre', brand: true, only: ['hbomax'], specs: [movie({ with_companies: '174' }), tv({ with_companies: '1957' })] },
    { id: 'cartoon_network', title: 'Cartoon Network', group: 'brand', ttl: 'genre', brand: true, only: ['hbomax'], specs: [tv({ with_networks: '56' })] },
    { id: 'adult_swim', title: 'Adult Swim', group: 'brand', ttl: 'genre', brand: true, only: ['hbomax'], specs: [tv({ with_networks: '80' })] },
    { id: 'crime_drama', title: 'Кримінальні драми', group: 'brand', ttl: 'genre', specs: [tv({ with_genres: '80,18' })] },
    { id: 'apple_series', title: 'Серіали Apple TV+', group: 'brand', ttl: 'popular', brand: true, only: ['apple'], specs: [tv({ with_networks: '2552' })] },
    { id: 'apple_movies', title: 'Фільми Apple Studios', group: 'brand', ttl: 'genre', brand: true, only: ['apple'], specs: [movie({ with_companies: '194232' })] },
    { id: 'amazon_originals', title: 'Серіали Prime Video', group: 'brand', ttl: 'popular', brand: true, only: ['prime'], specs: [tv({ with_networks: '1024' })] },
    { id: 'nickelodeon', title: 'Nickelodeon', group: 'brand', ttl: 'genre', brand: true, only: ['paramount'], specs: [tv({ with_networks: '13' })] },
    { id: 'nick_jr', title: 'Nick Jr.', group: 'brand', ttl: 'genre', brand: true, only: ['paramount', 'nickelodeon'], kids: true, specs: [tv({ with_networks: '35' })] },
    { id: 'star_trek', title: 'Star Trek', group: 'brand', ttl: 'genre', brand: true, only: ['paramount'], specs: [tv({ with_keywords: '327763' }), movie({ with_keywords: '327763' })] },
    { id: 'showtime', title: 'Showtime', group: 'brand', ttl: 'genre', brand: true, only: ['paramount'], specs: [tv({ with_networks: '67' })] },

    // Kids. Every title is checked by its own age ratings; discover/tv has no certification filter at all.
    { id: 'k_series', title: 'Дитячі мультсеріали', group: 'kids', ttl: 'popular', kids: true, specs: [kidsTv({ with_genres: '16,10762' }, 'user')] },
    byAge(3), byAge(4), byAge(5), byAge(6),
    { id: 'k_new', title: 'Нові мультсеріали', group: 'kids', ttl: 'new', kids: true, specs: [kidsTv({ with_genres: '16,10762' }, 'user', { sort: 'new', days: 1100 })] },
    { id: 'k_top', title: 'Найкращі мультсеріали', group: 'kids', ttl: 'genre', kids: true, specs: [kidsTv({ with_genres: '16,10762' }, 'user', { sort: 'rating', votes: 30 })] },
    { id: 'k_classic', title: 'Класика мультсеріалів', group: 'kids', ttl: 'genre', kids: true, specs: [kidsTv({ with_genres: '16,10762' }, 'user', { sort: 'votes', older: 15 })] },
    { id: 'k_disney_junior', title: 'Мультсеріали Disney Junior', group: 'kids', ttl: 'genre', kids: true, brand: true, specs: [kidsTv({ with_networks: '281|2991' }, 'user')] },
    { id: 'k_nick_jr', title: 'Мультсеріали Nick Jr.', group: 'kids', ttl: 'genre', kids: true, brand: true, specs: [kidsTv({ with_networks: '35' }, 'user')] },
    { id: 'k_pbs', title: 'Мультсеріали PBS Kids', group: 'kids', ttl: 'genre', kids: true, brand: true, specs: [kidsTv({ with_networks: '122' }, 'user')] },
    { id: 'k_cbeebies', title: 'Мультсеріали CBeebies', group: 'kids', ttl: 'genre', kids: true, brand: true, specs: [kidsTv({ with_networks: '166' }, 'user')] },
    { id: 'k_movies', title: 'Повнометражні мультфільми', group: 'kids', ttl: 'popular', kids: true, specs: [kidsMovie({ 'with_runtime.gte': 60 })] },
    { id: 'k_toddler', title: 'Для найменших', group: 'kids', ttl: 'genre', kids: true, specs: [kidsTv({ with_genres: '16,10762', 'with_runtime.gte': 1, 'with_runtime.lte': 15 }, 'toddler')] },
    { id: 'k_preschool', title: 'Для дошкільнят', group: 'kids', ttl: 'genre', kids: true, specs: [kidsTv({ with_genres: '16,10762' }, 'preschool')] },
    { id: 'k_education', title: 'Розвивальні мультсеріали', group: 'kids', ttl: 'genre', kids: true, specs: [kidsTv({ with_keywords: EDUCATION })] },
    { id: 'k_animals', title: 'Про тварин', group: 'kids', ttl: 'genre', kids: true, specs: [kidsTv({ with_keywords: ANIMALS }), kidsMovie({ with_keywords: ANIMALS })] },
    { id: 'k_cars', title: 'Про машинки', group: 'kids', ttl: 'genre', kids: true, specs: [kidsTv({ with_keywords: CARS }), kidsMovie({ with_keywords: CARS })] },
    { id: 'k_trains', title: 'Про потяги', group: 'kids', ttl: 'genre', kids: true, specs: [kidsTv({ with_keywords: TRAINS }), kidsMovie({ with_keywords: TRAINS })] },
    { id: 'k_dinosaurs', title: 'Про динозаврів', group: 'kids', ttl: 'genre', kids: true, specs: [kidsTv({ with_keywords: DINOSAURS }), kidsMovie({ with_keywords: DINOSAURS })] },
    { id: 'k_music', title: 'Музичні мультфільми', group: 'kids', ttl: 'genre', kids: true, specs: [kidsTv({ with_keywords: MUSIC }), kidsMovie({ with_keywords: MUSIC })] },
    { id: 'k_short', title: 'Короткі мультики до 15 хвилин', group: 'kids', ttl: 'genre', kids: true, specs: [kidsTv({ 'with_runtime.gte': 1, 'with_runtime.lte': 15 }, 'user')] },
    { id: 'k_family', title: 'Для всієї родини', group: 'kids', ttl: 'genre', kids: true, specs: [familyMovie()] },

    kidsTopic('k_tales', 'Казки', '3205'),
    kidsTopic('k_dragons', 'Про драконів', '12554'),
    kidsTopic('k_pirates', 'Про піратів', '12988'),
    kidsTopic('k_robots', 'Про роботів', '14544'),
    kidsTopic('k_friends', 'Про дружбу', '6054'),

    // 18+
    { id: 'x_popular', title: 'Популярне 18+', group: 'adult', ttl: 'popular', adult: true, specs: [adultMovie()] },
    { id: 'x_new', title: 'Нове 18+', group: 'adult', ttl: 'new', adult: true, specs: [adultMovie({}, { sort: 'new', days: 1100 })] },
    { id: 'x_top', title: 'Найкраще за оцінками 18+', group: 'adult', ttl: 'genre', adult: true, specs: [adultMovie({}, { sort: 'rating', votes: 10 })] },
    { id: 'x_parody', title: 'Пародії 18+', group: 'adult', ttl: 'genre', adult: true, specs: [adultMovie({ with_keywords: '155139' })] },
    { id: 'x_classic', title: 'Класика 18+', group: 'adult', ttl: 'genre', adult: true, specs: [adultMovie({}, { sort: 'votes', older: 25 })] },
    { id: 'x_all', title: 'Усе 18+', group: 'adult', ttl: 'genre', adult: true, specs: [adultMovie({}, { sort: 'votes' })] }
].concat(FRANCHISES.filter(f => f.kids).map(kidsFranchise), PICKS)

export const GROUPS = { main: 'Основні', genre: 'Жанри', theme: 'Тематичні', brand: 'Добірки платформи', kids: 'Дітям', adult: '18+', trend: 'У тренді', mood: 'За настроєм', best: 'Найкраще за роками', franchise: 'Франшизи', topic: 'Теми', ua: 'Українське' }

// Blocks of the "Добірки" page, in the order of its rows.
export const PICK_GROUPS = ['trend', 'mood', 'best', 'franchise', 'topic', 'ua']

const index = {}

COLLECTIONS.forEach(c => { index[c.id] = c })

export function collectionById(id) {
    return index[id]
}
