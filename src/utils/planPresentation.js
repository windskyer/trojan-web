// Use structured plan fields for storefront copy. Legacy labels and descriptions
// may contain performance or third-party service claims that are not verified.
const durationNames = new Map([
    [7, 'shortTerm'],
    [30, 'monthly'],
    [90, 'quarterly'],
    [180, 'halfYear'],
    [365, 'annual'],
])

function nonnegativeNumber(value) {
    if (typeof value !== 'number' && typeof value !== 'string') return null
    if (typeof value === 'string' && !value.trim()) return null
    const number = Number(value)
    return Number.isFinite(number) && number >= 0 ? number : null
}

export function getPlanDisplayName(plan, t) {
    const days = nonnegativeNumber(plan?.duration_days)
    const name = durationNames.get(days)
    if (name) return t(`planPresentation.${name}`)
    if (Number.isInteger(days) && days > 0) {
        return t('planPresentation.durationName', { count: days })
    }
    return t('planPresentation.defaultName')
}

export function formatPlanAmount(price) {
    const value = nonnegativeNumber(price)
    return value === null ? '—' : value.toFixed(2)
}

export function formatPlanTraffic(traffic) {
    const value = nonnegativeNumber(traffic)
    return value === null ? '—' : `${value} GB`
}

export function formatPlanDuration(days, t) {
    const value = nonnegativeNumber(days)
    return Number.isInteger(value) && value > 0
        ? t('planPresentation.days', { count: value })
        : '—'
}

export function getPlanPaymentNote(plan, t) {
    const price = nonnegativeNumber(plan?.price)
    if (Number(plan?.duration_days) === 365 && price !== null) {
        return t('planPresentation.annualEquivalent', {
            price: (price / 12).toFixed(2),
        })
    }
    return t('planPresentation.oneTimePayment')
}
