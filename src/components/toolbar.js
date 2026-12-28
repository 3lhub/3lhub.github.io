/*
 * A line of buttons above a screen. It has its own controller: "up" from the first row leads here,
 * another "up" goes to Lampa's header.
 */
export function createToolbar(buttons) {
    const html = $('<div class="streamhub-toolbar"></div>')
    let last = null

    buttons.filter(Boolean).forEach(button => {
        const item = $('<div class="simple-button selector"><span class="streamhub-toolbar__label"></span><span class="streamhub-toolbar__value"></span></div>')

        item.find('.streamhub-toolbar__label').text(button.label + (button.value ? ':' : ''))
        item.find('.streamhub-toolbar__value').text(button.value || '')
        item.on('hover:focus hover:hover hover:touch', () => { last = item[0] })
        item.on('hover:enter', () => {
            last = item[0]
            button.run(() => toggle())
        })
        html.append(item)
    })

    function toggle() {
        if (!html.children().length) return Lampa.Controller.toggle('head')

        Lampa.Controller.add('streamhub_toolbar', {
            invisible: true,
            toggle: () => {
                Lampa.Controller.collectionSet(html)
                Lampa.Controller.collectionFocus(last || false, html)
            },
            left: () => (Navigator.canmove('left') ? Navigator.move('left') : Lampa.Controller.toggle('menu')),
            right: () => Navigator.move('right'),
            up: () => (Navigator.canmove('up') ? Navigator.move('up') : Lampa.Controller.toggle('head')),
            down: () => (Navigator.canmove('down') ? Navigator.move('down') : Lampa.Controller.toggle('content')),
            back: () => Lampa.Activity.backward()
        })
        Lampa.Controller.toggle('streamhub_toolbar')
    }

    return { html, toggle }
}

// The empty state takes the whole height of the screen; leave room for the toolbar.
export function fitEmpty(screen, toolbar) {
    screen.empty_class.html[0].mheight = toolbar.html[0]
    Lampa.Layer.update(screen.html)
}
