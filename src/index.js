import { supported } from './core/compatibility.js'
import logger from './core/logger.js'
import { CSS } from './styles/css.js'
import { VERSION } from './version.js'
import { t } from './locales/index.js'
import * as menu from './components/menu.js'
import * as settings from './components/settings.js'
import PlatformPage, { COMPONENT as PLATFORM } from './components/platform.js'
import Catalog, { COMPONENT as CATALOG } from './components/catalog.js'

function ready() {
    $('head').append($('<style id="streamhub-style"></style>').text(CSS))
    settings.applyPerformance()
    settings.register()
    menu.render()
    logger.info('v' + VERSION, 'ready')
}

function start() {
    if (!supported()) {
        const warn = () => Lampa.Noty.show(t('old_lampa'))

        if (window.appready) warn()
        else Lampa.Listener.follow('app', e => { if (e.type === 'ready') warn() })

        return
    }

    // Screens are registered at once: Lampa may restore the last opened page before "ready".
    Lampa.Component.add(PLATFORM, PlatformPage)
    Lampa.Component.add(CATALOG, Catalog)

    if (window.appready) ready()
    else Lampa.Listener.follow('app', e => { if (e.type === 'ready') ready() })
}

// The file can be loaded twice, e.g. from the network and from Lampa's plugin cache.
if (!window.streamhub_plugin) {
    window.streamhub_plugin = VERSION
    start()
}
