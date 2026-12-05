import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const source = readFileSync(new URL('../src/views/dashboard/index.vue', import.meta.url), 'utf8')
    .split('<script>')[1].split('</script>')[0]
    .replace(/^import .*$/gm, '').replace('export default', 'globalThis.component =')

function createDashboard(overrides = {}) {
    const context = vm.createContext({ BrandLogo: {},
        readableBytes: value => `${value} B`,
        version: async () => ({ data: { trojanType: 'trojan', trojanVersion: '1.0', trojanUptime: '2 days' } }),
        userTotal: async () => ({ message: 'success', data: { total: 4, upload: '100', download: '200' } }),
        serverInfo: async () => ({ data: { cpu: [25], memory: { usedPercent: 30, used: 30, total: 100 }, swap: { usedPercent: 0, used: 0, total: 0 }, disk: { usedPercent: 50, used: 50, total: 100 }, speed: { Up: 10, Down: 20 }, netCount: { tcp: 5, udp: 2 }, load: { load1: 1, load5: 2, load15: 3 } } }),
        getTodayStats: () => ({ pageViews: { '/': 3 }, visitors: ['a'] }),
        getWeekStats: () => [{ pageViews: 10 }],
        ...overrides,
    })
    vm.runInContext(source, context)
    const component = context.component
    const page = { ...component.data(), userStore: { isAdmin: true } }
    for (const [name, method] of Object.entries(component.methods)) page[name] = method.bind(page)
    for (const [name, getter] of Object.entries(component.computed)) Object.defineProperty(page, name, { get: getter.bind(page) })
    return page
}

test('successful refresh populates all sections and sums numeric traffic', async () => {
    const page = createDashboard()
    await page.refreshData()
    assert.equal(page.totalData, '300 B')
    assert.equal(page.userNum, 4)
    assert.equal(page.serverReady, true)
    assert.equal(page.cpu.percentage, 25)
    assert.equal(page.netCount, '5 / 2')
    assert.equal(page.todayPageViews, 3)
    assert.equal(page.weekPageViews, 10)
    assert.equal(page.hasError, false)
    assert.ok(page.lastUpdated)
    assert.equal(page.refreshing, false)
})

test('failed refresh preserves last data and timestamp and allows retry', async () => {
    let fail = false
    const page = createDashboard({ serverInfo: async () => {
        if (fail) throw Error('offline')
        return { data: { cpu: [10], memory: {}, swap: {}, disk: {}, speed: {}, netCount: {}, load: {} } }
    } })
    await page.refreshData()
    const timestamp = page.lastUpdated
    fail = true
    await page.refreshData()
    assert.equal(page.hasError, true)
    assert.equal(page.lastUpdated, timestamp)
    assert.equal(page.cpu.percentage, 10)
    assert.equal(page.serverLoading, false)
    fail = false
    await page.refreshData()
    assert.equal(page.hasError, false)
})

test('concurrent refreshes share the active refresh without duplicating requests', async () => {
    let resolveVersion
    let calls = 0
    const page = createDashboard({ version: () => { calls++; return new Promise(resolve => { resolveVersion = resolve }) } })
    const pending = page.refreshData()
    await page.refreshData()
    assert.equal(calls, 1)
    resolveVersion({ data: { trojanType: 'trojan', trojanVersion: '1.0' } })
    await pending
    assert.equal(page.refreshing, false)
})

test('resource percentages stay finite and within progress component limits', () => {
    const page = createDashboard()
    assert.equal(page.normalizePercent('85.567'), 85.57)
    assert.equal(page.normalizePercent(-1), 0)
    assert.equal(page.normalizePercent(150), 100)
    assert.equal(page.normalizePercent(undefined), 0)
    assert.equal(page.normalizePercent(Infinity), 0)
    assert.notEqual(page.computeColor(79), page.computeColor(90))
})

test('late responses do not modify data after leaving the dashboard', async () => {
    let resolveTotals
    const page = createDashboard({ userTotal: () => new Promise(resolve => { resolveTotals = resolve }) })
    const pending = page.getUserTotal()
    page.disposed = true
    resolveTotals({ message: 'success', data: { total: 10, upload: 100, download: 200 } })
    await pending
    assert.equal(page.userNum, 0)
    assert.equal(page.totalsReady, false)
    assert.equal(page.userTotalLoading, false)
})

test('non-admin refresh does not request server resources', async () => {
    let calls = 0
    const page = createDashboard({ serverInfo: async () => { calls++; throw Error('unexpected') } })
    page.userStore.isAdmin = false
    await page.refreshData()
    assert.equal(calls, 0)
    assert.equal(page.hasError, false)
})
