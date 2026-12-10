import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const helperSource = readFileSync(new URL('../src/utils/analytics.js', import.meta.url), 'utf8').replace(/^import .*$/gm, '').replaceAll('export function', 'function')
const helpers = vm.createContext({ getStatsForDate: () => ({ visitors: [] }) })
vm.runInContext(helperSource, helpers)
const plain = value => JSON.parse(JSON.stringify(value))
const componentSource = readFileSync(new URL('../src/views/analytics/index.vue', import.meta.url), 'utf8').split('<script>')[1].split('</script>')[0].replace(/^import .*$/gm, '').replace('export default', 'globalThis.component =')

function createPage(overrides = {}) {
    const errors = []
    const context = vm.createContext({
        ...helpers, AbortController,
        userTotal: async () => ({ message: 'success', data: { total: 3, upload: 10, download: 20 } }),
        planList: async () => ({ message: 'success', data: [] }),
        readableBytes: value => `${value} B`,
        formatPlanAmount: value => value, formatPlanTraffic: value => value,
        ...overrides,
    })
    vm.runInContext(componentSource, context)
    const component = context.component
    const page = { ...component.data(), $t: (key, args) => key + (args ? JSON.stringify(args) : ''), $message: { error: message => errors.push(message), success() {} }, selectedDates: ['2025-01-01', '2025-01-07'] }
    for (const [key, fn] of Object.entries(component.methods)) page[key] = fn.bind(page)
    for (const [key, getter] of Object.entries(component.computed)) Object.defineProperty(page, key, { get: getter.bind(page) })
    return { page, component, errors }
}

function response(start, end, count = 10) {
    return { code: 200, message: 'success', data: { start, end, previousStart: '2024-12-25', previousEnd: '2024-12-31', visits: { ...helpers.emptyVisits(), totalPageViews: count, uniqueVisitors: 2 }, previous: helpers.emptyVisits(), trend: helpers.rangeDates(start, end).map(date => ({ date, pageViews: count, uniqueVisitors: 2 })), business: { users: { total: 3, newUsers: 0, active: 3, expired: 0, expiring: 0, exhausted: 0, upload: 10, download: 20 }, orders: { total: 0, statuses: {} }, planCount: 0, plans: [] } } }
}

test('presets, local calendar dates and bounded ranges handle month and leap-day boundaries', () => {
    assert.equal(helpers.dateKey(new Date(2026, 11, 9, 0, 30)), '2026-12-09')
    assert.deepEqual(plain(helpers.presetRange('week', '2026-01-02')), ['2025-12-27', '2026-01-02'])
    assert.deepEqual(plain(helpers.presetRange('yesterday', '2024-03-01')), ['2024-02-29', '2024-02-29'])
    assert.equal(helpers.rangeDates('2026-01-01', '2026-01-30').length, 30)
    for (const dates of [['2026-01-01', '2026-01-31'], ['2026-02-30', '2026-03-01'], ['2026-03-01', '2026-02-28']]) assert.equal(helpers.rangeDates(...dates).length, 0)
})

test('local range totals deduplicate visitors across days and do not fabricate a missing comparison', () => {
    const days = {
        '2026-12-08': { recorded: true, visitors: ['same', 'new'], newVisitors: 1, pageViews: { '/login': 3 }, hourly: { 8: 3 } },
        '2026-12-09': { recorded: true, visitors: ['same'], returningVisitors: 1, pageViews: { '/login': 1, '/free': 2 }, hourly: { 8: 3 } },
    }
    const overview = helpers.localOverview('2026-12-08', '2026-12-09', date => days[date] || { visitors: [] })
    assert.equal(overview.visits.totalPageViews, 6)
    assert.equal(overview.visits.uniqueVisitors, 2)
    assert.equal(overview.visits.newVisitors, 1)
    assert.equal(overview.visits.returningVisitors, 1)
    assert.equal(overview.comparisonAvailable, false)
    assert.equal(overview.previousStart, '2026-12-06')
    assert.equal(overview.trend[0].pageViews, 3)
})

test('comparison, percentages and peak hour have defined zero and tie behavior', () => {
    assert.equal(helpers.changePercent(1, 0), null)
    assert.equal(helpers.changePercent(0, 0), 0)
    assert.equal(helpers.changePercent(15, 10), 50)
    assert.equal(helpers.changePercent(0, 10), -100)
    assert.deepEqual(plain(helpers.distribution({ direct: 3, search: 1 })).map(row => row.share), [75, 25])
    assert.equal(helpers.peakHour({ 0: 0, 9: 3, 8: 3, 24: 20 }), 8)
    assert.equal(helpers.peakHour({ 0: 0 }), null)
})

test('CSV quotes cells, protects against formula execution, and exports aggregates without visitor identifiers', () => {
    const csv = helpers.csvText([['=SUM(A1)', 'a,"b"\nc', 3]])
    assert.ok(csv.startsWith('\uFEFF"\'=SUM(A1)"'))
    assert.ok(csv.includes('"a,""b""\nc"'))
    const overview = helpers.localOverview('2026-12-09', '2026-12-09', () => ({ visitors: ['private-uuid'], pageViews: { '/login': 1 } }))
    const rows = helpers.overviewCsvRows(overview, 'local', {})
    assert.ok(!JSON.stringify(rows).includes('private-uuid'))
    assert.ok(rows.some(row => row[0] === 'availability' && row[1] === 'orders' && row[2] === 'unavailable'))
})

test('only unsupported endpoints fall back to labeled local visits and available legacy snapshots', async () => {
    const { page } = createPage({ analyticsOverview: async () => { throw { status: 404 } } })
    await page.loadStats()
    assert.equal(page.actualSource, 'local')
    assert.equal(page.missingBackend, true)
    assert.equal(page.business.users.total, 3)
    assert.equal(page.business.orders, undefined)
    assert.equal(page.businessMetrics.find(row => row.key === 'newUsers').value, '—')
    assert.equal(page.loading, false)
})

test('a server failure retains the last successful range and allows retry without silently changing scope', async () => {
    let fail = false
    const { page } = createPage({ analyticsOverview: async (start, end) => { if (fail) throw { status: 500 }; return response(start, end) } })
    await page.loadStats()
    const previous = page.overview
    fail = true
    page.selectedDates = ['2025-02-01', '2025-02-07']
    await page.loadStats()
    assert.equal(page.overview, previous)
    assert.equal(page.loadError, true)
    assert.equal(page.actualSource, 'site')
    fail = false
    await page.loadStats()
    assert.equal(page.overview.start, '2025-02-01')
    assert.equal(page.loadError, false)
})

test('late responses and responses after unmount cannot overwrite current analytics', async () => {
    const requests = []
    const { page, component } = createPage({ analyticsOverview: (start, end) => new Promise(resolve => requests.push({ start, end, resolve })) })
    const first = page.loadStats()
    page.selectedDates = ['2025-02-01', '2025-02-07']
    const second = page.loadStats()
    requests[1].resolve(response(requests[1].start, requests[1].end, 20))
    await second
    requests[0].resolve(response(requests[0].start, requests[0].end, 10))
    await first
    assert.equal(page.visits.totalPageViews, 20)
    const third = page.loadStats()
    component.beforeUnmount.call(page)
    requests[2].resolve(response(requests[2].start, requests[2].end, 30))
    await third
    assert.equal(page.visits.totalPageViews, 20)
})

test('daily report failures reported in a successful HTTP response are not displayed as success', async () => {
    const { page, errors } = createPage({ triggerDailyReport: async () => ({ code: 200, message: 'delivery failed' }) })
    page.overview = response('2025-01-01', '2025-01-07').data
    await page.sendReport()
    assert.equal(errors.length, 1)
    assert.equal(page.sending, false)
})

test('incomplete successful responses are rejected instead of turning absent metrics into zero', async () => {
    const { page } = createPage({ analyticsOverview: async () => ({ code: 200, message: 'success', data: { start: '2025-01-01', end: '2025-01-07', visits: {}, previous: {}, trend: [], business: {} } }) })
    await page.loadStats()
    assert.equal(page.loadError, true)
    assert.equal(page.overview, null)
    assert.equal(page.actualSource, 'site')
})

test('visit recording uses local dates, repairs partial caches and masks payment email paths', () => {
    const source = readFileSync(new URL('../src/utils/visitStats.js', import.meta.url), 'utf8').replace(/^import .*$/gm, '').replaceAll('export function', 'function')
    const sent = []
    const storage = { getItem: key => storage[key] ?? null, setItem: (key, value) => { storage[key] = String(value) }, removeItem: key => { delete storage[key] } }
    storage['vs_2026-12-09'] = JSON.stringify({ pageViews: { '/login': '2', '/invalid': 'NaN' }, visitors: null })
    storage['vs_2026-11-08'] = '{}'
    class FakeDate extends Date { constructor(...args) { super(...(args.length ? args : [2026, 11, 9, 0, 30])) } }
    const context = vm.createContext({ Date: FakeDate, localStorage: storage, navigator: { userAgent: 'Chrome/' }, document: { referrer: '' }, crypto: { randomUUID: () => 'private-id' }, recordVisit: payload => { sent.push(payload); return Promise.resolve() } })
    vm.runInContext(source, context)
    context.trackPageView('/pay/private-base64-email')
    const stats = context.getStatsForDate('2026-12-09')
    assert.equal(stats.pageViews['/login'], 2)
    assert.equal(stats.pageViews['/invalid'], undefined)
    assert.equal(stats.pageViews['/pay/:email'], 1)
    assert.equal(sent[0].path, '/pay/:email')
    assert.equal(storage['vs_2026-11-08'], undefined)
})

test('site-wide presets accept the server calendar and update the displayed date range', async () => {
    const calls = []
    const { page } = createPage({ analyticsOverview: async (start, end, config) => {
        calls.push({ start, end, preset: config.preset })
        const result = response('2026-12-03', '2026-12-09')
        result.data.serverDate = '2026-12-09'
        return result
    } })
    page.selectedDates = ['2026-12-04', '2026-12-10']
    await page.loadStats()
    assert.equal(calls[0].preset, 'week')
    assert.equal(page.loadError, false)
    assert.deepEqual(plain(page.selectedDates), ['2026-12-03', '2026-12-09'])
    assert.equal(page.serverDate, '2026-12-09')
    assert.equal(page.disableFuture(new Date(2026, 11, 10)), true)
})

test('older servers can realign a preset once using generatedAt without mistaking it for local time', async () => {
    let calls = 0
    const { page } = createPage({ analyticsOverview: async (start, end) => {
        calls++
        const result = response(start, end)
        result.data.generatedAt = '2026-12-10T08:00:00+14:00'
        return result
    } })
    page.selectedDates = ['2026-12-03', '2026-12-09']
    await page.loadStats()
    assert.equal(calls, 2)
    assert.deepEqual(plain(page.selectedDates), ['2026-12-04', '2026-12-10'])
    assert.equal(page.serverDate, '2026-12-10')
    assert.equal(page.loadError, false)
})

test('custom ranges stay exact when the server rejects a future date and report the known server date', async () => {
    const { page } = createPage({ analyticsOverview: async () => { throw { status: 400, data: { serverDate: '2025-01-06' } } } })
    page.rangePreset = ''
    await page.loadStats()
    assert.equal(page.errorReason, 'dateRange')
    assert.equal(page.serverDate, '2025-01-06')
    assert.deepEqual(plain(page.selectedDates), ['2025-01-01', '2025-01-07'])
    assert.equal(page.overview, null)
})

test('returning to local records restores the browser calendar instead of using the server date', async () => {
    const { page } = createPage()
    page.serverDate = '2025-01-06'
    let chosen
    page.loadStats = () => { chosen = plain(page.selectedDates) }
    page.selectSource('local')
    assert.deepEqual(chosen, plain(helpers.presetRange('week')))
})

test('analytics errors distinguish authentication, permissions, date, server and timeout failures', () => {
    for (const [error, expected] of [[{ status: 401 }, 'auth'], [{ response: { status: 403 } }, 'forbidden'], [{ status: 400 }, 'dateRange'], [{ status: 500 }, 'server'], [{ code: 'ECONNABORTED' }, 'timeout'], [{ code: 'ANALYTICS_INVALID_RESPONSE' }, 'invalidResponse'], [new Error('offline'), 'network']]) assert.equal(helpers.analyticsErrorReason(error), expected)
    assert.equal(helpers.analyticsServerDate({ generatedAt: '2026-12-09T22:00:00-05:00' }), '2026-12-09')
    assert.equal(helpers.analyticsServerDate({ serverDate: '2026-02-30' }), null)
})
