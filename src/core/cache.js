import logger from './logger.js'

/*
 * Response cache in a separate IndexedDB database, so clearing it cannot touch Lampa or other plugins.
 * Falls back to memory when IndexedDB is unavailable. Entries: { k, t: saved at, v: value }.
 */
const DB_NAME = 'streamhub_cache'
const STORE = 'responses'
const HOUR = 60 * 60 * 1000

export const TTL = {
    popular: 3 * HOUR,
    new: 6 * HOUR,
    genre: 24 * HOUR,
    providers: 7 * 24 * HOUR,
    details: 30 * 24 * HOUR
}

const FACTORS = { short: 0.5, normal: 1, long: 3 }

export function lifetime(kind, setting) {
    return (TTL[kind] || TTL.genre) * (FACTORS[setting] || 1)
}

let limit = 2500
let memory = {}
let order = []
let db = null
let opening = null
let writes = 0

export function setLimit(value) {
    limit = value
}

function open(done) {
    if (db || typeof indexedDB === 'undefined') return done(db)
    if (opening) return opening.push(done)

    opening = [done]

    const finish = result => {
        const waiting = opening || []

        db = result
        opening = null
        waiting.forEach(call => call(db))
    }

    try {
        const request = indexedDB.open(DB_NAME, 1)

        request.onupgradeneeded = () => {
            request.result.createObjectStore(STORE, { keyPath: 'k' }).createIndex('t', 't')
        }
        request.onsuccess = () => finish(request.result)
        request.onerror = () => finish(null)
        request.onblocked = () => finish(null)
    }
    catch (e) {
        finish(null)
    }
}

function store(mode) {
    return db.transaction(STORE, mode).objectStore(STORE)
}

function remember(entry) {
    const at = order.indexOf(entry.k)

    if (at >= 0) order.splice(at, 1)

    order.push(entry.k)
    memory[entry.k] = entry

    // Memory holds a quarter of the limit when the database keeps the rest.
    const max = db ? Math.ceil(limit / 4) : limit

    while (order.length > max) delete memory[order.shift()]
}

export function read(key, done) {
    if (memory[key]) return done(memory[key])

    open(ready => {
        if (!ready) return done(null)

        try {
            const request = store('readonly').get(key)

            request.onsuccess = () => {
                if (request.result) remember(request.result)

                done(request.result || null)
            }
            request.onerror = () => done(null)
        }
        catch (e) {
            done(null)
        }
    })
}

export function write(key, value) {
    const entry = { k: key, t: Date.now(), v: value }

    remember(entry)

    open(ready => {
        if (!ready) return

        try {
            store('readwrite').put(entry)

            if (++writes % 20 === 0) prune()
        }
        catch (e) {
            logger.warn('cache write failed', e)
        }
    })
}

// Removes the oldest entries above the limit.
function prune() {
    const target = store('readwrite')
    const counter = target.count()

    counter.onsuccess = () => {
        let extra = counter.result - limit

        if (extra <= 0) return

        target.index('t').openCursor().onsuccess = event => {
            const cursor = event.target.result

            if (!cursor || extra-- <= 0) return

            cursor.delete()
            cursor.continue()
        }
    }
}

export function clear(done) {
    memory = {}
    order = []

    open(ready => {
        if (!ready) return done && done()

        const request = store('readwrite').clear()

        request.onsuccess = request.onerror = () => done && done()
    })
}

export function size(done) {
    open(ready => {
        if (!ready) return done(order.length)

        const request = store('readonly').count()

        request.onsuccess = () => done(request.result)
        request.onerror = () => done(order.length)
    })
}
