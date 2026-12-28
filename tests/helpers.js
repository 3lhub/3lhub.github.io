// A minimal Lampa: storage, network and the few calls the services make.
export function createLampa(handler) {
    const data = {}
    const requests = []

    const lampa = {
        requests,
        data,
        fields: { tmdb_lang: 'uk', tmdb_only_released: false },
        Storage: {
            get(name, empty) {
                const value = name in data ? data[name] : empty

                if (value === 'true') return true
                if (value === 'false') return false
                if (typeof value === 'string' && /^[[{]/.test(value)) return JSON.parse(value)
                if (typeof value === 'string' && /^\d+$/.test(value)) return parseInt(value, 10)

                return value
            },
            set(name, value) { data[name] = value },
            field: name => lampa.fields[name]
        },
        TMDB: { api: url => 'https://api.themoviedb.org/3/' + url, key: () => 'TESTKEY' },
        Account: { Permit: {} },
        Favorite: { check: () => ({}) },
        Timeline: { watched: () => 0 },
        Reguest: class {
            timeout() {}
            silent(url, ok, fail) {
                requests.push(url)
                setTimeout(() => {
                    const answer = handler(new URL(url), requests.length)

                    if ('status' in answer) fail({ status: answer.status, getResponseHeader: () => answer.retry || null })
                    else ok(answer)
                }, 0)
            }
        }
    }

    globalThis.Lampa = lampa

    return lampa
}

export const provider = (id, name, regions) => ({ provider_id: id, provider_name: name, display_priorities: Object.fromEntries(regions.map(r => [r, 1])) })

export const movie = (id, extra) => ({ id, title: 'Фільм ' + id, original_title: 'Movie ' + id, poster_path: '/p.jpg', overview: 'x', ...extra })
export const show = (id, extra) => ({ id, name: 'Серіал ' + id, original_name: 'Show ' + id, poster_path: '/p.jpg', overview: 'x', ...extra })

export const settle = (ms = 30) => new Promise(resolve => setTimeout(resolve, ms))
