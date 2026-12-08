<template>
    <div class="analytics-page workspace-page">
        <p class="data-scope">{{ $t('analytics.localScope') }}</p>
        <!-- 日期选择器 & 操作 -->
        <el-row class="toolbar" align="middle">
            <el-col :span="12">
                <el-date-picker
                    v-model="selectedDate"
                    type="date"
                    :placeholder="$t('analytics.selectDate')"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                    :disabled-date="disableFuture"
                    :clearable="false"
                    :aria-label="$t('analytics.selectDate')"
                    @change="loadStats"
                />
            </el-col>
            <el-col :span="12" class="toolbar-actions">
                <el-button @click="loadStats">{{ $t('analytics.refresh') }}</el-button>
                <el-button
                    type="primary"
                    :loading="sending"
                    @click="sendReport"
                >
                    {{ $t('analytics.sendReport') }}
                </el-button>
            </el-col>
        </el-row>

        <!-- 汇总卡片 -->
        <el-row :gutter="12" class="summary-row">
            <el-col :xs="12" :sm="6">
                <el-card shadow="hover" class="stat-card">
                    <div class="stat-num blue">{{ totalPageViews }}</div>
                    <div class="stat-label">{{ $t('analytics.pageViews') }}</div>
                </el-card>
            </el-col>
            <el-col :xs="12" :sm="6">
                <el-card shadow="hover" class="stat-card">
                    <div class="stat-num green">{{ stats.visitors.length }}</div>
                    <div class="stat-label">{{ $t('analytics.uniqueVisitors') }}</div>
                </el-card>
            </el-col>
            <el-col :xs="12" :sm="6">
                <el-card shadow="hover" class="stat-card">
                    <div class="stat-num orange">{{ stats.newVisitors }}</div>
                    <div class="stat-label">{{ $t('analytics.newVisitors') }}</div>
                </el-card>
            </el-col>
            <el-col :xs="12" :sm="6">
                <el-card shadow="hover" class="stat-card">
                    <div class="stat-num purple">{{ stats.returningVisitors }}</div>
                    <div class="stat-label">{{ $t('analytics.returningVisitors') }}</div>
                </el-card>
            </el-col>
        </el-row>

        <!-- 近7天趋势 -->
        <el-card shadow="hover" class="section-card">
            <template #header>
                <span>{{ $t('analytics.weekTrend') }}</span>
            </template>
            <div class="week-chart">
                <div v-for="day in weekStats" :key="day.date" class="week-col" tabindex="0" :aria-label="`${day.date}: ${$t('analytics.pageViews')} ${day.pageViews}, ${$t('analytics.uniqueVisitors')} ${day.uniqueVisitors}`">
                    <div class="week-bars">
                        <div
                            class="week-bar pv-bar"
                            :style="{ height: weekBarHeight(day.pageViews, maxWeekPV) + 'px' }"
                            :title="`${day.date}\n${$t('analytics.pageViews')}: ${day.pageViews}`"
                        ></div>
                        <div
                            class="week-bar uv-bar"
                            :style="{ height: weekBarHeight(day.uniqueVisitors, maxWeekPV) + 'px' }"
                            :title="`${day.date}\n${$t('analytics.uniqueVisitors')}: ${day.uniqueVisitors}`"
                        ></div>
                    </div>
                    <div class="week-label">{{ day.date.slice(5) }}</div>
                </div>
            </div>
            <div class="week-legend">
                <span class="legend-dot pv-dot"></span>{{ $t('analytics.pageViews') }}
                &nbsp;&nbsp;
                <span class="legend-dot uv-dot"></span>{{ $t('analytics.uniqueVisitors') }}
            </div>
        </el-card>
        <el-row :gutter="12">
            <!-- 左侧：热门页面 + 小时分布 -->
            <el-col :xs="24" :md="14">
                <!-- 热门页面 -->
                <el-card shadow="hover" class="section-card">
                    <template #header>
                        <span>{{ $t('analytics.topPages') }}</span>
                    </template>
                    <div v-if="topPages.length === 0" class="empty-tip">{{ $t('analytics.noData') }}</div>
                    <div v-for="(item, i) in topPages" :key="item.path" class="bar-row">
                        <span class="bar-rank">{{ i + 1 }}</span>
                        <span class="bar-label" :title="item.path">{{ item.path }}</span>
                        <div class="bar-track">
                            <div
                                class="bar-fill blue-fill"
                                :style="{ width: pct(item.count, topPages[0].count) + '%' }"
                            ></div>
                        </div>
                        <span class="bar-count">{{ item.count }}</span>
                    </div>
                </el-card>

                <!-- 24小时访问分布 -->
                <el-card shadow="hover" class="section-card">
                    <template #header>
                        <span>{{ $t('analytics.hourlyDistribution') }}</span>
                    </template>
                    <div v-if="!totalPageViews" class="empty-tip">{{ $t('analytics.noData') }}</div>
                    <div v-else class="hourly-chart">
                        <div
                            v-for="h in 24"
                            :key="h - 1"
                            class="hour-col" tabindex="0"
                            :title="`${h - 1}:00 — ${hourly[h - 1] || 0} ${$t('analytics.pageViews')}`"
                        >
                            <div
                                class="hour-bar"
                                :style="{ height: hourlyBarHeight(h - 1) + 'px' }"
                            ></div>
                            <div class="hour-label">
                                {{ (h - 1) % 6 === 0 ? (h - 1) + 'h' : '' }}
                            </div>
                        </div>
                    </div>
                </el-card>
            </el-col>

            <!-- 右侧：设备 / 浏览器 / OS -->
            <el-col :xs="24" :md="10" class="audience-grid">
                <!-- 设备类型 -->
                <el-card shadow="hover" class="section-card">
                    <template #header>
                        <span>{{ $t('analytics.devices') }}</span>
                    </template>
                    <div v-if="deviceList.length === 0" class="empty-tip">{{ $t('analytics.noData') }}</div>
                    <div v-for="item in deviceList" :key="item.name" class="bar-row">
                        <span class="bar-label">{{ $t('analytics.device.' + item.name) || item.name }}</span>
                        <div class="bar-track">
                            <div
                                class="bar-fill green-fill"
                                :style="{ width: pct(item.count, deviceList[0].count) + '%' }"
                            ></div>
                        </div>
                        <span class="bar-count">{{ item.count }}</span>
                    </div>
                </el-card>

                <!-- 浏览器 -->
                <el-card shadow="hover" class="section-card">
                    <template #header>
                        <span>{{ $t('analytics.browsers') }}</span>
                    </template>
                    <div v-if="browserList.length === 0" class="empty-tip">{{ $t('analytics.noData') }}</div>
                    <div v-for="item in browserList" :key="item.name" class="bar-row">
                        <span class="bar-label" :title="item.name">{{ item.name === 'direct' ? $t('analytics.direct') : item.name }}</span>
                        <div class="bar-track">
                            <div
                                class="bar-fill orange-fill"
                                :style="{ width: pct(item.count, browserList[0].count) + '%' }"
                            ></div>
                        </div>
                        <span class="bar-count">{{ item.count }}</span>
                    </div>
                </el-card>

                <!-- 操作系统 -->
                <el-card shadow="hover" class="section-card">
                    <template #header>
                        <span>{{ $t('analytics.os') }}</span>
                    </template>
                    <div v-if="osList.length === 0" class="empty-tip">{{ $t('analytics.noData') }}</div>
                    <div v-for="item in osList" :key="item.name" class="bar-row">
                        <span class="bar-label" :title="item.name">{{ item.name === 'direct' ? $t('analytics.direct') : item.name }}</span>
                        <div class="bar-track">
                            <div
                                class="bar-fill purple-fill"
                                :style="{ width: pct(item.count, osList[0].count) + '%' }"
                            ></div>
                        </div>
                        <span class="bar-count">{{ item.count }}</span>
                    </div>
                </el-card>

                <!-- 来源 -->
                <el-card shadow="hover" class="section-card">
                    <template #header>
                        <span>{{ $t('analytics.referrers') }}</span>
                    </template>
                    <div v-if="referrerList.length === 0" class="empty-tip">{{ $t('analytics.noData') }}</div>
                    <div v-for="item in referrerList" :key="item.name" class="bar-row">
                        <span class="bar-label" :title="item.name">{{ item.name === 'direct' ? $t('analytics.direct') : item.name }}</span>
                        <div class="bar-track">
                            <div
                                class="bar-fill blue-fill"
                                :style="{ width: pct(item.count, referrerList[0].count) + '%' }"
                            ></div>
                        </div>
                        <span class="bar-count">{{ item.count }}</span>
                    </div>
                </el-card>
            </el-col>
        </el-row>


    </div>
</template>

<script>
import { triggerDailyReport } from '@/api/analytics'
import { getStatsForDate, getWeekStats } from '@/utils/visitStats'

export default {
    name: 'AnalyticsIndex',
    data() {
        const today = new Date().toISOString().slice(0, 10)
        return {
            selectedDate: today,
            stats: this.emptyStats(),
            weekStats: [],
            sending: false,
        }
    },
    computed: {
        totalPageViews() {
            return Object.values(this.stats.pageViews).reduce((a, b) => a + b, 0)
        },
        topPages() {
            return Object.entries(this.stats.pageViews)
                .map(([path, count]) => ({ path, count }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 10)
        },
        hourly() {
            return this.stats.hourly || {}
        },
        maxHourly() {
            return Math.max(1, ...Object.values(this.hourly))
        },
        deviceList() {
            return this.sortedList(this.stats.devices)
        },
        browserList() {
            return this.sortedList(this.stats.browsers)
        },
        osList() {
            return this.sortedList(this.stats.os)
        },
        referrerList() {
            return this.sortedList(this.stats.referrers)
        },
        maxWeekPV() {
            return Math.max(1, ...this.weekStats.map((d) => d.pageViews))
        },
    },
    created() {
        this.loadStats()
        this.weekStats = getWeekStats()
    },
    methods: {
        emptyStats() {
            return {
                pageViews: {},
                visitors: [],
                newVisitors: 0,
                returningVisitors: 0,
                hourly: {},
                devices: {},
                browsers: {},
                os: {},
                referrers: {},
            }
        },
        loadStats() {
            this.stats = getStatsForDate(this.selectedDate)
            this.weekStats = getWeekStats()
        },
        disableFuture(date) {
            return date > new Date()
        },
        sortedList(obj) {
            return Object.entries(obj || {})
                .map(([name, count]) => ({ name, count }))
                .sort((a, b) => b.count - a.count)
        },
        pct(val, max) {
            return max === 0 ? 0 : Math.round((val / max) * 100)
        },
        hourlyBarHeight(h) {
            const v = this.hourly[h] || 0
            return Math.round((v / this.maxHourly) * 120)
        },
        weekBarHeight(val, max) {
            return Math.round((val / max) * 120)
        },
        async sendReport() {
            this.sending = true
            try {
                await triggerDailyReport(this.selectedDate)
                this.$message.success(this.$t('analytics.reportSent'))
            } catch {
                this.$message.error(this.$t('analytics.reportFailed'))
            } finally {
                this.sending = false
            }
        },
    },
}
</script>

<style scoped>
.analytics-page { font-family: inherit; }
.data-scope { margin: 0 0 16px; padding: 10px 14px; border: 1px solid var(--el-border-color-light); border-radius: 8px; font-size: 12px; line-height: 1.7; color: var(--el-text-color-secondary); background: var(--el-fill-color-lighter); }
.analytics-page :deep(.el-card) { box-shadow: none; border-radius: 12px; }
.analytics-page :deep(.el-card__header) { padding: 16px 20px; font-size: 14px; font-weight: 600; }
.audience-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; align-content: start; }
.audience-grid .section-card { margin-bottom: 0; }
.audience-grid .bar-row { flex-wrap: wrap; }
.audience-grid .bar-label { width: calc(100% - 50px); order: 0; }
.audience-grid .bar-count { order: 1; }
.audience-grid .bar-track { order: 2; flex-basis: 100%; height: 6px; margin-bottom: 8px; }
@media (max-width: 991px) { .audience-grid { margin-bottom: 20px; } }
@media (max-width: 600px) {
    .toolbar > :deep(.el-col) { max-width: 100%; flex: 0 0 100%; }
    .toolbar :deep(.el-date-editor) { width: 100%; }
    .toolbar-actions { display: flex; justify-content: flex-end; }
    .audience-grid { grid-template-columns: minmax(0, 1fr); }
}

.toolbar-actions { text-align: right; }

.toolbar {
    margin-bottom: 20px;
}

.summary-row {
    margin-bottom: 20px;
}

.stat-card {
    text-align: left;
    padding: 6px 0;
}

.stat-num {
    font-size: 32px;
    font-weight: 700;
    line-height: 1.2;
}

.stat-label {
    font-size: 13px;
    color: var(--el-text-color-secondary);
    margin-top: 4px;
}

.blue   { color: var(--el-color-primary); }
.green  { color: #53a18d; }
.orange { color: #c18c4f; }
.purple { color: #ac78b8; }

.section-card {
    margin-bottom: 20px;
}

.bar-row {
    display: flex;
    align-items: center;
    margin-bottom: 8px;
    font-size: 13px;
    gap: 8px;
}

.bar-rank {
    width: 18px;
    color: var(--el-text-color-secondary);
    flex-shrink: 0;
    text-align: right;
}

.bar-label {
    width: clamp(64px, 20vw, 120px);
    flex-shrink: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--el-text-color-regular);
}

.bar-track {
    flex: 1;
    min-width: 0;
    height: 10px;
    background: var(--el-fill-color-light);
    border-radius: 5px;
    overflow: hidden;
}

.bar-fill {
    height: 100%;
    border-radius: 5px;
    transition: width 0.4s;
}

.blue-fill   { background: var(--el-color-primary); }
.green-fill  { background: #53a18d; }
.orange-fill { background: #c18c4f; }
.purple-fill { background: #ac78b8; }

.bar-count {
    width: 36px;
    text-align: right;
    color: var(--el-text-color-regular);
    flex-shrink: 0;
}

/* Hourly chart */
.hourly-chart {
    display: flex;
    align-items: flex-end;
    gap: 3px;
    height: 150px;
}

.hour-col {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
}

.hour-bar {
    width: 100%;
    background: var(--el-color-primary);
    border-radius: 2px 2px 0 0;
    min-height: 0;
    transition: height 0.3s;
}

.hour-label {
    font-size: 9px;
    color: var(--el-text-color-secondary);
    margin-top: 2px;
    text-align: center;
    min-height: 12px;
}

/* Week trend */
.week-chart {
    display: flex;
    align-items: flex-end;
    gap: 8px;
    height: 150px;
}

.week-col {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
}

.week-bars {
    display: flex;
    align-items: flex-end;
    gap: 2px;
    width: 100%;
    justify-content: center;
}

.week-bar {
    width: clamp(8px, 2vw, 24px);
    border-radius: 4px 4px 0 0;
    min-height: 0;
    transition: height 0.3s;
}

.pv-bar { background: var(--el-color-primary); }
.uv-bar { background: #53a18d; }

.week-label {
    font-size: 11px;
    color: var(--el-text-color-secondary);
    margin-top: 4px;
}

.week-legend {
    margin-top: 8px;
    font-size: 12px;
    color: var(--el-text-color-regular);
    display: flex;
    align-items: center;
}

.legend-dot {
    display: inline-block;
    width: 10px;
    height: 10px;
    border-radius: 2px;
    margin-right: 4px;
}

.pv-dot { background: var(--el-color-primary); }
.uv-dot { background: #53a18d; }

.empty-tip {
    color: var(--el-text-color-secondary);
    text-align: center;
    padding: 12px 0;
    font-size: 13px;
}
@media (max-width: 600px) {
    .toolbar { row-gap: 12px; }
    .summary-row { row-gap: 12px; }
    .stat-num { font-size: 28px; }
    .bar-row { gap: 6px; }
}
</style>
