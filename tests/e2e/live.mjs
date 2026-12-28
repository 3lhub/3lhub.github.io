// Opens platform pages in Lampa with the real network, as a user would. Manual check, not part of CI.
import { mkdir } from 'node:fs/promises'
import { launch, open, OUTPUT, serve } from './lampa.mjs'

await mkdir(OUTPUT, { recursive: true })

const server = await serve()
const { browser, page, errors } = await launch(server.url, { plugin: process.env.PLUGIN_URL, storage: JSON.parse(process.env.LAMPA_STORAGE || '{}') })

await open(page, server.url)
console.log('plugin', await page.evaluate(() => window.streamhub_plugin))

let requests = 0

page.on('request', r => { if (/\/3\/(discover|tv|movie|watch)/.test(r.url())) requests++ })

for (const id of (process.argv[2] || 'netflix,disney,hbomax,apple,prime,paramount,kids').split(',')) {
    await page.evaluate(p => Lampa.Activity.push({ url: '', title: p, component: 'streamhub_platform', sh_platform: p, page: 1 }), id)
    const started = Date.now()

    requests = 0
    await page.waitForSelector('.activity--active .items-line, .activity--active .empty', { timeout: 40000 }).catch(() => {})
    console.log(id, 'first rows in', Date.now() - started, 'ms,', requests, 'requests')
    await page.waitForTimeout(2500)
    await page.screenshot({ path: OUTPUT + '/live-' + id + '.png' })
    // Everything down to the last enabled row.
    for (let i = 0; process.env.ALL_ROWS && i < 70; i++) {
        const count = () => page.evaluate(() => (Lampa.Activity.active().activity.component.items || []).length)
        const before = await count()

        await page.evaluate(() => { const s = Lampa.Activity.active().activity.component; if (s.items) { s.emit('loadNext'); s.emit('pushLoaded') } })

        for (let n = 0; n < 15 && await count() === before; n++) await page.waitForTimeout(1000)

        await page.waitForTimeout(500)

        if (await count() === before) break
    }

    console.log(id, await page.evaluate(() => {
        const screen = Lampa.Activity.active().activity.component

        return screen.items && screen.items.length
            ? screen.items.map(i => i.data.title + ' [' + i.data.results.length + (i.data.total_pages > 1 ? '+' : '') + ']: ' + i.data.results.slice(0, 6).map(c => c.title || c.name).join(', '))
            : document.querySelector('.activity--active .empty__title, .activity--active .empty').textContent.trim().slice(0, 120)
    }))
}

console.log('errors', errors)
await browser.close()
server.close()
