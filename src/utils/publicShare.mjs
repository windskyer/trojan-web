export function publicShareUrl(origin, channel, plan) {
    const url = new URL('/', origin)
    if (channel !== 'telegram') {
        url.searchParams.set('utm_source', channel)
        url.searchParams.set('utm_medium', 'referral')
        url.searchParams.set('utm_campaign', 'site_share')
    }
    url.hash = plan ? '/?plan=' + encodeURIComponent(plan) : '/'
    return url.href
}

export function telegramLink(url, text) {
    return 'https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(text)
}
