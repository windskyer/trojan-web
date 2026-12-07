import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createI18n } from 'vue-i18n'

async function loadModule(path) {
    const source = readFileSync(new URL(path, import.meta.url), 'utf8')
    return import(`data:text/javascript,${encodeURIComponent(source)}`)
}

const {
    getPlanDisplayName,
    formatPlanAmount,
    formatPlanTraffic,
    formatPlanDuration,
    getPlanPaymentNote,
} = await loadModule('../src/utils/planPresentation.js')
const { default: zh } = await loadModule('../src/lang/zh.js')
const { default: en } = await loadModule('../src/lang/en.js')

function translate(locale) {
    return createI18n({ legacy: false, locale, messages: { zh, en } }).global.t
}

test('all five tiers use factual, translated names without replaying backend marketing claims', () => {
    const names = {
        zh: ['短期套餐', '月度套餐', '季度套餐', '半年套餐', '年度套餐'],
        en: ['Short-term Plan', 'Monthly Plan', 'Quarterly Plan', 'Half-year Plan', 'Annual Plan'],
    }
    for (const locale of ['zh', 'en']) {
        const t = translate(locale)
        for (const [index, days] of [7, 30, 90, 180, 365].entries()) {
            const plan = Object.freeze({
                name: `legacy-order-id-${index}`,
                label: '全平台 AI 解锁 8K 秒开',
                label_en: 'Guaranteed access to every AI platform',
                description: '月均仅 4.99',
                duration_days: String(days),
                price: 29.99,
                total_data_gb: 150,
            })
            assert.equal(getPlanDisplayName(plan, t), names[locale][index])
            assert.equal(plan.name, `legacy-order-id-${index}`)
            assert.equal(plan.price, 29.99)
            assert.equal(plan.total_data_gb, 150)
        }
    }
})

test('unrecognized durations stay accurate and malformed durations do not acquire a tier', () => {
    const t = translate('zh')
    assert.equal(getPlanDisplayName({ duration_days: 45 }, t), '45 天套餐')
    assert.equal(formatPlanDuration('365', t), '365 天')
    for (const days of [undefined, null, '', false, -1, 0, 1.5, Infinity]) {
        assert.equal(getPlanDisplayName({ duration_days: days }, t), '节点套餐')
        assert.equal(formatPlanDuration(days, t), '—')
    }
})

test('annual equivalent is computed from the actual price and still requires full payment', () => {
    const t = translate('zh')
    assert.equal(getPlanPaymentNote({ duration_days: 365, price: 199.99 }, t),
        '按 12 个月折算约 ¥16.67/月，全年费用一次支付')
    assert.equal(getPlanPaymentNote({ duration_days: 365, price: 239.88 }, t),
        '按 12 个月折算约 ¥19.99/月，全年费用一次支付')
    assert.equal(getPlanPaymentNote({ duration_days: 30, price: 29.99 }, t), '一次性支付')
    assert.equal(getPlanPaymentNote({ duration_days: 365, price: null }, t), '一次性支付')
})

test('invalid prices never become a misleading free offer and GB quotas retain their source values', () => {
    assert.equal(formatPlanAmount('29.99'), '29.99')
    assert.equal(formatPlanAmount(0), '0.00')
    assert.equal(formatPlanTraffic(1200), '1200 GB')
    assert.equal(formatPlanTraffic('3000.00'), '3000 GB')
    assert.equal(formatPlanTraffic(30.5), '30.5 GB')
    for (const value of [undefined, null, '', ' ', true, -1, NaN, Infinity]) {
        assert.equal(formatPlanAmount(value), '—')
        assert.equal(formatPlanTraffic(value), '—')
    }
})

test('purchase information in both languages discloses one allowance for the entire validity period and excludes AI entitlements', () => {
    const zhText = zh.planPresentation
    const enText = en.planPresentation
    assert.match(zhText.trafficRule, /整个有效期内共用.*不按月重置/)
    assert.match(zhText.serviceScope, /不包含.*账号、会员或 API/)
    assert.match(enText.trafficRule, /entire validity period.*does not reset monthly/)
    assert.match(enText.serviceScope, /not included/)
})
