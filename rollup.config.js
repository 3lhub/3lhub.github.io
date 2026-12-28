import { readFileSync } from 'node:fs'
import babel from '@rollup/plugin-babel'

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'))
const repo = pkg.repository.url.replace(/\.git$/, '')
const channel = process.env.STREAMHUB_CHANNEL === 'beta' ? 'beta' : 'stable'
const date = process.env.STREAMHUB_DATE || readFileSync(new URL('./CHANGELOG.md', import.meta.url), 'utf8').match(/^## \[\d+\.\d+\.\d+\] - (\d{4}-\d{2}-\d{2})/m)[1]

// Build-time constants, replaced as plain text in src/version.js.
const constants = {
    name: 'constants',
    transform(code, id) {
        if (!id.endsWith('version.js')) return null
        return {
            code: code
                .replace('__VERSION__', pkg.version)
                .replace('__CHANNEL__', channel)
                .replace('__DATE__', date)
                .replace('__REPO__', repo),
            map: null
        }
    }
}

export default {
    input: 'src/index.js',
    output: {
        file: process.env.STREAMHUB_OUT || 'dist/streamhub.js',
        format: 'iife',
        strict: true,
        banner: `/*! Lampa StreamHub v${pkg.version} (${channel}) | MIT | ${repo} */`
    },
    plugins: [
        constants,
        babel({
            babelHelpers: 'bundled',
            presets: [['@babel/preset-env', { targets: { ie: '11' }, modules: false, loose: true }]]
        })
    ]
}
