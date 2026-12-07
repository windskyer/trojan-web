export const tutorialPlatforms = [
    { id: 'ios', label: 'iOS' },
    { id: 'windows', label: 'Windows' },
    { id: 'android', label: 'Android' },
]

const clients = [
    {
        id: 'shadowrocket', platform: 'ios', name: 'Shadowrocket', format: 'base64',
        download: 'https://apps.apple.com/app/id932747118',
        docs: 'https://apps.apple.com/app/id932747118',
    },
    {
        id: 'stash', platform: 'ios', name: 'Stash', format: 'clash',
        download: 'https://apps.apple.com/app/id1596063299',
        docs: 'https://stash.wiki/get-started',
    },
    {
        id: 'clashVerge', platform: 'windows', name: 'Clash Verge Rev', format: 'clash',
        download: 'https://github.com/clash-verge-rev/clash-verge-rev/releases/latest',
        docs: 'https://www.clashverge.dev/guide/quickstart.html',
    },
    {
        id: 'v2rayn', platform: 'windows', name: 'v2rayN', format: 'base64',
        download: 'https://github.com/2dust/v2rayN/releases/latest',
        docs: 'https://github.com/2dust/v2rayN/wiki',
    },
    {
        id: 'clashMeta', platform: 'android', name: 'Clash Meta for Android', format: 'clash',
        download: 'https://github.com/MetaCubeX/ClashMetaForAndroid/releases/latest',
        docs: 'https://github.com/MetaCubeX/ClashMetaForAndroid',
    },
]

export function detectTutorialPlatform(userAgent = '') {
    if (/android/i.test(userAgent)) return 'android'
    if (/windows/i.test(userAgent)) return 'windows'
    return 'ios'
}

export function getTutorialClients(platform) {
    return clients.filter(client => client.platform === platform)
}

export function getTutorialSubscriptionUrl(subscription, clientId) {
    const client = clients.find(item => item.id === clientId)
    if (!client || typeof subscription !== 'string' || !/^https?:\/\//i.test(subscription)) return ''
    // Preserve the original query bytes: URLSearchParams would decode literal
    // '+' characters in the existing base64 credential as spaces.
    const hashIndex = subscription.indexOf('#')
    const body = hashIndex < 0 ? subscription : subscription.slice(0, hashIndex)
    const hash = hashIndex < 0 ? '' : subscription.slice(hashIndex)
    const queryIndex = body.indexOf('?')
    const path = queryIndex < 0 ? body : body.slice(0, queryIndex)
    const params = queryIndex < 0 ? [] : body.slice(queryIndex + 1).split('&').filter(Boolean)
    const query = params.filter(param => !/^client=/i.test(param))
    query.push(`client=${client.format}`)
    return `${path}?${query.join('&')}${hash}`
}
