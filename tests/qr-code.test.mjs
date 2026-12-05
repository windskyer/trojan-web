import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const source = readFileSync(new URL('../src/components/QrCodeDialog/index.vue', import.meta.url), 'utf8')
    .split('<script>')[1].split('</script>')[0]
    .replace(/^import .*$/gm, '')
    .replace('export default', 'globalThis.component =')

function dialog({ failRender = false, failCopy = false, writeText } = {}) {
    const renders = []
    const copies = []
    const messages = []
    const events = []
    function QRCode(target, options) {
        if (failRender) throw new Error('Code too long')
        renders.push(options)
        target.innerHTML = 'generated-code'
    }
    QRCode.CorrectLevel = { M: 0 }
    const context = vm.createContext({
        QrCodeCard: {}, QRCode,
        navigator: { clipboard: { async writeText(value) {
            if (writeText) return writeText(value)
            if (failCopy) throw new Error('Permission denied')
            copies.push(value)
        } } },
    })
    vm.runInContext(source, context)
    const component = context.component
    const page = {
        ...component.data(),
        modelValue: true,
        value: 'trojan://demo@example.com:443#%E8%8A%82%E7%82%B9',
        $refs: { qrcode: { innerHTML: 'old-code' } },
        $nextTick: callback => callback(),
        $t: key => key,
        $message: { error: value => messages.push(value) },
        $emit: (...args) => events.push(args),
    }
    for (const [name, method] of Object.entries(component.methods)) page[name] = method.bind(page)
    return { page, component, renders, copies, messages, events }
}

test('QR generation preserves the complete link and includes a white quiet zone', () => {
    const { page, renders } = dialog()
    page.renderQRCode()
    assert.equal(renders.length, 1)
    assert.equal(renders[0].text, page.value)
    assert.equal(renders[0].quietZone, 16)
    assert.equal(renders[0].quietZoneColor, '#ffffff')
})

test('changing an open QR dialog replaces the old code and copied state', () => {
    const { page, component, renders } = dialog()
    page.renderQRCode()
    page.copied = true
    page.value = 'https://example.com/subscribe?token=demo%2Btoken'
    component.watch.value.call(page)
    assert.equal(renders.length, 2)
    assert.equal(renders[1].text, page.value)
    assert.equal(page.copied, false)
})

test('closed QR dialogs do not regenerate codes', () => {
    const { page, renders } = dialog()
    page.modelValue = false
    page.renderQRCode()
    assert.equal(renders.length, 0)
})

test('copy confirmation follows a successful clipboard write', async () => {
    const { page, copies } = dialog()
    await page.copyLink()
    assert.deepEqual(copies, [page.value])
    assert.equal(page.copied, true)
})

test('clipboard rejection shows an error without false confirmation', async () => {
    const { page, messages } = dialog({ failCopy: true })
    await page.copyLink()
    assert.equal(page.copied, false)
    assert.deepEqual(messages, ['user.info.copyFail'])
})

test('a pending copy never confirms a different link', async () => {
    let finishCopy
    const { page, component } = dialog({ writeText: () => new Promise(resolve => { finishCopy = resolve }) })
    const pending = page.copyLink()
    page.value = 'vless://another@example.com:443'
    component.watch.value.call(page)
    finishCopy()
    await pending
    assert.equal(page.copied, false)
})

test('QR rendering failures still allow the original link to be copied', async () => {
    const { page, copies } = dialog({ failRender: true })
    page.renderQRCode()
    assert.equal(page.renderError, true)
    assert.equal(page.$refs.qrcode.innerHTML, '')
    await page.copyLink()
    assert.deepEqual(copies, [page.value])
})

test('closing clears QR content and feedback before the next opening', () => {
    const { page, events } = dialog()
    page.copied = true
    page.renderError = true
    page.handleClosed()
    assert.equal(page.$refs.qrcode.innerHTML, '')
    assert.equal(page.copied, false)
    assert.equal(page.renderError, false)
    assert.deepEqual(events, [['closed']])
})

test('QR labels distinguish subscriptions from node protocols', () => {
    const { page, component } = dialog()
    assert.equal(component.computed.linkType.call(page), 'TROJAN')
    page.value = 'https://example.com/subscribe'
    assert.equal(component.computed.linkType.call(page), 'qrCode.subscription')
})
