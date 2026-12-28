import { MAIN_REGIONS, WIDE, WIDE_REGIONS, regionName } from '../config/regions.js'
import { allRegions } from '../services/providers.js'
import { t } from '../locales/index.js'

/**
 * A list to pick from. items: { title, subtitle, value, selected, run }.
 * `back` restores focus where the dialog was opened; `select` gets the chosen value.
 */
export function choose(title, items, select, back) {
    Lampa.Select.show({
        title,
        items,
        onSelect: item => (item.run ? item.run() : select(item.value)),
        onBack: back
    })
}

// Returns a function that gives focus back to the current controller.
export function keepFocus() {
    const name = Lampa.Controller.enabled().name

    return () => Lampa.Controller.toggle(name)
}

/** Region picker. `available` limits and marks the regions where a platform works. */
export function chooseRegion(current, available, select, back, extra) {
    const known = available && available.length ? available : null
    const item = code => ({
        title: regionName(code),
        subtitle: known && known.indexOf(code) < 0 ? '—' : code,
        ghost: Boolean(known && known.indexOf(code) < 0),
        value: code,
        selected: code === current
    })
    const others = (known || allRegions()).filter(code => MAIN_REGIONS.indexOf(code) < 0)
    const wide = { title: regionName(WIDE), subtitle: WIDE_REGIONS.map(regionName).join(', '), value: WIDE, selected: current === WIDE }
    const items = (extra || []).concat(wide, MAIN_REGIONS.map(item))

    if (others.length) items.push({
        title: t('other_regions'),
        run: () => choose(t('region'), others.map(item).sort((a, b) => a.title.localeCompare(b.title)), select, () => chooseRegion(current, available, select, back, extra))
    })

    choose(t('region'), items, select, back)
}

export function chooseMode(current, select, back, extra) {
    choose(t('mode'), (extra || []).concat(['provider', 'origin'].map(mode => ({
        title: t('mode_' + mode), subtitle: t('mode_' + mode + '_descr'), value: mode, selected: mode === current
    }))), select, back)
}

export function message(title, html, back, buttons) {
    Lampa.Modal.open({
        title,
        html: $('<div class="about streamhub-text"></div>').append(html),
        size: 'medium',
        buttons: buttons || [],
        onBack: () => {
            Lampa.Modal.close()
            back()
        }
    })
}
