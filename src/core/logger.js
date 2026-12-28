// Keeps the last messages for the diagnostics screen. Never pass urls with keys here.
const LIMIT = 30
const entries = []

function write(level, args) {
    const text = Array.prototype.map.call(args, a => (a && a.message) || String(a)).join(' ')

    entries.push({ time: Date.now(), level, text })

    if (entries.length > LIMIT) entries.shift()

    console[level]('StreamHub', text)
}

export default {
    info() { write('log', arguments) },
    warn() { write('warn', arguments) },
    entries: () => entries.slice()
}
