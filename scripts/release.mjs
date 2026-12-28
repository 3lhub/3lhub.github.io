// Archives the built file of the current version and makes it the stable one.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
const folder = 'releases/' + version

if (existsSync(folder + '/streamhub.js') && !process.argv.includes('--force')) {
    console.error(folder + ' already exists: published versions are not changed, raise the version in package.json')
    process.exit(1)
}

mkdirSync(folder, { recursive: true })
copyFileSync('dist/streamhub.js', folder + '/streamhub.js')
writeFileSync('releases/stable.json', JSON.stringify({ version }) + '\n')
console.log('stable -> ' + version)
