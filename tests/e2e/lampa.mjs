// Starts the real Lampa build in Chrome with the plugin installed the way Lampa stores it.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const ROOT = fileURLToPath(new URL('../..', import.meta.url))
export const LAMPA = resolve(process.env.LAMPA_DIR || join(ROOT, 'tests/e2e/.lampa'))
export const OUTPUT = join(ROOT, 'tests/e2e/output')
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff' }

export async function serve() {
    if (!existsSync(join(LAMPA, 'app.min.js'))) throw new Error('No Lampa build in ' + LAMPA + '. Run: git clone --depth 1 https://github.com/yumata/lampa tests/e2e/.lampa')

    const server = createServer(async (request, response) => {
        const path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname))
        const file = path.startsWith('/dist/') ? join(ROOT, path) : join(LAMPA, path === '/' ? 'index.html' : path)

        try {
            const body = await readFile(file)

            response.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'access-control-allow-origin': '*' })
            response.end(body)
        }
        catch {
            response.writeHead(404).end()
        }
    })

    await new Promise(done => server.listen(0, '127.0.0.1', done))

    return { url: 'http://127.0.0.1:' + server.address().port, close: () => server.close() }
}

export async function launch(url, options = {}) {
    const browser = await chromium.launch({ channel: 'chrome', headless: true })
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, locale: 'uk-UA' })
    const plugin = options.plugin || url + '/dist/streamhub.js'

    await context.addInitScript(([address, extra]) => {
        if (localStorage.getItem('language')) return

        const values = { language: 'uk', tmdb_lang: 'uk', source: 'tmdb', helper: 'false', screensaver: 'false', keyboard_type: 'integrate', plugins: JSON.stringify([{ url: address, status: 1, name: 'StreamHub' }]), ...extra }

        for (const name in values) localStorage.setItem(name, values[name])
    }, [plugin, options.storage || {}])

    const page = await context.newPage()
    const errors = []

    page.on('pageerror', e => errors.push(e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n')))
    page.on('console', m => { if (/error/.test(m.text()) && /streamhub/i.test(m.text())) errors.push(m.text()) })

    if (options.route) await options.route(context)

    return { browser, context, page, errors }
}

export async function open(page, url) {
    await page.goto(url)
    await page.waitForFunction(() => window.appready && document.querySelector('.activity--active'), null, { timeout: 60000 })
    await page.waitForTimeout(2500)
}
