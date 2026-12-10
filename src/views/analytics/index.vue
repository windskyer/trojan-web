<template>
    <div class="analytics-page workspace-page" :aria-busy="loading">
        <div class="analytics-toolbar">
            <div class="source-switch" :aria-label="$t('analytics.dataSource')"><button v-for="item in ['site', 'local']" :key="item" type="button" :aria-pressed="source === item" @click="selectSource(item)">{{ $t('analytics.' + item) }}</button></div>
            <div class="toolbar-actions">
                <el-button :loading="loading" @click="loadStats">{{ $t('analytics.refresh') }}</el-button>
                <el-button :disabled="!overview || loading" @click="exportCsv">{{ $t('analytics.exportCsv') }}</el-button>
                <el-button type="primary" :loading="sending" :disabled="loading || !overview" :title="$t('analytics.reportDateHint', { date: overview?.end || selectedDates?.[1] || '' })" @click="sendReport">{{ $t('analytics.sendReportFor', { date: overview?.end || selectedDates?.[1] || '' }) }}</el-button>
            </div>
        </div>
        <div class="date-toolbar">
            <div class="range-presets"><button v-for="preset in ['today', 'yesterday', 'week', 'month']" :key="preset" type="button" :aria-pressed="rangePreset === preset" @click="selectPreset(preset)">{{ $t('analytics.' + preset) }}</button></div>
            <el-date-picker v-model="selectedDates" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :start-placeholder="$t('analytics.startDate')" :end-placeholder="$t('analytics.endDate')" :aria-label="$t('analytics.selectRange')" :disabled-date="disableFuture" :clearable="false" @change="selectCustomRange" />
        </div>
        <div v-if="loadError" class="notice error-notice" role="alert">{{ $t(overview ? 'analytics.refreshFailed' : 'analytics.loadFailed') }} <button type="button" @click="loadStats">{{ $t('analytics.retry') }}</button><div>{{ $t('analytics.error_' + (errorReason === 'dateRange' && serverDate ? 'dateRangeKnown' : errorReason), { date: serverDate }) }}</div></div>
        <div v-if="missingBackend" class="notice warning-notice" role="status">{{ $t('analytics.backendRequired') }}</div>
        <template v-if="overview">
            <p class="data-scope">{{ $t(actualSource === 'site' ? 'analytics.siteScope' : 'analytics.localScope') }} <span v-if="actualSource === 'site'">{{ $t('analytics.serverTimezone', { timezone: overview.timezone }) }} <span v-if="serverDate">{{ $t('analytics.serverCalendar', { date: serverDate }) }}</span></span></p>
            <div class="period-heading"><h2>{{ $t('analytics.visitOverview') }}</h2><span>{{ overview.start }} — {{ overview.end }}</span></div>
            <p class="comparison-note">{{ $t('analytics.comparedWith') }} {{ overview.previousStart }} — {{ overview.previousEnd }} <span v-if="actualSource === 'local'">· {{ $t('analytics.localRetention') }}</span></p>
            <div class="metric-grid">
                <article v-for="metric in visitMetrics" :key="metric.key" class="metric-card"><span class="metric-label">{{ metric.label }}</span><strong>{{ metric.value.toLocaleString() }}</strong><small :class="metric.delta > 0 ? 'increase' : metric.delta < 0 ? 'decrease' : ''">{{ metric.comparison }}</small></article>
            </div>
            <div class="insight-grid">
                <article class="insight-card"><span>{{ $t('analytics.viewsPerVisitor') }}</span><strong>{{ visits.uniqueVisitors ? (visits.totalPageViews / visits.uniqueVisitors).toFixed(2) : '—' }}</strong><small>{{ $t('analytics.viewsPerVisitorHint') }}</small></article>
                <article class="insight-card"><span>{{ $t('analytics.returnRate') }}</span><strong>{{ visits.uniqueVisitors ? (visits.returningVisitors / visits.uniqueVisitors * 100).toFixed(1) + '%' : '—' }}</strong><small>{{ $t('analytics.returnRateHint') }}</small></article>
                <article class="insight-card"><span>{{ $t('analytics.peakHour') }}</span><strong>{{ peakLabel }}</strong><small>{{ $t('analytics.peakHourHint') }}</small></article>
            </div>
            <section class="analytics-card">
                <div class="card-heading"><h2>{{ $t('analytics.rangeTrend') }}</h2><div class="legend"><span class="pv-dot"></span>{{ $t('analytics.pageViews') }} <span class="uv-dot"></span>{{ $t('analytics.uniqueVisitors') }}</div></div>
                <p v-if="!visits.totalPageViews" class="empty-tip">{{ $t('analytics.noData') }}</p>
                <div v-else class="chart-scroll"><div class="trend-chart" :style="{ minWidth: Math.max(320, overview.trend.length * 36) + 'px' }">
                    <div v-for="day in overview.trend" :key="day.date" class="trend-column" tabindex="0" :aria-label="dayLabel(day)" :title="dayLabel(day)"><span class="chart-value">{{ day.pageViews }}</span><div class="trend-bars"><div class="trend-bar pv-bar" :style="{ height: barHeight(day.pageViews, trendMaximum) + 'px' }"></div><div class="trend-bar uv-bar" :style="{ height: barHeight(day.uniqueVisitors, trendMaximum) + 'px' }"></div></div><span class="chart-label">{{ day.date.slice(5) }}</span></div>
                </div></div>
            </section>
            <div class="analytics-columns">
                <section class="analytics-card">
                    <div class="card-heading"><h2>{{ $t('analytics.topPages') }}</h2><span>{{ $t('analytics.countAndShare') }}</span></div>
                    <p v-if="!topPages.length" class="empty-tip">{{ $t('analytics.noData') }}</p>
                    <div v-for="(item, index) in topPages" :key="item.name" class="breakdown-row"><div><span class="rank">{{ index + 1 }}</span><span class="page-path" :title="item.name">{{ item.name }}</span><strong>{{ item.count.toLocaleString() }}</strong><small>{{ item.share }}%</small></div><div class="bar-track"><div :style="{ width: item.share + '%' }"></div></div></div>
                </section>
                <section class="analytics-card">
                    <div class="card-heading"><h2>{{ $t('analytics.hourlyDistribution') }}</h2></div>
                    <p v-if="!visits.totalPageViews" class="empty-tip">{{ $t('analytics.noData') }}</p>
                    <div v-else class="chart-scroll"><div class="hourly-chart"><div v-for="hour in 24" :key="hour" class="hour-column" tabindex="0" :aria-label="hourLabel(hour - 1)" :title="hourLabel(hour - 1)"><div class="hour-bar" :style="{ height: barHeight(visits.hourly[hour - 1] || 0, hourlyMaximum) + 'px' }"></div><span class="chart-label">{{ (hour - 1) % 4 === 0 ? (hour - 1) + 'h' : '' }}</span></div></div></div>
                </section>
            </div>
            <p class="comparison-note">{{ $t(actualSource === 'site' ? 'analytics.audienceHint' : 'analytics.localAudienceHint') }}</p>
            <div class="audience-grid">
                <section v-for="group in audienceGroups" :key="group.key" class="analytics-card"><div class="card-heading"><h2>{{ group.label }}</h2><span>{{ $t('analytics.countAndShare') }}</span></div><p v-if="!group.rows.length" class="empty-tip">{{ $t('analytics.noData') }}</p><div v-for="item in group.rows" :key="item.name" class="breakdown-row"><div><span class="audience-name" :title="item.name">{{ categoryName(group.key, item.name) }}</span><strong>{{ item.count.toLocaleString() }}</strong><small>{{ item.share }}%</small></div><div class="bar-track"><div :style="{ width: item.share + '%' }"></div></div></div></section>
            </div>
            <div class="period-heading business-heading"><h2>{{ $t('analytics.businessOverview') }}</h2><span>{{ $t('analytics.serverData') }}</span></div>
            <p class="comparison-note">{{ $t('analytics.businessScope') }}</p>
            <div v-if="!business?.users" class="notice" role="status">{{ $t('analytics.businessUnavailable') }}</div>
            <div v-else class="metric-grid business-metrics"><article v-for="metric in businessMetrics" :key="metric.key" class="metric-card"><span class="metric-label">{{ metric.label }}</span><strong>{{ metric.value }}</strong><small>{{ metric.hint }}</small></article></div>
            <div class="analytics-columns">
                <section class="analytics-card"><div class="card-heading"><h2>{{ $t('analytics.orders') }}</h2><strong>{{ business?.orders ? business.orders.total.toLocaleString() : '—' }}</strong></div><p class="section-hint">{{ $t('analytics.orderScope') }}</p><p v-if="!business?.orders" class="empty-tip">{{ $t('analytics.orderUnavailable') }}</p><p v-else-if="!business.orders.total" class="empty-tip">{{ $t('analytics.noOrders') }}</p><div v-for="item in orderStatuses" :key="item.name" class="breakdown-row"><div><span>{{ orderStatusName(item.name) }}</span><strong>{{ item.count.toLocaleString() }}</strong><small>{{ item.share }}%</small></div><div class="bar-track"><div :style="{ width: item.share + '%' }"></div></div></div></section>
                <section class="analytics-card"><div class="card-heading"><h2>{{ $t('analytics.traffic') }}</h2></div><p class="section-hint">{{ $t('analytics.trafficScope') }}</p><dl class="traffic-list"><div v-for="metric in trafficMetrics" :key="metric.key"><dt>{{ metric.label }}</dt><dd>{{ metric.value }}</dd></div></dl></section>
            </div>
            <section class="analytics-card"><div class="card-heading"><h2>{{ $t('analytics.planSales') }}</h2><span>{{ $t('analytics.availablePlans') }}: {{ business?.planCount ?? '—' }}</span></div><p class="section-hint">{{ $t('analytics.planScope') }}</p><p v-if="!business?.plans?.length" class="empty-tip">{{ $t(business?.plans ? 'analytics.noPlans' : 'analytics.businessUnavailable') }}</p><div v-else class="table-scroll"><table><thead><tr><th>{{ $t('analytics.plan') }}</th><th>{{ $t('analytics.planTraffic') }}</th><th>{{ $t('analytics.currentPrice') }}</th><th>{{ $t('analytics.orders') }}</th><th>{{ $t('analytics.delivered') }}</th></tr></thead><tbody><tr v-for="plan in business.plans" :key="plan.id || plan.name"><td>{{ planName(plan) }} <small v-if="plan.available === false">{{ $t('analytics.retired') }}</small></td><td>{{ planTraffic(plan.total_data_gb) }}</td><td>¥{{ planAmount(plan.price) }}</td><td>{{ plan.orders ?? '—' }}</td><td>{{ plan.delivered ?? '—' }}</td></tr></tbody></table></div></section>
            <p class="updated-note">{{ $t('analytics.updatedAt') }} {{ updatedLabel }} · {{ $t('analytics.reportDateHint', { date: overview.end }) }}</p>
        </template>
        <div v-else-if="loading" class="empty-tip" role="status">{{ $t('analytics.loading') }}</div>
    </div>
</template>

<script>
import { analyticsOverview, triggerDailyReport } from '@/api/analytics'
import { userTotal } from '@/api/user'
import { planList } from '@/api/plan'
import { readableBytes } from '@/utils/common'
import { dateKey, rangeDates, presetRange, analyticsServerDate, analyticsErrorReason, localOverview, normalizeVisits, isAnalyticsOverview, changePercent, distribution, peakHour, csvText, overviewCsvRows } from '@/utils/analytics'
import { getPlanDisplayName, formatPlanAmount, formatPlanTraffic } from '@/utils/planPresentation'

export default {
    name: 'AnalyticsIndex',
    data() {
        return { source: 'site', actualSource: 'site', selectedDates: presetRange('week'), rangePreset: 'week', serverDate: '', overview: null, business: null, loading: false, sending: false, loadError: false, errorReason: 'network', missingBackend: false, updatedAt: null, requestId: 0, disposed: false, controller: null }
    },
    computed: {
        referenceToday() { return this.source === 'site' && this.serverDate ? this.serverDate : dateKey() },
        visits() { return this.overview.visits },
        visitMetrics() {
            return ['totalPageViews', 'uniqueVisitors', 'newVisitors', 'returningVisitors'].map(key => {
                const delta = changePercent(this.visits[key], this.overview.previous[key])
                const comparison = this.overview.comparisonAvailable === false ? this.$t('analytics.missingComparison') : delta === null ? this.$t('analytics.zeroBaseline') : this.$t('analytics.change', { value: (delta > 0 ? '+' : '') + delta.toFixed(1) + '%' })
                return { key, label: this.$t('analytics.' + (key === 'totalPageViews' ? 'pageViews' : key)), value: this.visits[key], delta, comparison }
            })
        },
        topPages() { return distribution(this.visits.pageViews).slice(0, 10) },
        audienceGroups() { return ['devices', 'browsers', 'os', 'referrers'].map(key => ({ key, label: this.$t('analytics.' + key), rows: distribution(this.visits[key]) })) },
        trendMaximum() { return Math.max(1, ...this.overview.trend.flatMap(day => [day.pageViews, day.uniqueVisitors])) },
        hourlyMaximum() { return Math.max(1, ...Object.values(this.visits.hourly)) },
        peakLabel() { const hour = peakHour(this.visits.hourly); return hour === null ? '—' : `${String(hour).padStart(2, '0')}:00 — ${String(hour + 1).padStart(2, '0')}:00` },
        orderStatuses() { return distribution(this.business?.orders?.statuses) },
        businessMetrics() {
            const users = this.business.users
            return ['total', 'newUsers', 'active', 'expired', 'expiring', 'exhausted'].map(key => ({ key, label: this.$t('analytics.user_' + key), value: users[key] == null ? '—' : Number(users[key]).toLocaleString(), hint: this.$t('analytics.' + (key === 'newUsers' ? 'selectedRange' : key === 'active' ? 'activeHint' : key === 'expiring' ? 'expiringHint' : 'currentSnapshot')) }))
        },
        trafficMetrics() {
            const users = this.business?.users
            return ['upload', 'download', 'total'].map(key => ({ key, label: this.$t('analytics.traffic_' + key), value: users ? readableBytes(key === 'total' ? Number(users.upload) + Number(users.download) : Number(users[key])) : '—' }))
        },
        updatedLabel() { return this.updatedAt ? new Date(this.updatedAt).toLocaleString(this.$i18n.locale === 'zh' ? 'zh-CN' : 'en-US') : '—' },
    },
    created() { this.loadStats() },
    beforeUnmount() { this.disposed = true; this.requestId++; this.controller?.abort() },
    methods: {
        selectSource(source) { if (this.source === source) return; this.source = source; if (this.rangePreset) this.selectedDates = presetRange(this.rangePreset, this.referenceToday); this.loadStats() },
        selectPreset(preset) { this.rangePreset = preset; this.selectedDates = presetRange(preset, this.referenceToday); this.loadStats() },
        selectCustomRange() { this.rangePreset = ''; this.loadStats() },
        disableFuture(date) { return dateKey(date) > this.referenceToday },
        async fetchSiteOverview(start, end, preset, signal) {
            // Older servers ignore presets but include generatedAt. Realign once
            // when their successful response reveals a different server date.
            for (let attempt = 0; attempt < 2; attempt++) {
                const result = await analyticsOverview(start, end, { preset, signal })
                const today = analyticsServerDate(result?.data)
                const expected = preset && today ? presetRange(preset, today) : [start, end]
                if (result?.message === 'success' && result?.code === 200 && isAnalyticsOverview(result.data, ...expected)) return result.data
                if (attempt === 0 && preset && today && (start !== expected[0] || end !== expected[1])) { [start, end] = expected; continue }
                const error = new Error('Invalid analytics response')
                error.code = 'ANALYTICS_INVALID_RESPONSE'
                throw error
            }
        },
        async legacyBusiness(signal) {
            const results = await Promise.allSettled([userTotal({ silent: true, signal }), planList({ silent: true, signal })])
            const business = {}
            const users = results[0].status === 'fulfilled' ? results[0].value : null
            const plans = results[1].status === 'fulfilled' ? results[1].value : null
            if (users?.message === 'success' && users.data && ['total', 'upload', 'download'].every(key => Number.isFinite(Number(users.data[key])))) business.users = users.data
            if (plans?.message === 'success' && Array.isArray(plans.data)) { business.plans = plans.data; business.planCount = plans.data.length }
            return business
        },
        async loadStats() {
            const preset = this.source === 'site' ? this.rangePreset : ''
            if (!this.selectedDates || !rangeDates(...this.selectedDates).length || (!preset && this.selectedDates[1] > this.referenceToday)) { this.$message.error(this.$t('analytics.rangeLimit')); return }
            this.controller?.abort()
            const controller = new AbortController()
            this.controller = controller
            const requestId = ++this.requestId
            let [start, end] = this.selectedDates
            const requestedSource = this.source
            this.loading = true
            this.loadError = false
            try {
                let overview, business, actualSource = requestedSource, missingBackend = false
                if (requestedSource === 'site') {
                    try {
                        const data = await this.fetchSiteOverview(start, end, preset, controller.signal)
                        overview = { ...data, visits: normalizeVisits(data.visits), previous: normalizeVisits(data.previous) }
                        business = overview.business
                    } catch (error) {
                        if (![404, 405, 501].includes(error?.status || error?.response?.status)) throw error
                        actualSource = 'local'
                        missingBackend = true
                    }
                }
                if (actualSource === 'local') { if (this.rangePreset) [start, end] = presetRange(this.rangePreset); overview = localOverview(start, end); business = await this.legacyBusiness(controller.signal) }
                if (this.disposed || requestId !== this.requestId) return
                this.overview = overview
                if (actualSource === 'site') this.serverDate = analyticsServerDate(overview) || this.serverDate
                this.selectedDates = [overview.start, overview.end]
                this.business = business
                this.actualSource = actualSource
                this.missingBackend = missingBackend
                this.updatedAt = Date.now()
            } catch (error) {
                if (!this.disposed && requestId === this.requestId) {
                    const today = analyticsServerDate(error?.data || error?.response?.data)
                    if (today) this.serverDate = today
                    this.errorReason = analyticsErrorReason(error)
                    this.loadError = true
                }
            }
            finally { if (!this.disposed && requestId === this.requestId) this.loading = false }
        },
        barHeight(value, maximum) { return Math.round(Math.min(1, Math.max(0, value / maximum)) * 130) },
        dayLabel(day) { return `${day.date}: ${this.$t('analytics.pageViews')} ${day.pageViews}, ${this.$t('analytics.uniqueVisitors')} ${day.uniqueVisitors}` },
        hourLabel(hour) { return `${hour}:00: ${this.visits.hourly[hour] || 0} ${this.$t('analytics.pageViews')}` },
        categoryName(group, name) { if (name === 'unknown') return this.$t('analytics.unknown'); if (name === 'direct') return this.$t('analytics.direct'); return group === 'devices' && ['desktop', 'mobile', 'tablet'].includes(name) ? this.$t('analytics.device.' + name) : name },
        orderStatusName(name) { return ['pending', 'paid', 'success', 'fail', 'expired', 'refunded'].includes(name) ? this.$t('analytics.status_' + name) : this.$t('analytics.unknown') },
        planName(plan) { return getPlanDisplayName(plan, this.$t) },
        planAmount: formatPlanAmount,
        planTraffic: formatPlanTraffic,
        exportCsv() {
            if (!this.overview || this.loading) return
            const blob = new Blob([csvText(overviewCsvRows(this.overview, this.actualSource, this.business))], { type: 'text/csv;charset=utf-8;' })
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            link.href = url; link.download = `analytics-${this.actualSource}-${this.overview.start}-${this.overview.end}.csv`
            document.body.appendChild(link); link.click(); link.remove()
            setTimeout(() => URL.revokeObjectURL(url), 1000)
        },
        async sendReport() {
            if (this.sending || !this.overview || this.loading) return
            const date = this.overview.end
            this.sending = true
            try {
                const result = await triggerDailyReport(date)
                if (result?.message !== 'success' || result?.code !== 200) throw Error('Report failed')
                if (!this.disposed) this.$message.success(this.$t('analytics.reportSent'))
            } catch { if (!this.disposed) this.$message.error(this.$t('analytics.reportFailed')) }
            finally { if (!this.disposed) this.sending = false }
        },
    },
}
</script>

<style scoped>
.analytics-page { color: var(--el-text-color-primary); }
.analytics-toolbar, .date-toolbar, .toolbar-actions, .range-presets, .period-heading, .card-heading, .legend { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.analytics-toolbar, .date-toolbar, .card-heading, .period-heading { justify-content: space-between; }
.analytics-toolbar { margin-bottom: 18px; }.date-toolbar { margin-bottom: 18px; gap: 16px; }.date-toolbar :deep(.el-date-editor) { max-width: 350px; flex-grow: 1; }.toolbar-actions :deep(.el-button + .el-button) { margin-left: 0; }
.source-switch { display: inline-flex; padding: 4px; background: var(--el-fill-color-light); border-radius: 10px; }.source-switch button, .range-presets button { background: transparent; border: 0; border-radius: 7px; font: inherit; font-size: 12px; color: var(--el-text-color-secondary); padding: 9px 13px; cursor: pointer; }.source-switch button[aria-pressed="true"] { background: var(--el-bg-color); color: var(--el-color-primary); box-shadow: 0 1px 5px #30204c12; }.range-presets { gap: 5px; }.range-presets button { border: 1px solid var(--el-border-color-light); }.range-presets button[aria-pressed="true"] { background: var(--el-color-primary-light-9); border-color: var(--el-color-primary-light-5); color: var(--el-color-primary); }
.notice, .data-scope { margin: 0 0 18px; padding: 12px 16px; border: 1px solid var(--el-border-color-light); border-radius: 10px; font-size: 12px; line-height: 1.8; color: var(--el-text-color-secondary); background: var(--el-fill-color-lighter); }.warning-notice { background: var(--el-color-warning-light-9); border-color: var(--el-color-warning-light-5); color: var(--el-color-warning-dark-2); }.error-notice { color: var(--el-color-danger); border-color: var(--el-color-danger-light-5); }.notice button { border: 0; background: transparent; color: var(--el-color-primary); cursor: pointer; text-decoration: underline; }
.period-heading { margin: 24px 0 8px; }.period-heading h2, .card-heading h2 { margin: 0; font-size: 15px; font-weight: 600; }.period-heading > span, .card-heading > span { font-size: 12px; color: var(--el-text-color-secondary); }.comparison-note, .section-hint, .updated-note { font-size: 12px; line-height: 1.8; color: var(--el-text-color-secondary); margin: 0 0 16px; }
.metric-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; margin-bottom: 16px; }.metric-card, .insight-card, .analytics-card { min-width: 0; border: 1px solid var(--el-border-color-light); border-radius: 14px; background: var(--el-bg-color); padding: 22px; }.metric-card { display: flex; flex-direction: column; gap: 11px; }.metric-label, .insight-card > span { font-size: 12px; color: var(--el-text-color-secondary); }.metric-card > strong { font-size: 30px; font-weight: 650; color: var(--el-color-primary); line-height: 1.3; }.metric-card small, .insight-card small { color: var(--el-text-color-secondary); font-size: 11px; line-height: 1.6; }.metric-card .increase { color: #438c78; }.metric-card .decrease { color: #b07159; }
.insight-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; margin-bottom: 18px; }.insight-card { display: flex; flex-direction: column; gap: 9px; padding: 18px 22px; background: var(--el-fill-color-lighter); }.insight-card strong { font-size: 20px; font-weight: 600; }.analytics-card { margin-bottom: 18px; }.card-heading { margin-bottom: 18px; gap: 10px; }.analytics-columns { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }.audience-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 18px; }
.legend { gap: 7px; color: var(--el-text-color-secondary); font-size: 11px; }.legend > span { display: inline-block; width: 9px; height: 9px; border-radius: 3px; }.pv-dot, .pv-bar { background: var(--el-color-primary); }.uv-dot, .uv-bar { background: #60a594; }.chart-scroll, .table-scroll { overflow-x: auto; }.trend-chart { display: flex; align-items: flex-end; gap: 6px; height: 188px; }.trend-column { flex: 1; min-width: 26px; display: flex; flex-direction: column; align-items: center; }.trend-bars { display: flex; align-items: flex-end; justify-content: center; gap: 3px; height: 130px; width: 100%; }.trend-bar { width: min(18px, 38%); border-radius: 4px 4px 0 0; }.chart-label { font-size: 10px; color: var(--el-text-color-secondary); margin-top: 9px; min-height: 15px; white-space: nowrap; }.chart-value { font-size: 10px; color: var(--el-text-color-regular); margin-bottom: 6px; }.hourly-chart { min-width: 300px; height: 188px; display: flex; align-items: flex-end; gap: 4px; }.hour-column { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; }.hour-bar { width: 100%; background: var(--el-color-primary); border-radius: 3px 3px 0 0; }
.breakdown-row { margin: 0 0 16px; font-size: 12px; }.breakdown-row > div:first-child { display: flex; align-items: center; gap: 9px; margin-bottom: 8px; }.breakdown-row strong { margin-left: auto; font-weight: 600; }.breakdown-row small { width: 44px; text-align: right; color: var(--el-text-color-secondary); }.bar-track { height: 6px; border-radius: 4px; overflow: hidden; background: var(--el-fill-color-light); }.bar-track > div { height: 100%; border-radius: inherit; background: var(--el-color-primary-light-3); }.rank { color: var(--el-text-color-placeholder); }.page-path, .audience-name { max-width: 65%; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.business-heading { padding-top: 10px; }.business-metrics { grid-template-columns: repeat(3, minmax(0, 1fr)); }.business-metrics .metric-card > strong { font-size: 26px; }.traffic-list { margin: 0; }.traffic-list > div { display: flex; justify-content: space-between; gap: 16px; padding: 13px 0; border-bottom: 1px solid var(--el-border-color-lighter); font-size: 13px; }.traffic-list dt { color: var(--el-text-color-secondary); }.traffic-list dd { margin: 0; font-weight: 600; }
table { width: 100%; min-width: 580px; border-collapse: collapse; font-size: 12px; }th, td { padding: 14px 12px; text-align: left; border-bottom: 1px solid var(--el-border-color-lighter); }th { font-weight: 500; color: var(--el-text-color-secondary); background: var(--el-fill-color-lighter); }td small { color: var(--el-text-color-secondary); }.empty-tip { color: var(--el-text-color-secondary); text-align: center; padding: 30px 0; font-size: 13px; }.updated-note { text-align: right; }.analytics-page button:focus-visible, .trend-column:focus-visible, .hour-column:focus-visible { outline: 2px solid var(--el-color-primary); outline-offset: 3px; }
@media (max-width: 1000px) { .metric-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }.business-metrics { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 680px) { .analytics-columns, .audience-grid, .insight-grid { grid-template-columns: minmax(0, 1fr); }.business-metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); }.date-toolbar :deep(.el-date-editor) { max-width: 100%; width: 100%; flex-basis: 100%; }.toolbar-actions { gap: 7px; }.metric-card, .analytics-card { padding: 17px; }.metric-card > strong { font-size: 26px; }.period-heading { align-items: flex-start; flex-direction: column; }.updated-note { text-align: left; } }
</style>
