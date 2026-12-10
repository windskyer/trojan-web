import { getStatsForDate } from './visitStats'

export function dateKey(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function shiftDate(value, offset) {
    const [year, month, day] = value.split('-').map(Number)
    return dateKey(new Date(year, month - 1, day + offset, 12))
}

export function rangeDates(start, end, limit = 30) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(start || '') || !/^\d{4}-\d{2}-\d{2}$/.test(end || '') || start > end) return []
    if (shiftDate(start, 0) !== start || shiftDate(end, 0) !== end) return []
    const dates = []
    for (let day = start; day <= end; day = shiftDate(day, 1)) {
        dates.push(day)
        if (dates.length > limit) return []
    }
    return dates
}

export function presetRange(preset, today = dateKey()) {
    if (preset === 'yesterday') return [shiftDate(today, -1), shiftDate(today, -1)]
    const days = preset === 'month' ? 30 : preset === 'week' ? 7 : 1
    return [shiftDate(today, 1 - days), today]
}

export function analyticsServerDate(value) {
    const date = value?.serverDate || (typeof value?.generatedAt === 'string' ? value.generatedAt.slice(0, 10) : null)
    return rangeDates(date, date).length === 1 ? date : null
}

export function analyticsErrorReason(error) {
    const status = error?.status || error?.response?.status
    if (status === 401) return 'auth'
    if (status === 403) return 'forbidden'
    if (status === 400) return 'dateRange'
    if (status >= 500) return 'server'
    if (error?.code === 'ECONNABORTED' || error?.code === 'ETIMEDOUT') return 'timeout'
    if (error?.code === 'ANALYTICS_INVALID_RESPONSE') return 'invalidResponse'
    return 'network'
}

export function count(value) {
    const number = Number(value)
    return Number.isFinite(number) && number >= 0 ? number : 0
}

export function buckets(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
    return Object.fromEntries(Object.entries(value).map(([key, number]) => [key, count(number)]))
}

export function emptyVisits() {
    return { totalPageViews: 0, uniqueVisitors: 0, newVisitors: 0, returningVisitors: 0, pageViews: {}, hourly: {}, devices: {}, browsers: {}, os: {}, referrers: {} }
}

export function normalizeVisits(value) {
    const visits = emptyVisits()
    for (const field of ['pageViews', 'hourly', 'devices', 'browsers', 'os', 'referrers']) visits[field] = buckets(value?.[field])
    for (const field of ['totalPageViews', 'uniqueVisitors', 'newVisitors', 'returningVisitors']) visits[field] = count(value?.[field])
    return visits
}

export function isAnalyticsOverview(value, start, end) {
    const isCount = number => typeof number === 'number' && Number.isFinite(number) && number >= 0
    const isMap = map => map && typeof map === 'object' && !Array.isArray(map) && Object.values(map).every(isCount)
    const dates = rangeDates(start, end)
    if (!value || value.start !== start || value.end !== end || !dates.length) return false
    for (const visits of [value.visits, value.previous]) {
        if (!visits || !['totalPageViews', 'uniqueVisitors', 'newVisitors', 'returningVisitors'].every(key => isCount(visits[key]))) return false
        if (!['pageViews', 'hourly', 'devices', 'browsers', 'os', 'referrers'].every(key => isMap(visits[key]))) return false
    }
    if (!Array.isArray(value.trend) || value.trend.length !== dates.length || !value.trend.every((day, index) => day.date === dates[index] && isCount(day.pageViews) && isCount(day.uniqueVisitors))) return false
    const business = value.business
    return !!business && ['total', 'newUsers', 'active', 'expired', 'expiring', 'exhausted', 'upload', 'download'].every(key => isCount(business.users?.[key])) && isCount(business.orders?.total) && isMap(business.orders?.statuses) && isCount(business.planCount) && Array.isArray(business.plans)
}

function localSummary(dates, readDate) {
    const summary = emptyVisits()
    const visitors = new Set()
    let recordedDays = 0
    for (const date of dates) {
        const day = readDate(date)
        if (day.recorded) recordedDays++
        for (const visitor of day.visitors || []) visitors.add(visitor)
        summary.newVisitors += count(day.newVisitors)
        for (const field of ['pageViews', 'hourly', 'devices', 'browsers', 'os', 'referrers']) {
            for (const [key, value] of Object.entries(buckets(day[field]))) {
                const safeKey = field === 'pageViews' && key.startsWith('/pay/') ? '/pay/:email' : key
                summary[field][safeKey] = (summary[field][safeKey] || 0) + value
            }
        }
    }
    summary.totalPageViews = Object.values(summary.pageViews).reduce((sum, value) => sum + value, 0)
    summary.uniqueVisitors = visitors.size
    summary.newVisitors = Math.min(summary.uniqueVisitors, summary.newVisitors)
    summary.returningVisitors = summary.uniqueVisitors - summary.newVisitors
    return { summary, recordedDays }
}

export function localOverview(start, end, readDate = getStatsForDate) {
    const dates = rangeDates(start, end)
    if (!dates.length) throw Error('Invalid date range')
    const previousStart = shiftDate(start, -dates.length)
    const previousEnd = shiftDate(start, -1)
    const current = localSummary(dates, readDate)
    const previous = localSummary(rangeDates(previousStart, previousEnd), readDate)
    return {
        start, end, previousStart, previousEnd, visits: current.summary, previous: previous.summary,
        comparisonAvailable: previous.recordedDays === dates.length,
        recordedDays: current.recordedDays,
        trend: dates.map(date => { const { summary } = localSummary([date], readDate); return { date, pageViews: summary.totalPageViews, uniqueVisitors: summary.uniqueVisitors } }),
    }
}

export function changePercent(current, previous) {
    if (previous === 0) return current === 0 ? 0 : null
    return Math.round(((current - previous) / previous) * 1000) / 10
}

export function distribution(value) {
    const entries = Object.entries(buckets(value))
    const total = entries.reduce((sum, [, amount]) => sum + amount, 0)
    return entries.map(([name, amount]) => ({ name, count: amount, share: total ? Math.round(amount / total * 1000) / 10 : 0 }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

export function peakHour(hourly) {
    const rows = Object.entries(buckets(hourly)).filter(([hour, value]) => /^\d+$/.test(hour) && Number(hour) < 24 && value > 0)
        .sort((a, b) => b[1] - a[1] || Number(a[0]) - Number(b[0]))
    return rows.length ? Number(rows[0][0]) : null
}

// CSV only contains aggregate figures. Quoting also neutralizes spreadsheet formulas.
export function csvText(rows) {
    return '\uFEFF' + rows.map(row => row.map(value => {
        let text = value == null ? '' : String(value)
        if (typeof value === 'string' && /^[\s]*[=+@-]/.test(text)) text = "'" + text
        return `"${text.replaceAll('"', '""')}"`
    }).join(',')).join('\r\n')
}

export function overviewCsvRows(overview, source, business) {
    const rows = [['section', 'metric', 'value', 'period'], ['scope', 'source', source, `${overview.start} / ${overview.end}`]]
    rows.push(['scope', 'audience', source === 'site' ? 'distinct visitors within each category' : 'sum of daily unique visitors', 'selected range'])
    rows.push(['visits', 'viewsPerVisitor', overview.visits.uniqueVisitors ? overview.visits.totalPageViews / overview.visits.uniqueVisitors : null, 'selected range'])
    rows.push(['visits', 'returningSharePercent', overview.visits.uniqueVisitors ? overview.visits.returningVisitors / overview.visits.uniqueVisitors * 100 : null, 'selected range'])
    rows.push(['visits', 'peakHour', peakHour(overview.visits.hourly), 'selected range'])
    for (const field of ['users', 'orders', 'plans']) rows.push(['availability', field, business?.[field] ? 'available' : 'unavailable', 'server data'])
    for (const field of ['totalPageViews', 'uniqueVisitors', 'newVisitors', 'returningVisitors']) {
        rows.push(['visits', field, overview.visits[field], `${overview.start} / ${overview.end}`])
        rows.push(['previous', field, overview.comparisonAvailable === false ? null : overview.previous[field], `${overview.previousStart} / ${overview.previousEnd}`])
    }
    for (const day of overview.trend) for (const metric of ['pageViews', 'uniqueVisitors']) rows.push(['daily', metric, day[metric], day.date])
    for (const field of ['pageViews', 'hourly', 'devices', 'browsers', 'os', 'referrers']) {
        for (const [key, value] of Object.entries(overview.visits[field])) rows.push([field, key, value, `${overview.start} / ${overview.end}`])
    }
    if (business?.users) for (const [key, value] of Object.entries(business.users)) rows.push(['users', key, value, key === 'newUsers' ? `${overview.start} / ${overview.end}` : 'current snapshot'])
    if (business?.orders) {
        rows.push(['orders', 'total', business.orders.total, 'created in selected range; current status'])
        for (const [key, value] of Object.entries(business.orders.statuses)) rows.push(['orders', key, value, `${overview.start} / ${overview.end}`])
    }
    for (const plan of business?.plans || []) {
        rows.push(['plans', `${plan.duration_days} days / ${plan.total_data_gb} GB: current price`, plan.price, 'current catalogue'])
        if (plan.orders != null) rows.push(['plans', `${plan.id}: orders`, plan.orders, `${overview.start} / ${overview.end}`], ['plans', `${plan.id}: delivered`, plan.delivered, `${overview.start} / ${overview.end}`])
    }
    return rows
}
