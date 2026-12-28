// Remote-control scenarios in the real Lampa build with a mocked TMDB. Screenshots go to tests/e2e/output.
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { launch, open, OUTPUT, serve } from './lampa.mjs'
import { mockRoutes } from './mock.mjs'

await mkdir(OUTPUT, { recursive: true })

const server = await serve()
const state = { requests: [], down: false }
const { browser, page, errors } = await launch(server.url, { route: mockRoutes(state), storage: { streamhub_region: 'UA' } })
let failures = 0

async function step(name, run) {
    try {
        await run()
        console.log('ok   ' + name)
    }
    catch (e) {
        failures++
        console.log('FAIL ' + name + '\n     ' + String(e.message).split('\n').slice(0, 6).join('\n     '))
        await page.screenshot({ path: OUTPUT + '/fail-' + failures + '.png' })
    }
}

const wait = ms => page.waitForTimeout(ms)
const key = async (name, times = 1, pause = 350) => { for (let i = 0; i < times; i++) { await page.keyboard.press(name); await wait(pause) } }
const back = () => key('Escape', 1, 1200)
const shot = name => page.screenshot({ path: OUTPUT + '/' + name + '.png' })
const focused = () => page.evaluate(() => { const all = [...document.querySelectorAll('.focus')].filter(e => e.offsetParent); if (!all.length) return ''; const last = all[all.length - 1]; return (last.querySelector('.menu__text') || last).textContent.replace(/\s+/g, ' ').trim() })
const active = () => page.evaluate(() => { const a = Lampa.Activity.active(); return { component: a.component, title: a.title, platform: a.sh_platform, collection: a.sh_collection, method: a.method, page: a.page, pos: a.sh_pos, filters: a.sh_filters } })
const menu = () => page.evaluate(() => [...document.querySelectorAll('.menu .menu__list')][0] && [...document.querySelectorAll('.menu .menu__list')[0].querySelectorAll('.menu__item')].filter(e => !e.classList.contains('hidden')).map(e => e.querySelector('.menu__text').textContent.trim()))
const rows = () => page.evaluate(() => [...document.querySelectorAll('.activity--active .items-line__title')].map(e => e.textContent.trim()))
const cards = () => page.evaluate(() => [...document.querySelectorAll('.activity--active .card__title')].map(e => e.textContent.trim()))
const store = (name, value) => page.evaluate(([n, v]) => Lampa.Storage.set(n, v), [name, value])

async function fromMenu(name) {
    await page.evaluate(() => Lampa.Controller.toggle('menu'))
    await wait(400)

    for (let i = 0; i < 40 && await focused() !== name; i++) await key(i < 20 ? 'ArrowDown' : 'ArrowUp', 1, 120)

    assert.equal(await focused(), name)
    await key('Enter', 1, 2500)
}

async function pick(name) {
    for (let i = 0; i < 60 && !(await focused()).startsWith(name); i++) await key('ArrowDown', 1, 100)

    assert.ok((await focused()).startsWith(name), 'no item ' + name)
    await key('Enter', 1, 700)
}

const PLATFORMS = ['Netflix', 'Disney+', 'HBO Max', 'Apple TV+', 'Prime Video', 'Paramount+', 'Добірки', 'Дітям']

await step('1, 3. Plugin from the saved list adds platforms after "Серіали"', async () => {
    await open(page, server.url)
    await wait(1000)

    const items = await menu()

    assert.deepEqual(items.slice(items.indexOf('Серіали') + 1, items.indexOf('Серіали') + 9), PLATFORMS)
})

await step('4, 5. Netflix opens with rows, moves between them with the remote', async () => {
    await fromMenu('Netflix')
    assert.equal((await active()).platform, 'netflix')
    assert.equal((await rows())[0], 'Популярне зараз')
    assert.ok((await rows()).length <= 5, 'only the first rows are loaded')
    await shot('netflix')

    const first = await focused()

    await key('ArrowRight', 2)
    assert.notEqual(await focused(), first)
    await key('ArrowDown', 3, 700)
    await wait(1500)
    assert.ok((await rows()).length > 5, 'following rows are loaded while scrolling')
})

await step('Empty rows are not shown', async () => {
    await key('ArrowDown', 5, 700)
    assert.ok(!(await rows()).includes('Корейські серіали'))
})

await step('6, 7. "Показати всі" of "Мультсеріали" opens the grid', async () => {
    const order = await rows()
    const at = order.indexOf('Мультсеріали')

    assert.ok(at > 0, order.join())

    const now = (await active()).pos.row

    for (let i = 0; i < 20 && (await active()).pos.row !== 'cartoon_tv'; i++) await key(i < 10 ? 'ArrowDown' : 'ArrowUp', 1, 600)

    assert.equal((await active()).pos.row, 'cartoon_tv', 'started from ' + now)
    await key('ArrowLeft', 1, 500)
    assert.equal(await focused(), 'Показати всі')
    await shot('show-all')
    await key('Enter')
    await wait(2000)
    assert.equal((await active()).component, 'streamhub_catalog')
    assert.equal((await active()).collection, 'cartoon_tv')
    assert.ok((await cards()).every(c => /^Netflix UA серіал/.test(c)))
    await shot('catalog')
})

await step('8. Next pages are loaded, filters of the request are the same', async () => {
    state.requests.length = 0
    await key('ArrowDown', 6, 500)
    await wait(1000)

    const pages = state.requests.filter(u => u.pathname.endsWith('/discover/tv'))

    assert.ok(pages.some(u => u.searchParams.get('page') === '2'))
    pages.forEach(u => {
        assert.equal(u.searchParams.get('with_watch_providers'), '8')
        assert.equal(u.searchParams.get('watch_region'), 'UA')
        assert.equal(u.searchParams.get('with_genres'), '16')
    })
    assert.equal(new Set(await cards()).size, (await cards()).length)
})

let before

await step('9. The card opens as a series with seasons and episodes', async () => {
    before = { title: await focused(), pos: (await active()).pos }
    await key('Enter', 1, 3000)
    assert.equal((await active()).component, 'full')
    assert.equal((await active()).method, 'tv')
    assert.ok(await page.evaluate(() => /Епізод/.test(document.querySelector('.activity--active').textContent)))
    await shot('card')
})

await step('10. Back returns to the same card, then to the same row', async () => {
    await back()
    assert.equal((await active()).component, 'streamhub_catalog')
    assert.equal(await focused(), before.title)
    await back()
    assert.equal((await active()).component, 'streamhub_platform')
    assert.ok((await active()).pos.row)
})

await step('10. The position survives when Lampa has destroyed the screen', async () => {
    const position = (await active()).pos
    const title = await page.evaluate(() => { const m = Lampa.Activity.active().activity.component; return m.items[m.active].last.textContent.replace(/\s+/g, ' ').trim() })

    // pages_save_total is 5: six more screens push this one out.
    for (let i = 0; i < 6; i++) {
        await page.evaluate(n => Lampa.Activity.push({ url: '', title: 'x', component: 'streamhub_catalog', sh_platform: 'netflix', sh_collection: ['all_tv', 'all_movie', 'comedy', 'drama', 'crime', 'horror'][n], page: 1 }), i)
        await wait(900)
    }

    for (let i = 0; i < 6; i++) await back()

    await wait(2500)
    assert.equal((await active()).component, 'streamhub_platform')
    assert.deepEqual((await active()).pos, position)
    assert.equal((await focused()).replace(/^TV/, ''), title.replace(/^TV/, ''))
})

await step('Movies open as movies', async () => {
    await page.evaluate(() => Lampa.Activity.push({ url: '', title: 'x', component: 'streamhub_catalog', sh_platform: 'netflix', sh_collection: 'all_movie', page: 1 }))
    await wait(1500)
    await key('Enter', 1, 2500)
    assert.equal((await active()).method, 'movie')
    await back()
    await back()
})

await step('11, 13. Disney+ is not available in Ukraine: explained, nothing is switched silently', async () => {
    await fromMenu('Disney+')
    assert.match(await page.evaluate(() => document.querySelector('.activity--active').textContent), /немає каталогу в регіоні «Україна»/)
    await shot('no-region')
    await key('Enter', 1, 2500)
    assert.ok((await rows()).length > 0)
})

await step('12. Disney+ has no Netflix titles', async () => {
    const titles = await cards()

    assert.ok(titles.length > 5)
    assert.ok(titles.every(c => /^Disney US/.test(c)), titles.slice(0, 3).join())
})

await step('13. Region is changed from the toolbar', async () => {
    for (let i = 0; i < 10 && !(await focused()).startsWith('Регіон'); i++) await key('ArrowUp', 1, 500)

    assert.match(await focused(), /^Регіон/)
    await key('Enter', 1, 700)
    await pick('Польща')
    await wait(2000)
    assert.ok((await cards()).every(c => /^Disney PL/.test(c)))
})

await step('Sorting and filters keep the platform', async () => {
    await page.evaluate(() => Lampa.Activity.push({ url: '', title: 'Усі серіали', component: 'streamhub_catalog', sh_platform: 'netflix', sh_collection: 'all_tv', page: 1 }))
    await wait(1500)
    await key('ArrowUp', 1, 500)
    assert.match(await focused(), /^Сортування/)
    await key('Enter', 1, 700)
    await pick('За рейтингом')
    await wait(1800)
    await key('ArrowUp', 1, 500)
    await key('ArrowRight', 1, 400)
    await key('Enter', 1, 700)
    await pick('Мова оригіналу')
    await pick('Англійська')
    await shot('filters')
    state.requests.length = 0
    await pick('Застосувати')
    await wait(1800)

    const q = state.requests.filter(u => u.pathname.endsWith('/discover/tv')).pop().searchParams

    assert.equal(q.get('sort_by'), 'vote_average.desc')
    assert.equal(q.get('with_original_language'), 'en')
    assert.equal(q.get('with_watch_providers'), '8')
    await back()
})

await step('"Добірки": trends, a block chosen on the toolbar, a franchise in the order of release', async () => {
    await fromMenu('Добірки')
    assert.deepEqual((await rows()).slice(0, 2), ['У тренді сьогодні', 'У тренді цього тижня'])
    await shot('picks')

    for (let i = 0; i < 6 && !(await focused()).startsWith('Розділ'); i++) await key('ArrowUp', 1, 400)

    await key('Enter', 1, 700)
    await pick('Франшизи')
    await wait(2000)
    assert.equal((await rows())[0], 'Гаррі Поттер і Фантастичні звірі')
    assert.deepEqual((await cards()).slice(0, 6), ['Частина 1', 'Частина 1', 'Частина 2', 'Частина 2', 'Частина 3', 'Частина 3'])
    await shot('franchises')

    const title = (await focused()).replace(/^[\d.]+ /, '')

    await key('Enter', 1, 2500)
    assert.equal((await active()).method, 'movie')
    await back()
    assert.equal((await focused()).replace(/^[\d.]+ /, ''), title)

    for (let i = 0; i < 6 && !(await focused()).startsWith('Розділ'); i++) await key('ArrowUp', 1, 400)

    await key('Enter', 1, 700)
    // The list opens at the current block, the wanted one is right above it.
    await key('ArrowUp', 1, 300)
    assert.equal(await focused(), 'Найкраще за роками')
    await key('Enter')
    await wait(2000)
    assert.ok((await rows()).includes('Найкраще ' + new Date().getFullYear()), (await rows()).join())
    await back()
})

await step('"Дітям" merges platforms and drops adult ratings', async () => {
    await fromMenu('Дітям')
    await wait(1500)
    assert.equal((await rows())[0], 'Дитячі мультсеріали')

    const ids = await page.evaluate(() => Lampa.Activity.active().activity.component.items[0].data.results.map(r => r.id))

    assert.ok(ids.length && ids.every(id => id % 4))
    await shot('kids')
})

await step('"Дітям" has series for every age from 3 to 6, "Показати всі" keeps the list', async () => {
    for (const age of [3, 4, 5, 6]) assert.ok((await rows()).concat(await page.evaluate(() => { const s = Lampa.Activity.active().activity.component; s.emit('loadNext'); return new Promise(r => setTimeout(() => { s.emit('pushLoaded'); s.emit('pushLoaded'); s.emit('pushLoaded'); r(s.items.map(i => i.data.title)) }, 1500)) })).includes('Мультсеріали для ' + age + ' років'), 'age ' + age)

    await page.evaluate(() => Lampa.Activity.push({ url: '', title: 'x', component: 'streamhub_catalog', sh_platform: 'kids', sh_only: '', sh_collection: 'k_age3', page: 1 }))
    await wait(2500)
    assert.ok((await cards()).length >= 12)
    await back()
})

await step('The widest catalogue asks every country and never drops the country', async () => {
    await store('streamhub_region', 'ALL')
    state.requests.length = 0
    await page.evaluate(() => Lampa.Activity.push({ url: '', title: 'HBO', component: 'streamhub_platform', sh_platform: 'hbomax', page: 1 }))
    await wait(3000)
    assert.match(await page.evaluate(() => document.querySelector('.activity--active .streamhub-toolbar').textContent), /Максимум країн/)

    const asked = state.requests.filter(u => u.pathname.includes('/discover/'))

    assert.deepEqual([...new Set(asked.map(u => u.searchParams.get('watch_region') || 'network'))].sort(), ['DE', 'PL', 'UA', 'US', 'network'])
    assert.ok(asked.every(u => !u.searchParams.get('with_watch_providers') || u.searchParams.get('watch_region')))
    await shot('wide')
    await back()
    await store('streamhub_region', 'UA')
})

async function settingsOpen() {
    await page.evaluate(() => { Lampa.Controller.toggle('settings') })
    await wait(500)
    await page.evaluate(() => Lampa.Settings.create('streamhub'))
    await wait(600)
}

await step('14. Settings: a platform is turned off with the remote', async () => {
    await settingsOpen()
    await shot('settings')
    await pick('Платформи та порядок')
    await pick('Prime Video')
    await shot('platform-settings')
    await key('Enter', 1, 900)
    assert.ok(!(await menu()).includes('Prime Video'))
    await key('Escape', 1, 600)
})

await step('15. Settings: order of rows is changed', async () => {
    await settingsOpen()
    await pick('Добірки платформ')
    await pick('Netflix')
    await pick('Нові серіали')
    await pick('Перемістити вище')
    await key('Escape', 3, 600)
    await fromMenu('Netflix')
    assert.deepEqual((await rows()).slice(0, 2), ['Нові серіали', 'Популярне зараз'])
})

await step('Custom collection is created with the remote', async () => {
    await settingsOpen()
    await pick('Власні добірки')
    await pick('Створити добірку')
    await pick('Жанри')
    await shot('custom')
    await key('Enter', 1, 300)
    await key('Escape', 1, 600)
    await pick('Назва')
    await wait(1200)
    await page.keyboard.type('Мультики для доньки')
    await wait(300)
    await page.keyboard.press('Enter')
    await wait(900)
    await pick('Показувати в боковому меню')
    await pick('Зберегти')
    await wait(500)
    assert.ok((await menu()).includes('Мультики для доньки'), (await menu()).join())
    await key('Escape', 3, 500)
})

await step('Russian titles are hidden by default, the switch brings them back', async () => {
    const numbers = async () => {
        await page.evaluate(() => Lampa.Activity.push({ url: '', title: 'x', component: 'streamhub_catalog', sh_platform: 'netflix', sh_collection: 'all_tv', page: 1 }))
        await wait(1800)

        const list = (await cards()).slice(0, 4).map(c => Number(c.split(' ').pop()))

        await back()

        return list
    }

    assert.deepEqual(await numbers(), [1, 3, 4, 5])
    await settingsOpen()
    await pick('Приховувати російський контент')
    await key('Escape', 2, 500)
    assert.equal(await page.evaluate(() => Lampa.Storage.get('streamhub_hide_russian', 'true')), false)
    assert.deepEqual(await numbers(), [1, 2, 3, 4])
})

const pinKeys = { 1: 'ArrowUp', 2: 'ArrowRight', 3: 'ArrowDown', 4: 'ArrowLeft' }

// Lampa turns the mouse off after a key press, so the PIN is entered the way a remote does it.
async function typePin(code) {
    const pad = await page.$('.pincode-keyboard')

    for (const digit of code) {
        if (!pad) {
            await key(pinKeys[digit], 1, 250)
            continue
        }

        for (let i = 0; i < 14 && await focused() !== digit; i++) {
            const from = Number(await focused())
            const row = n => Math.ceil(n / 3)

            await key(row(digit) > row(from) ? 'ArrowDown' : row(digit) < row(from) ? 'ArrowUp' : digit > from ? 'ArrowRight' : 'ArrowLeft', 1, 120)
        }

        await key('Enter', 1, 250)
    }

    await wait(900)
}

await step('18+: off by default, asks for the age and a new PIN', async () => {
    assert.ok(!(await menu()).includes('18+'))
    await settingsOpen()
    await pick('Показувати розділ «18+»')
    assert.ok(await page.evaluate(() => /Вам виповнилося 18/.test(document.body.textContent)))
    await key('Enter', 1, 900)
    assert.equal(await page.evaluate(() => Lampa.Storage.get('streamhub_adult_menu', 'false')), false, '"Ні" keeps it off')
    await pick('Показувати розділ «18+»')
    await pick('Мені 18 років або більше')
    await wait(500)
    await typePin('1234')
    await typePin('1234')
    assert.ok((await menu()).includes('18+'), (await menu()).join())
    await key('Escape', 2, 500)
})

await step('18+: after a restart nothing opens without the PIN', async () => {
    await page.reload()
    await open(page, server.url)
    state.requests.length = 0
    await page.evaluate(() => Lampa.Activity.push({ url: '', title: '18+', component: 'streamhub_platform', sh_platform: 'adult', page: 1 }))
    await wait(1500)
    assert.match(await page.evaluate(() => document.querySelector('.activity--active').textContent), /захищено PIN-кодом/)
    await page.evaluate(() => Lampa.Activity.push({ url: '', title: '18+', component: 'streamhub_catalog', sh_platform: 'adult', sh_collection: 'x_all', page: 1 }))
    await wait(1500)
    assert.equal((await cards()).length, 0)
    assert.ok(!state.requests.some(u => u.searchParams.get('include_adult') === 'true'), 'nothing is even requested')
    await back()
    await back()
    await fromMenu('18+')
    await typePin('1111')
    assert.notEqual((await active()).platform, 'adult')
    await fromMenu('18+')
    await typePin('1234')
    await wait(2000)
    assert.equal((await active()).platform, 'adult')
    assert.ok((await rows()).length > 0)
    await back()
})

await step('18+: switched off, it leaves the menu', async () => {
    await settingsOpen()
    await pick('Показувати розділ «18+»')
    assert.ok(!(await menu()).includes('18+'))
    await key('Escape', 2, 500)
})

await step('Compact menu', async () => {
    await store('streamhub_compact_menu', 'true')
    await page.reload()
    await open(page, server.url)

    const items = await menu()

    assert.ok(items.includes('Стрімінги') && !items.includes('Netflix'))
    await store('streamhub_compact_menu', 'false')
})

await step('2, 16. Everything is kept after a restart', async () => {
    await page.reload()
    await open(page, server.url)

    const items = await menu()

    assert.ok(items.includes('Мультики для доньки') && !items.includes('Prime Video') && items.includes('Netflix'))
    await fromMenu('Netflix')
    assert.equal((await rows())[0], 'Нові серіали')
})

await step('Changing the language of Lampa keeps the platforms after "Series", and the way back restores the order', async () => {
    const before = await menu()

    const words = { en: ['Kids', 'Popular now', 'Show all', 'Region:Ukraine', 'Platforms and order', 'Hide Russian content'], ru: ['Детям', 'Популярное сейчас', 'Показать все', 'Регион:Украина', 'Платформы и порядок', 'Скрывать российский контент'], uk: ['Дітям', 'Популярне зараз', 'Показати всі', 'Регіон:Україна', 'Платформи та порядок', 'Приховувати російський контент'] }

    for (const [language, series] of [['en', 'Series'], ['ru', 'Сериалы'], ['uk', '']]) {
        await store('language', language)
        await page.reload()
        await open(page, server.url)
        await wait(1000)

        const items = await menu()

        const [kids, popular, all, region, platforms, russian] = words[language]

        assert.ok(items.includes(kids), items.join())
        assert.equal(items.filter(i => ['Kids', 'Детям', 'Дітям'].includes(i)).length, 1)
        state.requests.length = 0
        await fromMenu('Netflix')
        assert.ok((await rows()).includes(popular), (await rows()).join())

        const text = await page.evaluate(() => document.querySelector('.activity--active').textContent.replace(/\s+/g, ' '))

        assert.ok(text.includes(all) && text.includes(region), text.slice(0, 200))
        await settingsOpen()

        const settings = await page.evaluate(() => document.querySelector('.settings').textContent)

        assert.ok(settings.includes(platforms) && settings.includes(russian))
        await shot('language-' + language)
        await key('Escape', 2, 500)
        await back()

        if (series) assert.equal(items[items.indexOf(series) + 1], 'Netflix', items.join())
        else assert.deepEqual(items, before)
    }
})

await step('20. A second load of the file does not duplicate the menu', async () => {
    await page.evaluate(url => new Promise(done => { const s = document.createElement('script'); s.src = url; s.onload = done; document.body.appendChild(s) }), server.url + '/dist/streamhub.js?again=1')
    await wait(500)

    const items = await menu()

    assert.equal(new Set(items).size, items.length)
})

await step('17. TMDB is down: cached rows are shown, new ones explain the error', async () => {
    state.down = true
    await fromMenu('Netflix')
    assert.ok((await rows()).length > 0)
    await fromMenu('Apple TV+')
    await wait(9000)
    assert.match(await page.evaluate(() => document.querySelector('.activity--active').textContent), /Не вдалося отримати дані TMDB/)
    await shot('error')
    state.down = false
})

await step('Clearing the cache keeps settings', async () => {
    await settingsOpen()
    await pick('Очистити кеш StreamHub')
    await wait(500)
    assert.equal(await page.evaluate(() => Lampa.Storage.get('streamhub_custom', '[]').length), 1)
})

await step('Diagnostics and about open', async () => {
    await pick('Діагностика')
    await wait(1200)
    assert.match(await page.evaluate(() => document.querySelector('.modal').textContent), /StreamHub 1\./)
    await shot('diagnostics')
    await key('Escape', 1, 500)
})

await step('18. A child profile: Lampa hides the items, a page opened directly has only kids rows', async () => {
    await page.evaluate(() => {
        Lampa.Storage.set('account', { token: 'x', email: 'x@example.com', profile: { id: 1, child: true, age: 5 } })
        Lampa.Controller.toContent()
    })
    await wait(2500)
    await page.evaluate(() => Lampa.Activity.push({ url: '', title: 'Netflix', component: 'streamhub_platform', sh_platform: 'netflix', page: 1 }))
    await wait(2500)
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.streamhub-menu')).display), 'none')

    const titles = await rows()

    assert.ok(titles.includes('Дитячі мультсеріали') && !titles.includes('Популярне зараз'), titles.join())
})

await step('15 (scenario 16 of the brief). Standard Lampa pages still work, no script errors', async () => {
    await page.evaluate(() => { Lampa.Storage.set('account', '{}'); Lampa.Activity.push({ url: '', title: 'Головна', component: 'main', source: 'tmdb', page: 1 }) })
    await wait(2500)
    assert.ok((await rows()).length > 0)
    assert.deepEqual(errors.filter(e => !/TMDB error 0/.test(e)), [], 'the outage above is logged on purpose')
})

await browser.close()
server.close()
console.log(failures ? failures + ' failed' : 'all passed')
process.exit(failures ? 1 : 0)
