// Guards the published file: ES5 syntax, no code evaluation, no keys, reasonable size.
import { readFileSync } from 'node:fs'
import { parse } from 'acorn'

const file = process.argv[2] || 'dist/streamhub.js'
const code = readFileSync(file, 'utf8')
const problems = []

try { parse(code, { ecmaVersion: 5 }) } catch (e) { problems.push('not ES5: ' + e.message) }

if (/\beval\s*\(|new Function\b/.test(code)) problems.push('evaluates code')
if (/['"][0-9a-f]{32}['"]/.test(code) || /eyJ[\w-]{20,}\./.test(code)) problems.push('contains something that looks like an API key')
if (/http:\/\/(?!www\.w3\.org)/.test(code)) problems.push('uses plain http')
if (/__(VERSION|CHANNEL|DATE|REPO)__/.test(code)) problems.push('has unfilled placeholders')
if (/\b(Promise|Symbol|WeakMap|Object\.(assign|entries|values)|Array\.from)\b/.test(code)) problems.push('needs a runtime polyfill')
if (code.length > 250000) problems.push('is larger than 250 KB')

if (problems.length) {
    console.error(file + ': ' + problems.join('; '))
    process.exit(1)
}

console.log(file + ': ok, ' + Math.round(code.length / 1024) + ' KB')
