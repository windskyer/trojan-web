<template>
    <div class="dashboard-page">
        <header class="overview-header">
            <div><span class="eyebrow">WORKSPACE OVERVIEW</span><h1>{{ $t('dashboardPage.title') }}</h1><p>{{ $t('dashboardPage.subtitle') }}</p></div>
            <el-button class="refresh-button" :loading="refreshing" @click="refreshData"><span aria-hidden="true">↻</span> {{ $t('refresh') }}</el-button>
        </header>

        <section class="overview-banner">
            <div class="banner-copy"><span class="banner-label">{{ settingsStore.docTitle || 'PP' }} / OVERVIEW</span><h2>{{ $t('dashboardPage.welcome') }}</h2><p>{{ $t('dashboardPage.bannerHint') }}</p><div class="update-status" role="status"><span class="status-dot" :class="{ warning: hasError, pending: !lastUpdated }"></span>{{ hasError ? $t('dashboardPage.partialError') : lastUpdated ? $t('dashboardPage.updated', { time: updatedTime }) : $t('dashboardPage.loading') }}</div></div>
            <div class="banner-logo" aria-hidden="true"><brand-logo alt="" /></div>
        </section>
        <div v-if="hasError" class="error-notice" role="alert">{{ $t('dashboardPage.retryHint') }}</div>

        <section class="traffic-grid" :aria-label="$t('dashboardPage.trafficTitle')" :aria-busy="userTotalLoading">
            <article v-for="metric in trafficMetrics" :key="metric.key" class="metric-card" :class="metric.key"><div class="metric-top"><span>{{ metric.label }}</span><span class="metric-icon" aria-hidden="true">{{ metric.icon }}</span></div><strong>{{ totalsReady ? metric.value : '—' }}</strong><p>{{ $t('dashboardPage.cumulative') }}</p></article>
        </section>

        <section v-if="isAdmin" class="resources-section" :aria-busy="serverLoading">
            <div class="section-heading"><div><span class="eyebrow">SERVER RESOURCES</span><h2>{{ $t('dashboardPage.resources') }}</h2></div><span>{{ $t('dashboardPage.autoRefresh') }}</span></div>
            <div class="resource-grid"><article v-for="resource in resources" :key="resource.key" class="resource-card"><div class="resource-heading"><h3>{{ resource.label }}</h3><span :class="{ unavailable: !serverReady }">{{ !serverReady ? $t('dashboardPage.waiting') : resource.value.percentage >= 90 ? $t('dashboardPage.high') : resource.value.percentage >= 80 ? $t('dashboardPage.elevated') : $t('dashboardPage.normal') }}</span></div><div class="resource-chart"><el-progress type="dashboard" :width="112" :stroke-width="8" :percentage="resource.value.percentage" :color="resource.value.color || '#8b67e9'"><span class="progress-value">{{ serverReady ? resource.value.percentage + '%' : '—' }}</span></el-progress></div><p>{{ resource.key === 'cpu' ? $t('dashboardPage.cpuHint') : serverReady ? resource.value.used + ' / ' + resource.value.total : '—' }}</p></article></div>
        </section>

        <div class="details-grid">
            <section class="detail-card"><div class="card-heading"><div class="heading-icon"><svg-icon icon-class="documentation" /></div><h2>{{ $t('dashboardPage.service') }}</h2></div><dl class="info-list"><div><dt>{{ $t('dashboard.trojanVersion') }}</dt><dd>{{ trojanVersion || '—' }}</dd></div><div><dt>{{ $t('dashboard.trojanUptime') }}</dt><dd>{{ trojanUptime || '—' }}</dd></div><div><dt>{{ $t('dashboard.trojanUser') }}</dt><dd><router-link v-if="isAdmin && totalsReady" to="/user">{{ userNum }} <span aria-hidden="true">↗</span></router-link><span v-else>{{ totalsReady ? userNum : '—' }}</span></dd></div></dl></section>
            <section v-if="isAdmin" class="detail-card"><div class="card-heading"><div class="heading-icon"><svg-icon icon-class="chart" /></div><h2>{{ $t('dashboardPage.network') }}</h2></div><div class="network-speeds"><div><span>↑ {{ $t('dashboard.upload') }}</span><strong>{{ serverReady ? netSpeed.up : '—' }}</strong></div><div><span>↓ {{ $t('dashboard.download') }}</span><strong>{{ serverReady ? netSpeed.down : '—' }}</strong></div></div><dl class="info-list compact"><div><dt>{{ $t('dashboard.netCount') }} <small>TCP / UDP</small></dt><dd>{{ netCount || '—' }}</dd></div><div><dt>{{ $t('dashboard.load') }} <small>1 / 5 / 15 min</small></dt><dd>{{ load || '—' }}</dd></div></dl></section>
        </div>

        <section v-if="isAdmin" class="detail-card visits-card"><div class="visits-heading"><div class="card-heading"><div class="heading-icon"><svg-icon icon-class="users" /></div><h2>{{ $t('dashboard.visitStats') }}</h2></div><router-link class="details-link" to="/analytics">{{ $t('dashboard.viewDetails') }} →</router-link></div><div class="visits-grid"><div><span>{{ $t('dashboard.todayPageViews') }}</span><strong>{{ todayPageViews }}</strong></div><div><span>{{ $t('dashboard.todayVisitors') }}</span><strong>{{ todayVisitors }}</strong></div><div><span>{{ $t('dashboard.weekPageViews') }}</span><strong>{{ weekPageViews }}</strong></div></div><p class="stats-note">{{ $t('dashboardPage.localStats') }}</p></section>
        <footer class="dashboard-footer"><span>{{ settingsStore.docTitle || 'PP' }} · {{ $t('loginPage.footer') }}</span><span>{{ $t('dashboardPage.autoRefresh') }}</span></footer>
    </div>
</template>

<script>
import BrandLogo from '@/components/BrandLogo'
import { serverInfo, version } from '@/api/common'
import { userTotal } from '@/api/user'
import { useSettingsStore } from '@/store/settings'
import { useUserStore } from '@/store/user'
import { readableBytes } from '@/utils/common'
import { getTodayStats, getWeekStats } from '@/utils/visitStats'

const emptyResource = () => ({ percentage: 0, used: '—', total: '—', color: '#8b67e9' })

export default {
    components: { BrandLogo },
    name: 'DashboardIndex',
    setup() { return { settingsStore: useSettingsStore(), userStore: useUserStore() } },
    data() {
        return {
            timer: null, disposed: false, refreshing: false, lastUpdated: null,
            serverLoading: false, versionLoading: false, userTotalLoading: false,
            serverReady: false, totalsReady: false,
            errors: { server: false, version: false, totals: false },
            trojanVersion: '', trojanUptime: '', userNum: 0,
            downloadData: '—', uploadData: '—', totalData: '—',
            cpu: emptyResource(), memory: emptyResource(), swap: emptyResource(), disk: emptyResource(),
            load: '', netSpeed: { up: '—', down: '—' }, netCount: '',
            todayPageViews: 0, todayVisitors: 0, weekPageViews: 0,
        }
    },
    computed: {
        isAdmin() { return this.userStore.isAdmin },
        hasError() { return this.errors.version || this.errors.totals || (this.isAdmin && this.errors.server) },
        updatedTime() { return this.lastUpdated ? new Date(this.lastUpdated).toLocaleTimeString(this.$i18n.locale === 'zh' ? 'zh-CN' : 'en-US', { hour12: false }) : '' },
        trafficMetrics() {
            return [
                { key: 'upload', label: this.$t('dashboard.upload'), value: this.uploadData, icon: '↑' },
                { key: 'download', label: this.$t('dashboard.download'), value: this.downloadData, icon: '↓' },
                { key: 'total', label: this.$t('dashboard.total'), value: this.totalData, icon: '↗' },
            ]
        },
        resources() {
            return [
                { key: 'cpu', label: 'CPU', value: this.cpu },
                { key: 'memory', label: this.$t('dashboard.memory'), value: this.memory },
                { key: 'swap', label: 'Swap', value: this.swap },
                { key: 'disk', label: this.$t('dashboard.disk'), value: this.disk },
            ]
        },
    },
    mounted() {
        this.refreshData()
        this.timer = setInterval(() => { if (!document.hidden) this.refreshData() }, 6000)
    },
    beforeUnmount() { this.disposed = true; clearInterval(this.timer) },
    methods: {
        async refreshData() {
            if (this.refreshing || this.disposed) return
            this.refreshing = true
            try {
                const requests = [this.getVersion(), this.getUserTotal()]
                if (this.isAdmin) requests.push(this.getServerInfo())
                await Promise.all(requests)
                if (!this.disposed) {
                    this.loadVisitStats()
                    if (!this.hasError) this.lastUpdated = Date.now()
                }
            } finally { this.refreshing = false }
        },
        async getServerInfo() {
            if (this.serverLoading) return
            this.serverLoading = true
            try {
                const res = await serverInfo()
                if (!res.data || this.disposed) { if (!this.disposed) throw new Error('Missing server data'); return }
                const data = res.data
                if (!data.cpu?.length || !data.memory || !data.swap || !data.disk || !data.speed || !data.netCount || !data.load) throw new Error('Incomplete server data')
                const cpuPercent = this.normalizePercent(data.cpu[0])
                this.cpu = { percentage: cpuPercent, color: this.computeColor(cpuPercent) }
                this.memory = this.computePercent(data.memory)
                this.swap = this.computePercent(data.swap)
                this.disk = this.computePercent(data.disk)
                this.netSpeed = { up: readableBytes(Number(data.speed.Up) || 0) + '/s', down: readableBytes(Number(data.speed.Down) || 0) + '/s' }
                this.netCount = `${data.netCount.tcp ?? 0} / ${data.netCount.udp ?? 0}`
                this.load = [data.load.load1, data.load.load5, data.load.load15].map(value => value ?? '—').join(' / ')
                this.serverReady = true
                this.errors.server = false
            } catch { if (!this.disposed) this.errors.server = true }
            finally { this.serverLoading = false }
        },
        normalizePercent(value) { const number = Number(value); return Number.isFinite(number) ? Math.round(Math.min(100, Math.max(0, number)) * 100) / 100 : 0 },
        computePercent(data) {
            const percent = this.normalizePercent(data.usedPercent)
            return { percentage: percent, used: readableBytes(Number(data.used) || 0), total: readableBytes(Number(data.total) || 0), color: this.computeColor(percent) }
        },
        computeColor(percent) { return percent < 80 ? '#8b67e9' : percent < 90 ? '#d49b40' : '#df687d' },
        async getUserTotal() {
            if (this.userTotalLoading) return
            this.userTotalLoading = true
            try {
                const result = await userTotal()
                if (this.disposed) return
                if (result.message !== 'success' || !result.data) throw new Error('Missing totals')
                const upload = Number(result.data.upload) || 0
                const download = Number(result.data.download) || 0
                this.userNum = Number(result.data.total) || 0
                this.downloadData = readableBytes(download)
                this.uploadData = readableBytes(upload)
                this.totalData = readableBytes(download + upload)
                this.totalsReady = true
                this.errors.totals = false
            } catch { if (!this.disposed) this.errors.totals = true }
            finally { this.userTotalLoading = false }
        },
        loadVisitStats() {
            const today = getTodayStats()
            this.todayPageViews = Object.values(today.pageViews).reduce((a, b) => a + b, 0)
            this.todayVisitors = today.visitors.length
            this.weekPageViews = getWeekStats().reduce((sum, day) => sum + day.pageViews, 0)
        },
        async getVersion() {
            if (this.versionLoading) return
            this.versionLoading = true
            try {
                const result = await version()
                if (this.disposed) return
                if (!result.data) throw new Error('Missing version')
                const data = result.data
                this.trojanVersion = [data.trojanType, data.trojanVersion].filter(Boolean).join(' / ')
                this.trojanUptime = data.trojanUptime
                this.errors.version = false
            } catch { if (!this.disposed) this.errors.version = true }
            finally { this.versionLoading = false }
        },
    },
}
</script>

<style lang="scss" scoped>
.dashboard-page { --el-color-primary: #6d4ce8; color: #332d46; padding: 24px 12px 16px; max-width: 1440px; margin: 0 auto; }
.overview-header { display: flex; justify-content: space-between; align-items: center; gap: 20px; margin-bottom: 26px; }
.eyebrow { color: #a294b8; font-size: 9px; letter-spacing: 2px; font-weight: 650; }
.overview-header h1 { margin: 10px 0; font-size: 27px; letter-spacing: -.7px; }
.overview-header p { margin: 0; color: #9b90a9; font-size: 12px; line-height: 1.8; }
.refresh-button { border: 1px solid #e8e1f0; border-radius: 9px; color: #8c73ad; height: 38px; background: white; }
.refresh-button :deep(span) { gap: 8px; }
.overview-banner { background: radial-gradient(ellipse at 90% 50%, #ded1fb99, transparent 60%), #eee9fa; border: 1px solid #e7ddf6; border-radius: 22px; padding: 32px 36px; display: flex; justify-content: space-between; gap: 30px; align-items: center; margin-bottom: 24px; overflow: hidden; }
.banner-label { font-size: 10px; color: #a18bba; letter-spacing: 1.5px; }
.banner-copy h2 { font-size: 25px; font-weight: 650; margin: 16px 0 12px; color: #604780; }
.banner-copy p { color: #9884ab; font-size: 12px; line-height: 1.8; margin: 0; }
.update-status { display: flex; align-items: center; gap: 7px; font-size: 10px; color: #a491b5; margin-top: 22px; line-height: 1.7; }
.status-dot { background: #61ad8e; width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }
.status-dot.warning { background: #d09a50; }.status-dot.pending { background: #b6a0d6; }
.banner-logo { width: 116px; flex-shrink: 0; margin-right: 28px; transform: rotate(-10deg); padding: 10px; background: #ffffff88; border: 1px solid #fff; border-radius: 28px; box-shadow: 0 15px 35px #8565b318; }
.banner-logo img { width: 100%; display: block; }
.error-notice { background: #fff7eb; border: 1px solid #f1e0c8; border-radius: 10px; padding: 14px 18px; font-size: 12px; color: #af8c57; margin: -7px 0 24px; line-height: 1.8; }
.traffic-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; margin-bottom: 34px; }
.metric-card, .resource-card, .detail-card { border: 1px solid #eae5f1; background: white; border-radius: 17px; min-width: 0; }
.metric-card { padding: 23px 25px; }
.metric-top { display: flex; justify-content: space-between; align-items: center; gap: 12px; color: #9585a4; font-size: 12px; }
.metric-icon { display: grid; place-items: center; width: 33px; height: 33px; border-radius: 10px; font-size: 20px; color: #9574d3; background: #f2edfc; }
.download .metric-icon { color: #53a18d; background: #eaf6f1; }
.total .metric-icon { color: #d1975c; background: #fcf2e8; }
.metric-card strong { display: block; font-size: clamp(24px, 2.4vw, 32px); font-weight: 650; letter-spacing: -.8px; margin-top: 15px; overflow-wrap: anywhere; }
.metric-card p { color: #b0a2ba; font-size: 10px; margin: 11px 0 0; }
.section-heading { display: flex; justify-content: space-between; align-items: end; gap: 20px; margin-bottom: 21px; }
.section-heading h2 { font-size: 19px; margin: 8px 0 0; }.section-heading > span { color: #ab9ab9; font-size: 10px; }
.resources-section { margin-bottom: 25px; }
.resource-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px; }
.resource-card { padding: 21px 18px 19px; }
.resource-heading { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.resource-heading h3 { font-size: 13px; margin: 0; font-weight: 600; color: #6a587b; }
.resource-heading > span { font-size: 9px; color: #a18cb7; background: #f7f3fc; padding: 4px 7px; border-radius: 5px; }.resource-heading > span.unavailable { color: #b9afc0; }
.resource-chart { display: flex; justify-content: center; padding: 20px 0 0; }
.progress-value { color: #6d537f; font-weight: 600; font-size: 20px; }
.resource-card > p { font-size: 10px; color: #a597b3; text-align: center; margin: -4px 0 0; line-height: 1.8; overflow-wrap: anywhere; }
.details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; margin-bottom: 24px; }
.detail-card { padding: 25px 28px; }
.card-heading { display: flex; align-items: center; gap: 10px; }.card-heading h2 { margin: 0; font-size: 16px; font-weight: 600; color: #6c557f; }
.heading-icon { width: 30px; height: 30px; background: #f4effc; color: #a184c6; border-radius: 9px; display: grid; place-items: center; font-size: 16px; }
.info-list { margin: 18px 0 0; }.info-list > div { display: flex; align-items: baseline; justify-content: space-between; gap: 20px; border-bottom: 1px solid #f3eef7; padding: 15px 0; }.info-list > div:last-child { border-bottom: 0; padding-bottom: 0; }
.info-list dt { color: #a594b3; font-size: 11px; flex-shrink: 0; }.info-list dd { margin: 0; font-size: 12px; color: #7d648f; text-align: right; overflow-wrap: anywhere; }
.info-list dd a { color: #8e67c5; font-weight: 600; }.info-list small { color: #bdafc6; font-size: 9px; display: block; margin-top: 5px; }
.network-speeds { display: grid; grid-template-columns: 1fr 1fr; margin-top: 22px; gap: 20px; }.network-speeds > div { display: flex; flex-direction: column; gap: 12px; }.network-speeds span { font-size: 10px; color: #a18db3; }.network-speeds strong { font-size: 19px; color: #7d5f93; font-weight: 600; overflow-wrap: anywhere; }
.compact { margin-top: 8px; }.compact > div { padding: 11px 0; }
.visits-heading { display: flex; justify-content: space-between; align-items: center; gap: 18px; }.details-link { color: #a184bb; font-size: 11px; }
.visits-grid { display: grid; grid-template-columns: repeat(3, 1fr); padding: 28px 0 20px; gap: 20px; }.visits-grid > div { display: flex; flex-direction: column; gap: 13px; padding-left: 22px; border-left: 1px solid #f0e9f7; }.visits-grid > div:first-child { padding-left: 0; border: 0; }.visits-grid span { color: #a693b6; font-size: 11px; }.visits-grid strong { color: #8c6aaa; font-weight: 650; font-size: 28px; }
.stats-note { color: #b7a9c1; font-size: 10px; line-height: 1.8; margin: 5px 0 0; }.dashboard-footer { display: flex; justify-content: space-between; gap: 15px; padding-top: 25px; color: #b6a9c0; font-size: 10px; line-height: 1.7; }
.dashboard-page :is(a, button):focus-visible { outline: 3px solid #bba3e7; outline-offset: 4px; }
@media (max-width: 1100px) { .resource-grid { grid-template-columns: 1fr 1fr; }.details-grid { grid-template-columns: 1fr; }.banner-logo { margin-right: 0; }.metric-card { padding: 20px; } }
@media (max-width: 600px) { .dashboard-page { padding: 18px 0 12px; }.overview-header h1 { font-size: 24px; }.overview-header p { max-width: 230px; }.overview-banner { padding: 25px; gap: 12px; }.banner-logo { width: 76px; padding: 6px; border-radius: 20px; }.banner-copy h2 { font-size: 21px; }.banner-copy p { font-size: 11px; }.traffic-grid { gap: 10px; }.metric-card { padding: 15px 12px; }.metric-icon { width: 24px; height: 24px; font-size: 15px; border-radius: 7px; }.metric-top { gap: 6px; font-size: 10px; }.metric-card strong { font-size: 20px; }.resource-grid { gap: 12px; }.resource-card { padding: 18px 12px; }.detail-card { padding: 22px; }.visits-heading { align-items: start; }.visits-grid { gap: 10px; }.visits-grid > div { padding-left: 10px; }.visits-grid span { font-size: 10px; line-height: 1.7; }.visits-grid strong { font-size: 24px; }.section-heading > span { max-width: 110px; line-height: 1.7; text-align: right; } }
@media (max-width: 380px) { .banner-logo { display: none; }.traffic-grid { grid-template-columns: 1fr; }.metric-card { padding: 18px; }.metric-card strong { font-size: 28px; }.metric-card p { margin-top: 6px; }.visits-heading { flex-direction: column; gap: 14px; }.info-list > div { gap: 10px; } }
</style>
