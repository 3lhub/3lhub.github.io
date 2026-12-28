// Deterministic TMDB: titles carry the provider or network they were asked for, so mixed catalogues are visible.
const NAMES = { 8: 'Netflix', 337: 'Disney', 1899: 'HBO', 350: 'Apple', 119: 'Prime', 531: 'Paramount' }
const everywhere = { UA: 1, US: 1, PL: 1, DE: 1 }
const PROVIDERS = [[8, 'Netflix', everywhere], [337, 'Disney Plus', { US: 1, PL: 1 }], [1899, 'HBO Max', everywhere], [350, 'Apple TV Plus', everywhere], [119, 'Amazon Prime Video', everywhere], [531, 'Paramount Plus', { US: 1 }]]
    .map(([provider_id, provider_name, display_priorities]) => ({ provider_id, provider_name, display_priorities }))

function hash(text) {
    let h = 7

    for (const c of text) h = (h * 31 + c.charCodeAt(0)) >>> 0

    return h
}

function card(media, id, label, extra) {
    const common = { id, overview: 'Опис', poster_path: '/' + id + '.jpg', backdrop_path: '/b' + id + '.jpg', vote_average: 7.4, vote_count: 500, genre_ids: [16], original_language: 'en', popularity: 1, ...extra }

    return media === 'tv'
        ? { origin_country: ['US'], ...common, name: label, original_name: label, first_air_date: '2024-02-01' }
        : { adult: false, ...common, title: label, original_title: label, release_date: '2023-02-01' }
}

export function answer(url) {
    const path = url.pathname.replace(/^.*\/3\//, '')
    const q = url.searchParams

    if (path.startsWith('watch/providers/')) return { results: PROVIDERS }

    if (path.startsWith('discover/')) {
        const media = path.split('/')[1]
        const page = Number(q.get('page') || 1)
        const owner = q.get('with_watch_providers') ? q.get('with_watch_providers').split('|').map(i => NAMES[i]).join('+') + ' ' + q.get('watch_region') : 'Мережа ' + (q.get('with_networks') || q.get('with_companies'))
        const rest = [...q].filter(([k]) => !['api_key', 'page', 'email', 'language'].includes(k)).join()
        const base = 1000 + hash(media + rest) % 900000

        // One Russian series per page, to see the setting work.
        const country = i => (media === 'tv' && i === 1 ? { origin_country: ['RU'], original_language: 'ru' } : {})

        if (q.get('include_adult') === 'true') return { page, total_pages: 1, results: Array.from({ length: 12 }, (_, i) => card('movie', 700000 + i, 'Тест 18+ ' + (i + 1), { adult: true })) }
        if (q.get('with_original_language') === 'ko') return { page, results: [], total_pages: 0 }

        return { page, total_pages: 3, results: Array.from({ length: 20 }, (_, i) => card(media, base + (page - 1) * 20 + i, owner + ' ' + (media === 'tv' ? 'серіал' : 'фільм') + ' ' + ((page - 1) * 20 + i + 1), country(i))) }
    }

    if (path.startsWith('trending/')) {
        const media = path.split('/')[1]

        return { page: 1, total_pages: 2, results: Array.from({ length: 20 }, (_, i) => card(media, 500000 + i + 20 * Number(q.get('page') || 1), 'Тренд ' + (i + 1), { media_type: media })) }
    }

    if (path.startsWith('collection/')) {
        const id = Number(path.split('/')[1])

        return { id, name: 'Колекція', parts: [3, 1, 2].map(n => ({ ...card('movie', id * 10 + n, 'Частина ' + n), release_date: '200' + n + '-01-01' })) }
    }

    const one = path.match(/^(tv|movie)\/(\d+)$/)

    if (one) return {
        ...card(one[1], Number(one[2]), (one[1] === 'tv' ? 'Серіал ' : 'Фільм ') + one[2]),
        genres: [], production_companies: [], production_countries: [], runtime: 95, status: 'Ended', tagline: '',
        ...(one[1] === 'tv' ? { number_of_seasons: 2, number_of_episodes: 12, episode_run_time: [10], seasons: [{ season_number: 1, episode_count: 6, name: 'Сезон 1', id: 1 }, { season_number: 2, episode_count: 6, name: 'Сезон 2', id: 2 }], content_ratings: { results: [{ iso_3166_1: 'US', rating: Number(one[2]) % 4 ? 'TV-Y' : 'TV-MA' }] } } : { release_dates: { results: [{ iso_3166_1: 'US', release_dates: [{ certification: 'G' }] }] } })
    }

    const season = path.match(/^tv\/(\d+)\/season\/(\d+)$/)

    if (season) return { id: 1, season_number: Number(season[2]), episodes: Array.from({ length: 6 }, (_, i) => ({ id: i + 1, episode_number: i + 1, season_number: Number(season[2]), name: 'Епізод ' + (i + 1), air_date: '2024-02-0' + (i + 1), overview: '', vote_average: 7 })) }

    return { results: [], cast: [], crew: [], total_pages: 0 }
}

export function mockRoutes(state) {
    return async context => {
        await context.route(/.*/, async route => {
            const url = new URL(route.request().url())

            if (url.hostname === '127.0.0.1') return route.continue()

            if (/\/3\//.test(url.pathname)) {
                state.requests.push(url)

                if (state.down) return route.abort()

                return route.fulfill({ json: answer(url), headers: { 'access-control-allow-origin': '*' } })
            }

            if (/\.(jpg|png|svg)$/.test(url.pathname)) {
                const hue = hash(url.pathname) % 360

                return route.fulfill({ contentType: 'image/svg+xml', headers: { 'access-control-allow-origin': '*' }, body: `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300"><defs><linearGradient id="g" x1="0" y1="0" x2=".6" y2="1"><stop stop-color="hsl(${hue},45%,42%)"/><stop offset="1" stop-color="hsl(${(hue + 50) % 360},50%,16%)"/></linearGradient></defs><rect width="200" height="300" fill="url(#g)"/><circle cx="${60 + hue % 90}" cy="${90 + hue % 70}" r="${34 + hue % 30}" fill="#fff" opacity=".13"/><path d="M0 ${200 + hue % 40}Q100 ${150 + hue % 60} 200 ${210 + hue % 30}V300H0Z" fill="#000" opacity=".28"/></svg>` })
            }

            return route.abort()
        })
    }
}
