import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const source = readFileSync(new URL('../src/views/user/free.vue', import.meta.url), 'utf8')
    .split('<script>')[1].split('</script>')[0]
    .replace(/^import .*$/gm, '')
    .replace("import.meta.env.BASE_URL", "'/'")
    .replace('export default', 'globalThis.component =')

function pageWith(overrides = {}) {
    const context = vm.createContext({ BrandLogo: {}, QrCodeDialog: {}, QrCodeCard: {},
        Grid: {}, LinkIcon: {},
        readableBytes: value => `${value} B`,
        navigator: { clipboard: { writeText: async () => {} } },
        ElMessage: { success() {}, error() {} },
        freeUserInfo: async () => ({ code: 200, message: 'success', data: { links: ['trojan://example'], userinfo: {} } }),
        planList: async () => ({ code: 200, message: 'success', data: [{ name: 'monthly' }] }),
        ...overrides,
    })
    vm.runInContext(source, context)
    const component = context.component
    const page = { ...component.data(), $t: key => key }
    for (const [key, method] of Object.entries(component.methods)) page[key] = method.bind(page)
    for (const [key, getter] of Object.entries(component.computed)) Object.defineProperty(page, key, { get: getter.bind(page) })
    return page
}

test('trial copied state is only shown after clipboard succeeds', async () => {
    const page = pageWith({ navigator: { clipboard: { writeText: async () => { throw Error('denied') } } } })
    page.links = ['trojan://example']
    await page.handleTrialClick()
    assert.equal(page.trialUsed, false)
    page.copyText = async () => true
    await page.handleTrialClick()
    assert.equal(page.trialUsed, true)
})

test('failed account requests expose retry state and clear loading', async () => {
    const page = pageWith({ freeUserInfo: async () => { throw Error('offline') } })
    await page.getFreeUserInfo()
    assert.equal(page.freeError, true)
    assert.equal(page.freeLoading, false)
})

test('successful retry clears account error and uses returned links', async () => {
    const page = pageWith()
    page.freeError = true
    await page.getFreeUserInfo()
    assert.equal(page.freeError, false)
    assert.equal(page.freeLoading, false)
    assert.equal(page.trialLink, 'trojan://example')
})

test('plan service failure is distinct from an empty plan list', async () => {
    const failed = pageWith({ planList: async () => ({ code: 500 }) })
    await failed.getPlanList()
    assert.equal(failed.plansError, true)
    assert.equal(failed.plansLoading, false)
    const empty = pageWith({ planList: async () => ({ code: 200, message: 'success', data: [] }) })
    await empty.getPlanList()
    assert.equal(empty.plansError, false)
    assert.equal(empty.paidPlans.length, 0)
})
