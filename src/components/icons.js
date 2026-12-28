// Neutral letter badges drawn with currentColor, so they follow the menu theme and use no trademarked artwork.
export function badge(text) {
    const size = text.length > 2 ? 11 : text.length > 1 ? 15 : 20

    return '<svg class="streamhub-ico" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<rect x="2" y="5" width="32" height="26" rx="6" stroke="currentColor" stroke-width="3"/>' +
        '<text x="18" y="' + (18 + size * 0.36) + '" font-size="' + size + '" text-anchor="middle" fill="currentColor">' + text + '</text></svg>'
}

export const STREAMS = '<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<rect x="2" y="9" width="32" height="22" rx="5" stroke="currentColor" stroke-width="3"/><path d="M15 15v10l8-5-8-5Z" fill="currentColor"/><path d="M9 4h18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>'

export const KIDS = '<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<circle cx="18" cy="19" r="13" stroke="currentColor" stroke-width="3"/><circle cx="13" cy="17" r="2" fill="currentColor"/><circle cx="23" cy="17" r="2" fill="currentColor"/>' +
    '<path d="M12 23c3.5 4 8.500 4 12 0" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M18 6c0-3 3-4 5-3" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>'

export const STAR = '<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<path d="m18 4 4.300 9 9.700 1.300-7 6.900 1.700 9.800L18 26.300 9.300 31 11 21.200l-7-6.900L13.700 13 18 4Z" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>'

export const PICKS = '<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<rect x="3" y="4" width="13" height="13" rx="3" stroke="currentColor" stroke-width="3"/><rect x="20" y="4" width="13" height="13" rx="3" stroke="currentColor" stroke-width="3"/>' +
    '<rect x="3" y="21" width="13" height="13" rx="3" stroke="currentColor" stroke-width="3"/><path d="m26.500 20 2 4.500 4.500.500-3.300 3.200.900 4.800-4.100-2.400-4.100 2.400.900-4.800L20 25l4.500-.500 2-4.500Z" fill="currentColor"/></svg>'
