import * as cache from './cache.js'
import * as storage from './storage.js'
import logger from './logger.js'

/*
 * TMDB access through Lampa: its address or proxy, its key, its network class.
 * Adds what Lampa's own source does not report: a queue, request sharing, 429 handling, retries and stale answers.
 */
const TIMEOUT = 12000
const RETRIES = 2

export const options = { parallel: 6, delay: 1000 }

let queue = []
let active = 0
let pausedUntil = 0
let resumeTimer = null
const inflight = {}

export function queryString(params) {
    return Object.keys(params)
        .filter(name => params[name] !== undefined && params[name] !== null && params[name] !== '')
        .map(name => name + '=' + encodeURIComponent(params[name]).replace(/%2C/g, ','))
        .join('&')
}

/**
 * done(error, json, info) - error is { status }, info is { stale }.
 * pick(json) reduces an answer to the needed fields before it is cached.
 * Returns { cancel } that drops the callback and, when nobody else waits, the queued request.
 */
export function request(path, params, kind, done, pick) {
    const key = path + '?' + queryString(params)
    const waiter = { done }
    const handle = {
        cancel() {
            waiter.done = null

            const job = inflight[key]

            if (job && !job.started && !job.waiters.some(w => w.done)) {
                queue = queue.filter(j => j !== job)
                delete inflight[key]
            }
        }
    }

    if (inflight[key]) {
        inflight[key].waiters.push(waiter)

        return handle
    }

    const job = inflight[key] = { key, waiters: [waiter], attempt: 0, started: false, old: null, pick }

    cache.read(key, entry => {
        if (inflight[key] !== job) return

        if (entry && Date.now() - entry.t < cache.lifetime(kind, storage.get('cache_time'))) return finish(job, null, entry.v)

        job.old = entry
        queue.push(job)
        next()
    })

    return handle
}

function finish(job, error, json, info) {
    if (inflight[job.key] === job) delete inflight[job.key]

    job.waiters.forEach(waiter => {
        if (!waiter.done) return

        try {
            waiter.done(error, json, info || {})
        }
        catch (e) {
            logger.warn('callback failed:', e)
        }
    })
}

function next() {
    const wait = pausedUntil - Date.now()

    if (wait > 0) {
        if (!resumeTimer) resumeTimer = setTimeout(() => { resumeTimer = null; next() }, wait)

        return
    }

    while (active < options.parallel && queue.length) run(queue.shift())
}

function run(job) {
    active++
    job.started = true

    const separator = job.key.charAt(job.key.length - 1) === '?' ? '' : '&'
    const url = Lampa.TMDB.api(job.key + separator + 'api_key=' + Lampa.TMDB.key())
    const network = new Lampa.Reguest()

    network.timeout(TIMEOUT)
    network.silent(url, json => {
        active--

        const value = job.pick ? job.pick(json) : json

        cache.write(job.key, value)
        finish(job, null, value)
        next()
    }, xhr => {
        active--
        failed(job, xhr || {})
        next()
    })
}

function failed(job, xhr) {
    const status = xhr.status || 0
    const temporary = status === 0 || status === 429 || status >= 500

    if (status === 429) {
        let seconds = 0

        try { seconds = parseInt(xhr.getResponseHeader('Retry-After'), 10) } catch (e) {}

        pausedUntil = Date.now() + Math.min(30, seconds || 5) * options.delay
    }

    if (temporary && job.attempt < RETRIES) {
        job.attempt++

        return setTimeout(() => {
            queue.push(job)
            next()
        }, options.delay * job.attempt * job.attempt)
    }

    logger.warn('TMDB error', status, job.key.split('?')[0])

    if (job.old) finish(job, null, job.old.v, { stale: true })
    else finish(job, { status })
}
