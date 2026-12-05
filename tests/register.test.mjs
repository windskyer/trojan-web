import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const componentSource = readFileSync(new URL('../src/views/login/register.vue', import.meta.url), 'utf8')
    .split('<script>')[1].split('</script>')[0]
    .replace(/^import .*$/gm, '')
    .replace('export default', 'globalThis.component =')

function createRegistration(overrides = {}) {
    const calls = { send: [], register: [] }
    const context = vm.createContext({ BrandLogo: {},
        FormData,
        setInterval: () => 1,
        clearInterval: () => {},
        sendCode: async body => { calls.send.push(body); return { code: 200, message: 'success' } },
        register: async body => { calls.register.push(body); return { message: 'success' } },
        ...overrides,
    })
    vm.runInContext(componentSource, context)
    const component = context.component
    const page = {
        ...component.data(),
        $refs: {},
        $nextTick: fn => fn(),
        $t: key => key,
        $message: { error() {}, success() {} },
    }
    for (const [name, method] of Object.entries(component.methods)) page[name] = method.bind(page)
    for (const [name, getter] of Object.entries(component.computed)) {
        Object.defineProperty(page, name, { get: getter.bind(page) })
    }
    return { page, calls }
}

test('verification code accepts pasted digits and strips other characters', () => {
    const { page } = createRegistration()
    page.updateCode('12 34-5678')
    assert.equal(page.verificationCode, '123456')
    assert.equal(page.isCodeComplete, true)
    page.updateCode('12a')
    assert.equal(page.isCodeComplete, false)
})

test('sending trims email and prevents duplicate sends while pending or cooling down', async () => {
    let resolveSend
    let count = 0
    const { page } = createRegistration({ sendCode: () => { count++; return new Promise(resolve => { resolveSend = resolve }) } })
    page.email = ' user@example.com '
    const pending = page.handleSendCode()
    await page.handleSendCode()
    assert.equal(count, 1)
    resolveSend({ code: 200, message: 'success' })
    await pending
    assert.equal(page.email, 'user@example.com')
    assert.equal(page.codeSent, true)
    assert.equal(page.resendCountdown, 60)
    await page.handleSendCode()
    assert.equal(count, 1)
})

test('changing email clears code but preserves resend cooldown', () => {
    const { page } = createRegistration()
    page.codeSent = true
    page.verificationCode = '123456'
    page.resendCountdown = 40
    page.editEmail()
    assert.equal(page.codeSent, false)
    assert.equal(page.verificationCode, '')
    assert.equal(page.resendCountdown, 40)
})

test('registration requires a sent code and exactly six digits', async () => {
    const { page, calls } = createRegistration()
    page.email = 'user@example.com'
    page.verificationCode = '123456'
    await page.handleRegister()
    assert.equal(calls.register.length, 0)
    page.codeSent = true
    page.verificationCode = '12345'
    await page.handleRegister()
    assert.equal(calls.register.length, 0)
    page.verificationCode = '123456'
    await page.handleRegister()
    assert.equal(calls.register.length, 1)
    assert.equal(calls.register[0].get('useremail'), 'user@example.com')
    assert.equal(calls.register[0].get('code'), '123456')
    assert.equal(page.showDialog, true)
    await page.handleRegister()
    assert.equal(calls.register.length, 1)
})

test('leaving the page during sending does not start timers or update the step', async () => {
    let resolveSend
    const { page } = createRegistration({ sendCode: () => new Promise(resolve => { resolveSend = resolve }) })
    page.email = 'user@example.com'
    const pending = page.handleSendCode()
    page.disposed = true
    resolveSend({ code: 200, message: 'success' })
    await pending
    assert.equal(page.codeSent, false)
    assert.equal(page.resendCountdown, 0)
    assert.equal(page.sending, false)
})
