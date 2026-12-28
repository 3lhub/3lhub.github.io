import * as storage from '../core/storage.js'
import { isChild } from '../core/compatibility.js'

/*
 * Access to the 18+ section: the switch in settings, never in a child profile, and Lampa's own PIN.
 * How often the PIN is asked is set in Lampa: "Батьківський контроль".
 */
let unlocked = false

export function allowed() {
    return storage.get('adult_menu') && !isChild() && unlocked
}

/** Asks for the PIN, or makes the user create one. done(ok) */
export function unlock(done) {
    const control = Lampa.ParentalControl
    const finish = ok => {
        unlocked = ok
        done(ok)
    }

    if (isChild()) return finish(false)

    if (control.enabled()) control.query(() => finish(true), () => finish(false), true)
    else control.install(finish)
}
