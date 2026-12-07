import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

function read(relative) { return readFileSync(new URL(relative, import.meta.url), 'utf8') }
function loadComponent(relative, globals = {}) {
    const script = read(relative).split('<script>')[1].split('</script>')[0]
        .replace(/^import[\s\S]*?from ['"][^'"]+['"];?\s*$/gm, '')
        .replace('import.meta.env.BASE_URL', "'/'")
        .replace('export default', 'globalThis.component =')
    const context = vm.createContext({ QrCodeCard: {}, QrCodeDialog: {}, CopyDocument: {}, Grid: {}, LinkIcon: {}, SidebarItem: {}, AppLink: {}, FormData, ...globals })
    vm.runInContext(script, context)
    return context.component
}

function pageWith(overrides = {}, query = {}) {
    const component = loadComponent('../src/components/PlanSelector/index.vue', {
        userInfo: async () => ({ message: 'success', data: { userinfo: { Email: 'member@example.com', ExpiryDate: '2027-12-07' } } }),
        planList: async () => ({ code: 200, message: 'success', data: [{ name: 'annual', total_data_gb: 3000 }] }),
        clearInterval() {}, setInterval() { return 1 },
        ...overrides,
    })
    const page = { ...component.data(), username: typeof query.username === 'string' ? query.username : '', $emit() {}, $route: { query }, $message: { success() {}, error() {} }, $t: key => key, $te: () => false, $nextTick: callback => callback() }
    for (const [key, method] of Object.entries(component.methods)) page[key] = method.bind(page)
    for (const [key, getter] of Object.entries(component.computed)) Object.defineProperty(page, key, { get: getter.bind(page) })
    return page
}

test('the legacy plans route is hidden from the sidebar for both account roles', () => {
    const script = read('../src/router/index.js').split('const router =')[0]
        .replace(/^import .*$/gm, '')
        .replace('export const constantRoutes =', 'globalThis.routes =')
    const context = vm.createContext({ Layout: {} })
    vm.runInContext(script, context)
    const sidebar = loadComponent('../src/views/layout/components/Sidebar/index.vue')
    for (const filter of ['filterForAdmin', 'filterForNonAdmin']) {
        const routes = sidebar.methods[filter](context.routes)
        const route = routes.find(item => item.path === '/plans')
        assert.ok(route)
        assert.equal(route.hidden, true)
        assert.equal(route.children[0].meta.title, 'plans')
        assert.equal(route.children[0].meta.icon, 'credit-card')
        assert.notEqual(route.children[0].meta.isAdmin, true)
    }
})

test('renewal opens the plan dialog without navigation and retains the viewed account', () => {
    const profile = loadComponent('../src/views/user/info.vue')
    for (const username of [undefined, 'member']) {
        const page = { renewalVisible: false, $route: { query: { username } }, $router: { push() { assert.fail('renewal must not navigate') } } }
        profile.methods.openRenewalPlans.call(page)
        assert.equal(page.renewalVisible, true)
        assert.equal(profile.computed.renewalUsername.call(page), username || '')
    }
})

test('empty child paths keep their canonical sidebar links', () => {
    const sidebarItem = loadComponent('../src/views/layout/components/Sidebar/SidebarItem.vue', { isExternal: () => false })
    assert.equal(sidebarItem.methods.resolvePath.call({ basePath: '/plans' }, ''), '/plans')
})

test('checkout uses the loaded account and original plan identifier', async () => {
    let submitted
    const page = pageWith({ generateOrder: async body => { submitted = body; return { code: 200, message: 'success', data: { order_name: 'order-1' } } } })
    await page.getUserInfo()
    await page.getPlanList()
    assert.equal(page.user.email, 'member@example.com')
    assert.equal(page.paidPlans[0].total_data_gb, 3000)
    page.openPlanDialog(page.paidPlans[0])
    page.planCodeDigits = ['1', '2', '3', '4', '5', '6']
    page.startOrderPolling = () => {}
    await page.handleCreatePlanOrder()
    assert.equal(submitted.get('email'), 'member@example.com')
    assert.equal(submitted.get('plan_name'), 'annual')
    assert.equal(submitted.get('code'), '123456')
    assert.equal(page.orderName, 'order-1')
    assert.equal(page.planOrderCreated, true)
})

test('account lookup failures block checkout and plan failures can be retried', async () => {
    let failPlans = true
    const page = pageWith({ userInfo: async () => { throw Error('offline') }, planList: async () => failPlans ? { code: 500 } : { code: 200, message: 'success', data: [{ name: 'annual' }] } })
    await page.getUserInfo()
    await page.getPlanList()
    assert.equal(page.accountError, true)
    assert.equal(page.accountLoading, false)
    assert.equal(page.plansError, true)
    page.openPlanDialog({ name: 'annual' })
    assert.equal(page.planDialogVisible, false)
    failPlans = false
    await page.getPlanList()
    assert.equal(page.plansError, false)
    assert.equal(page.plansLoading, false)
    assert.equal(page.paidPlans[0].name, 'annual')
})

test('late checkout responses cannot restart polling after leaving the page', async () => {
    let finish
    const page = pageWith({ generateOrder: () => new Promise(resolve => { finish = resolve }) })
    await page.getUserInfo()
    page.openPlanDialog({ name: 'annual' })
    page.planCodeDigits = ['1', '2', '3', '4', '5', '6']
    let polling = false
    page.startOrderPolling = () => { polling = true }
    const pending = page.handleCreatePlanOrder()
    page.pageActive = false
    page.resetPlanDialogState()
    finish({ code: 200, message: 'success', data: { order_name: 'late-order' } })
    await pending
    assert.equal(page.planOrderCreated, false)
    assert.equal(page.orderName, '')
    assert.equal(polling, false)
})

test('renewal completion refreshes the selected account and notifies the profile', async () => {
    const page = pageWith({ orderStatus: async () => ({ code: 200, message: 'success', data: { status: 'success' } }) }, { username: 'viewed-member' })
    await page.getUserInfo()
    page.openPlanDialog({ name: 'annual' })
    page.planCodeDigits = ['1', '2', '3', '4', '5', '6']
    page.orderName = 'renewal-order'
    let refreshed = false
    let notified = false
    page.getUserInfo = async () => { refreshed = true }
    page.$emit = event => { if (event === 'renewed') { assert.equal(refreshed, true); notified = true } }
    await page.checkOrderStatus()
    assert.equal(notified, true)
    assert.equal(page.orderPollingState, 'success')
})
