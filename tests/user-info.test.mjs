import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const source = readFileSync(new URL('../src/views/user/info.vue', import.meta.url), 'utf8')
    .split('<script>')[1].split('</script>')[0]
    .replace(/^import[\s\S]*?from ['"][^'"]+['"];?\s*$/gm, '')
    .replace('import.meta.env.BASE_URL', "'/'")
    .replace('export default', 'globalThis.component =')
const context = vm.createContext({ CopyDocument: {}, Grid: {}, Key: {}, LinkIcon: {}, QrCodeDialog: {}, QrCodeCard: {} })
vm.runInContext(source, context)
const { computed } = context.component

function usage(usedBytes, totalBytes) {
    const page = { user: { usedBytes, totalBytes } }
    return {
        percent: computed.usedPercent.call(page),
        remaining: computed.remainBytes.call(page),
    }
}

test('profile usage retains fractional percentages', () => {
    assert.equal(usage(7.3, 880).percent.toFixed(1), '0.8')
})

test('profile usage handles an exceeded quota without a negative remainder', () => {
    const result = usage(125, 100)
    assert.equal(result.percent, 125)
    assert.equal(result.remaining, 0)
})

test('profile percentage stays finite and nonnegative for invalid or missing quotas', () => {
    for (const [used, total] of [[0, 0], [100, 0], [100, -1], [-10, 100], [NaN, 100], [Infinity, 100], [10, Infinity]]) {
        assert.equal(usage(used, total).percent, 0)
    }
})
