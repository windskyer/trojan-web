import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

function createPage(file, mocks = {}) {
    const source = readFileSync(new URL(`../src/views/login/${file}.vue`, import.meta.url), 'utf8')
        .split('<script>')[1].split('</script>')[0]
        .replace(/^import .*$/gm, '').replace('export default', 'globalThis.component =')
    const context = vm.createContext({ BrandLogo: {}, FormData, btoa, setTimeout: () => 1, clearTimeout() {}, ...mocks })
    vm.runInContext(source, context)
    const component = context.component
    const page = { ...component.data(), $t: key => key, $message: { success() {}, warning() {}, error() {} } }
    for (const [key, method] of Object.entries(component.methods)) page[key] = method.bind(page)
    for (const [key, getter] of Object.entries(component.computed)) Object.defineProperty(page, key, { get: getter.bind(page) })
    return page
}

test('reset email is trimmed and success is retained until the dialog closes', async () => {
    let submitted
    const page = createPage('login', { sendResetPasswordLink: async body => { submitted = body; return { message: 'success' } } })
    page.forgotEmail = ' user@example.com '
    page.forgotDialogVisible = true
    await page.handleForgotPassword()
    assert.equal(submitted.get('email'), 'user@example.com')
    assert.equal(page.forgotSent, true)
    assert.equal(page.forgotDialogVisible, true)
    page.resetForgotDialog()
    assert.equal(page.forgotSent, false)
    assert.equal(page.forgotEmail, '')
})

test('pending or already successful recovery requests cannot be submitted again', async () => {
    let count = 0
    const page = createPage('login', { sendResetPasswordLink: async () => { count++; return { message: 'success' } } })
    page.forgotEmail = 'user@example.com'
    page.forgotLoading = true
    await page.handleForgotPassword()
    assert.equal(count, 0)
    page.forgotLoading = false
    await page.handleForgotPassword()
    await page.handleForgotPassword()
    assert.equal(count, 1)
})

test('password reset guards invalid tokens and mismatched passwords', async () => {
    let count = 0
    const page = createPage('reset-password', { resetPasswordByToken: async () => { count++; return { message: 'success' } } })
    page.form = { password: 'ValidPass123', confirmPassword: 'OtherPass123' }
    await page.handleSubmit()
    assert.equal(count, 0)
    page.form.confirmPassword = page.form.password
    page.tokenInvalid = true
    await page.handleSubmit()
    assert.equal(count, 0)
})

test('successful reset preserves API encoding and clears passwords', async () => {
    let submitted
    const page = createPage('reset-password', { resetPasswordByToken: async body => { submitted = body; return { message: 'success' } } })
    page.token = 'test-token'
    page.form = { password: 'ValidPass123', confirmPassword: 'ValidPass123' }
    await page.handleSubmit()
    assert.equal(submitted.get('token'), 'test-token')
    assert.equal(submitted.get('password'), btoa('ValidPass123'))
    assert.equal(page.completed, true)
    assert.equal(page.form.password, '')
    assert.equal(page.form.confirmPassword, '')
    assert.equal(page.loading, false)
})
