import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'
import { createRouter, createMemoryHistory } from 'vue-router'

const routerSource = readFileSync(new URL('../src/router/index.js', import.meta.url), 'utf8')
    .replace(/^import .*$/gm, '')
    .replace('export const constantRoutes', 'const constantRoutes')
    .replace('export default router', 'globalThis.router = router')
const routerContext = vm.createContext({ Layout: {}, createRouter, createWebHashHistory: createMemoryHistory })
vm.runInContext(routerSource, routerContext)
const router = routerContext.router

const guardSource = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8')
    .split('router.afterEach')[0]
    .replace(/^import .*$/gm, '')
    .replaceAll('import.meta.env', 'buildEnv')

function guardWith(user = {}, hostname = 'pp.flftuu.com') {
    let guard
    const context = vm.createContext({
        router: { beforeEach(callback) { guard = callback } },
        pinia: {},
        useUserStore: () => ({
            token: '', authenticated: false, isAdmin: false,
            login() { assert.fail('public landing must not validate a session') },
            logout() { assert.fail('public landing must not log out a session') },
            ...user,
        }),
        window: { location: { hostname } },
        buildEnv: { VITE_FREE_DOMAIN: 'free.flftuu.com' },
    })
    vm.runInContext(guardSource, context)
    return async path => {
        let result
        let calls = 0
        await guard(router.resolve(path), {}, target => { calls++; result = target })
        assert.equal(calls, 1)
        return result
    }
}

test('homepage displays the existing landing component and the free URL remains compatible', () => {
    const home = router.resolve('/')
    const legacy = router.resolve('/free')
    assert.equal(home.matched.length, 1)
    assert.equal(home.matched[0].redirect, undefined)
    assert.equal(home.matched[0].components.default, legacy.matched[0].components.default)
    assert.equal(legacy.matched[0].aliasOf, home.matched[0])
    assert.equal(router.resolve('/pay').matched[0].redirect, '/')
})

test('dashboard keeps its layout and admin permission at the existing URL', () => {
    const dashboard = router.resolve('/dashboard')
    assert.equal(dashboard.matched.length, 2)
    assert.equal(dashboard.matched[0].components.default, routerContext.Layout)
    assert.equal(dashboard.name, 'Dashboard')
    assert.equal(dashboard.meta.isAdmin, true)
})

test('landing is public for visitors, members, admins and stale sessions', async () => {
    for (const user of [{}, { token: 'stale' }, { token: 'member', authenticated: true }, { token: 'admin', authenticated: true, isAdmin: true }]) {
        const navigate = guardWith(user)
        assert.equal(await navigate('/'), undefined)
        assert.equal(await navigate('/free'), undefined)
    }
})

test('protected routes and login destinations retain their permissions', async () => {
    assert.equal(await guardWith()('/dashboard'), '/login')
    const member = guardWith({ token: 'member', authenticated: true })
    assert.equal((await member('/dashboard')).path, '/user/info')
    assert.equal((await member('/login')).path, '/user/info')
    const admin = guardWith({ token: 'admin', authenticated: true, isAdmin: true })
    assert.equal((await admin('/login')).path, '/dashboard')
    assert.equal(await admin('/dashboard'), undefined)
})

test('free domains use the homepage while keeping registration, recovery and payment accessible', async () => {
    const navigate = guardWith({}, 'free.flftuu.com')
    assert.equal(await navigate('/dashboard'), '/')
    for (const path of ['/', '/free', '/login', '/register', '/reset-password?token=example', '/pay/example', '/404']) {
        assert.equal(await navigate(path), undefined)
    }
})
