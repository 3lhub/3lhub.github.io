import * as storage from '../core/storage.js'

// Behaviour shared by cards of rows and grids: standard Lampa screen on OK, background on focus.
export function bindCard(card, data, onFocus) {
    const light = storage.get('light')
    const size = light ? 'w200' : storage.get('poster')

    if (size !== 'lampa' && data.poster_path) card.getPosterPath = () => Lampa.Api.img(data.poster_path, size)

    card.use({
        onEnter: () => Lampa.Router.call('full', data),
        onFocus: () => {
            if (!light && !data.adult) Lampa.Background.change(Lampa.Utils.cardImgBackground(data))
            if (onFocus) onFocus()
        }
    })
}

export function applyVotes(html) {
    $(html).toggleClass('streamhub-no-votes', !storage.get('show_votes'))
}
