import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const helperSource = readFileSync(new URL('../src/utils/setupGuide.js', import.meta.url), 'utf8')
const helpers = await import(`data:text/javascript,${encodeURIComponent(helperSource)}`)
const { detectTutorialPlatform, getTutorialClients, getTutorialSubscriptionUrl } = helpers

test('a matching device guide is selected immediately, with an iOS fallback', () => {
    assert.equal(detectTutorialPlatform('Mozilla/5.0 (Windows NT 10.0; Win64; x64)'), 'windows')
    assert.equal(detectTutorialPlatform('Mozilla/5.0 (Linux; Android 15)'), 'android')
    assert.equal(detectTutorialPlatform('Mozilla/5.0 (iPhone; CPU iPhone OS 18)'), 'ios')
    assert.equal(detectTutorialPlatform(), 'ios')
    for (const platform of ['ios', 'windows', 'android']) {
        assert.ok(getTutorialClients(platform).length > 0)
    }
})

test('each client receives a supported subscription format without altering credentials', () => {
    const original = 'https://example.test/trojan/user/subscribe?token=abc+def/ghi==&tag=x%2By#profile'
    for (const platform of ['ios', 'windows', 'android']) {
        for (const client of getTutorialClients(platform)) {
            const url = getTutorialSubscriptionUrl(original, client.id)
            assert.equal(url, `https://example.test/trojan/user/subscribe?token=abc+def/ghi==&tag=x%2By&client=${client.format}#profile`)
        }
    }
    const existing = 'https://example.test/subscribe?client=base64&token=a%2Bb%3D&client=singbox'
    assert.equal(getTutorialSubscriptionUrl(existing, 'clashVerge'), 'https://example.test/subscribe?token=a%2Bb%3D&client=clash')
    assert.equal(getTutorialSubscriptionUrl('https://example.test/subscribe', 'shadowrocket'), 'https://example.test/subscribe?client=base64')
    assert.equal(getTutorialSubscriptionUrl('', 'stash'), '')
    assert.equal(getTutorialSubscriptionUrl('trojan://node', 'stash'), '')
    assert.equal(getTutorialSubscriptionUrl(original, 'unknown'), '')
})

function guideWith(clipboard) {
    const source = readFileSync(new URL('../src/components/SetupGuide/index.vue', import.meta.url), 'utf8')
        .split('<script>')[1].split('</script>')[0]
        .replace(/^import .*$/gm, '')
        .replace('export default', 'globalThis.component =')
    const context = vm.createContext({ ...helpers, navigator: { userAgent: 'Windows NT', clipboard } })
    vm.runInContext(source, context)
    const component = context.component
    const page = { ...component.data(), subscriptionUrl: 'https://example.test/sub?token=test' }
    for (const [key, method] of Object.entries(component.methods)) page[key] = method.bind(page)
    for (const [key, getter] of Object.entries(component.computed)) Object.defineProperty(page, key, { get: getter.bind(page) })
    return page
}

test('copy success is reported only when the clipboard accepts the client-specific URL', async () => {
    let copied
    const page = guideWith({ writeText: async value => { copied = value } })
    await page.copySubscription()
    assert.equal(copied, 'https://example.test/sub?token=test&client=clash')
    assert.equal(page.copyState, 'success')
    assert.equal(page.copyPending, false)
    const failed = guideWith({ writeText: async () => { throw Error('denied') } })
    await failed.copySubscription()
    assert.equal(failed.copyState, 'error')
    assert.equal(failed.copyPending, false)
})

test('an old clipboard request cannot mark a changed client or subscription as copied', async () => {
    let finish
    let count = 0
    const page = guideWith({ writeText: () => { count++; return new Promise(resolve => { finish = resolve }) } })
    const pending = page.copySubscription()
    await page.copySubscription()
    assert.equal(count, 1)
    page.clientId = 'v2rayn'
    page.resetCopyState()
    finish()
    await pending
    assert.equal(page.copyState, '')
    assert.equal(page.copyPending, false)
})
