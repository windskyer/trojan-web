import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const helpers = await import(`data:text/javascript,${encodeURIComponent(readFileSync(new URL('../src/utils/planPresentation.js', import.meta.url), 'utf8'))}`)
const source = readFileSync(new URL('../src/components/PlanOverview/index.vue', import.meta.url), 'utf8')
    .split('<script>')[1].split('</script>')[0]
    .replace(/^import .*$/gm, '')
    .replace('export default', 'globalThis.component =')

function overviewWith(planList) {
    const context = vm.createContext({ ...helpers, planList })
    vm.runInContext(source, context)
    const component = context.component
    const page = { ...component.data() }
    for (const [key, method] of Object.entries(component.methods)) page[key] = method.bind(page)
    for (const [key, getter] of Object.entries(component.computed)) Object.defineProperty(page, key, { get: getter.bind(page) })
    return page
}

test('the overview shows paid plans using authoritative prices and period quotas', async () => {
    const plans = [
        { name: 'free', price: 0 }, { name: 'welcome', price: 0 },
        { name: 'annual', duration_days: 365, price: 199.99, total_data_gb: 3000 },
    ]
    const page = overviewWith(async () => ({ code: 200, message: 'success', data: plans }))
    await page.loadPlans()
    assert.equal(page.loading, false)
    assert.equal(page.loadError, false)
    assert.equal(page.availablePlans.length, 1)
    assert.equal(page.availablePlans[0], plans[2])
    assert.equal(page.formatPlanTraffic(page.availablePlans[0].total_data_gb), '3000 GB')
    assert.equal(page.formatPlanAmount(page.availablePlans[0].price), '199.99')
})

test('a failed load can be retried and a valid empty catalog is not an error', async () => {
    let result = { code: 500 }
    const page = overviewWith(async () => result)
    await page.loadPlans()
    assert.equal(page.loadError, true)
    assert.equal(page.loading, false)
    result = { code: 200, message: 'success', data: [] }
    await page.loadPlans()
    assert.equal(page.loadError, false)
    assert.equal(page.availablePlans.length, 0)
})

test('outdated overview requests cannot replace newer data or update an unmounted view', async () => {
    const pending = []
    const page = overviewWith(() => new Promise(resolve => pending.push(resolve)))
    const first = page.loadPlans()
    const second = page.loadPlans()
    const current = [{ name: 'annual', total_data_gb: 3000 }]
    pending[1]({ code: 200, message: 'success', data: current })
    await second
    pending[0]({ code: 200, message: 'success', data: [{ name: 'old', total_data_gb: 2048 }] })
    await first
    assert.equal(page.plans, current)
    const last = page.loadPlans()
    page.active = false
    page.requestId++
    pending[2]({ code: 200, message: 'success', data: [] })
    await last
    assert.equal(page.plans, current)
})
