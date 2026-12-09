import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

function loadComponent(path, globals) {
    let source = readFileSync(new URL(path, import.meta.url), 'utf8')
    if (source.includes('<script>')) source = source.split('<script>')[1].split('</script>')[0]
    source = source.replace(/^import[\s\S]*?from ['"][^'"]+['"];?\s*$/gm, '')
        .replace('export default', 'globalThis.component =')
    const context = vm.createContext(globals)
    vm.runInContext(source, context)
    return context.component
}

test('layout releases both resize listeners when unmounted', () => {
    const listeners = new Set()
    const window = {
        addEventListener(event, handler) { assert.equal(event, 'resize'); listeners.add(handler) },
        removeEventListener(event, handler) { assert.equal(event, 'resize'); listeners.delete(handler) },
    }
    const document = { body: { clientWidth: 800 } }
    const mixin = loadComponent('../src/views/layout/mixin/ResizeHandler.js', { window, document })
    const layout = loadComponent('../src/views/layout/index.vue', {
        window, document, AppMain: {}, Navbar: {}, Sidebar: {}, ResizeMixin: mixin,
    })
    const widths = []
    const page = { settingsStore: { setDialogWidth: width => widths.push(width) } }
    page.setDialogWidth = layout.methods.setDialogWidth.bind(page)
    page.$_resizeHandler = () => {}
    mixin.beforeMount.call(page)
    layout.mounted.call(page)
    assert.equal(listeners.size, 2)
    assert.deepEqual(widths, ['50%'])
    document.body.clientWidth = 400
    page.setDialogWidth()
    document.body.clientWidth = 1200
    page.setDialogWidth()
    assert.deepEqual(widths, ['50%', '80%', '25%'])
    mixin.beforeUnmount.call(page)
    layout.beforeUnmount.call(page)
    assert.equal(listeners.size, 0)
})

for (const fails of [false, true]) {
    test(`automatic domain update ${fails ? 'failure' : 'success'} preserves the user list and global request settings`, async () => {
        const calls = []
        const component = loadComponent('../src/views/user/index.vue', {
            QrCodeDialog: {}, FormData,
            window: { location: { hostname: 'panel.example.com' } },
            isValidIP: () => false,
            pageUserList: async () => ({ message: 'success', data: {
                pageData: { datalist: [{ Username: 'alice' }], total: 1 }, port: 443, domain: '',
            } }),
            setDomain: async (body, config) => {
                calls.push({ domain: body.get('domain'), silent: config.silent })
                if (fails) throw new Error('unavailable')
            },
        })
        const page = {
            currentPage: 1, pageSize: 10,
            settingsStore: {
                setNprogress() { assert.fail('must not change global progress settings') },
                setNoError() { assert.fail('must not change global error settings') },
            },
        }
        await component.methods.getUserList.call(page)
        assert.equal(page.dataList[0].Username, 'alice')
        assert.equal(page.totalUsers, 1)
        assert.equal(page.domain, 'panel.example.com')
        assert.deepEqual(calls, [{ domain: 'panel.example.com', silent: true }])
    })
}
