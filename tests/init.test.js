import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const code = readFileSync(new URL('../dist/streamhub.js', import.meta.url), 'utf8')

function sandbox(digital) {
    const calls = { components: 0, follows: 0, noty: 0 }
    const context = {
        console, setTimeout, clearTimeout, JSON, Date,
        Lampa: {
            Manifest: { app_digital: digital }, Maker: {}, SettingsApi: {}, Router: {},
            Component: { add: () => calls.components++ },
            Listener: { follow: (name, call) => { calls.follows++; calls.ready = call } },
            Noty: { show: () => calls.noty++ }
        }
    }

    context.window = context

    return { context: vm.createContext(context), calls }
}

test('built file: a second load does nothing', () => {
    const { context, calls } = sandbox(357)

    vm.runInContext(code, context)
    vm.runInContext(code, context)
    assert.equal(calls.components, 2)
    assert.equal(calls.follows, 1)
})

test('built file: an old Lampa gets a message instead of errors', () => {
    const { context, calls } = sandbox(247)

    vm.runInContext(code, context)
    calls.ready({ type: 'ready' })
    assert.equal(calls.components, 0)
    assert.equal(calls.noty, 1)
})
