// Assembles GitHub Pages in _site: stable file, beta built from the current sources, archive and the landing page.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import QRCode from 'qrcode'
import { PLATFORMS } from '../src/config/platforms.js'

// Moving the project to another address only takes `homepage` and `repository` in package.json.
const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
const BASE = pkg.homepage
const out = '_site'
const { version } = JSON.parse(readFileSync('releases/stable.json', 'utf8'))
const beta = process.env.BETA_FILE || 'dist/streamhub.js'

rmSync(out, { recursive: true, force: true })
mkdirSync(out + '/beta', { recursive: true })
mkdirSync(out + '/uk')
cpSync('releases/' + version + '/streamhub.js', out + '/streamhub.js')
cpSync('releases/' + version + '/streamhub.js', out + '/s.js')
cpSync(beta, out + '/beta/streamhub.js')
cpSync('releases', out + '/releases', { recursive: true })
cpSync('site/style.css', out + '/style.css')
if (existsSync('docs/screenshots')) cpSync('docs/screenshots', out + '/screenshots', { recursive: true })
writeFileSync(out + '/.nojekyll', '')

const escape = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const inline = text => escape(text).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>').replace(/\[(.+?)\]\((https:.+?)\)/g, '<a href="$2">$1</a>')

const changes = file => readFileSync(file, 'utf8').split(/^## /m).slice(1, 4).map(part => {
    const [title, ...lines] = part.trim().split('\n')

    return '<h3>' + escape(title.replace(/[[\]]/g, '')) + '</h3><ul>' + lines.filter(l => l.startsWith('- ')).map(l => '<li>' + inline(l.slice(2)) + '</li>').join('') + '</ul>'
}).join('')

const names = kind => PLATFORMS.filter(kind).map(p => '<li' + (p.enabled ? ' class="on"' : '') + '>' + escape(p.title) + '</li>').join('')
const versions = readdirSync('releases', { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort().reverse()

const values = {
    VERSION: version,
    URL: BASE + 's.js',
    REPO: pkg.repository.url.replace(/\.git$/, ''),
    QR: await QRCode.toString(BASE + 's.js', { type: 'svg', margin: 1, color: { dark: '#0d1016', light: '#ffffff' } }),
    SERVICES: names(p => p.kind === 'service'),
    BRANDS: names(p => p.kind !== 'service'),
    BASE,
    ARCHIVE: versions.map(v => '<a href="{{ROOT}}releases/' + v + '/streamhub.js">' + v + '</a>').join(' ')
}

// English is the main language, Ukrainian lives in /uk/.
for (const [template, file, root, log] of [['index', '/index.html', './', 'CHANGELOG.md'], ['uk', '/uk/index.html', '../', 'CHANGELOG.uk.md']]) {
    const all = { ...values, CHANGES: changes(log), ROOT: root }
    const fill = text => text.replace(/\{\{(\w+)\}\}/g, (match, name) => {
        if (all[name] === undefined) throw new Error('Unknown placeholder ' + name)

        return all[name]
    })

    writeFileSync(out + file, fill(fill(readFileSync('site/' + template + '.html', 'utf8'))))
}

console.log('_site: stable ' + version + ', beta from ' + beta)
