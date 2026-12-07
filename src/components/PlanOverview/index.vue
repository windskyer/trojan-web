<template>
    <section class="card plan-overview" :aria-label="$t('accountLayout.availablePlans')">
        <header class="overview-heading">
            <div>
                <strong>{{ $t('accountLayout.availablePlans') }}</strong>
                <span class="overview-caption">{{ $t('planPresentation.oneTimePayment') }} · {{ $t('planPresentation.totalTraffic') }}</span>
            </div>
            <button type="button" class="overview-browse" @click="$emit('browse')">{{ $t('accountLayout.browsePlans') }} →</button>
        </header>
        <p v-if="loading" class="overview-state" role="status">{{ $t('freePage.loading') }}</p>
        <div v-else-if="loadError" class="overview-state" role="alert">
            {{ $t('freePage.plansError') }}
            <button type="button" class="overview-browse" @click="loadPlans">{{ $t('freePage.retry') }}</button>
        </div>
        <ul v-else-if="availablePlans.length" class="overview-grid">
            <li v-for="plan in availablePlans" :key="plan.name" class="overview-item">
                <h3>{{ getPlanDisplayName(plan, $t) }}</h3>
                <p class="overview-price"><span>¥</span>{{ formatPlanAmount(plan.price) }}</p>
                <p class="overview-facts">{{ formatPlanTraffic(plan.total_data_gb) }} <span aria-hidden="true">·</span> {{ formatPlanDuration(plan.duration_days, $t) }}</p>
            </li>
        </ul>
        <p v-else class="overview-state">{{ $t('user.info.emptyPlans') }}</p>
        <p v-if="!loading && !loadError && availablePlans.length" class="overview-note">{{ $t('planPresentation.trafficRule') }}</p>
    </section>
</template>

<script>
import { planList } from '@/api/plan'
import { getPlanDisplayName, formatPlanAmount, formatPlanTraffic, formatPlanDuration } from '@/utils/planPresentation'

export default {
    name: 'PlanOverview',
    emits: ['browse'],
    data() { return { plans: [], loading: true, loadError: false, active: true, requestId: 0 } },
    created() { this.loadPlans() },
    beforeUnmount() { this.active = false; this.requestId++ },
    computed: {
        availablePlans() {
            return this.plans.filter(plan => {
                const name = String(plan?.name || '').toLowerCase()
                return name && name !== 'free' && name !== 'welcome'
            })
        },
    },
    methods: {
        getPlanDisplayName, formatPlanAmount, formatPlanTraffic, formatPlanDuration,
        async loadPlans() {
            const requestId = ++this.requestId
            this.loading = true
            this.loadError = false
            try {
                const result = await planList()
                if (!this.active || requestId !== this.requestId) return
                if (result?.code !== 200 || result.message !== 'success' || !Array.isArray(result.data)) throw Error('Plans unavailable')
                this.plans = result.data
            } catch {
                if (this.active && requestId === this.requestId) this.loadError = true
            } finally {
                if (this.active && requestId === this.requestId) this.loading = false
            }
        },
    },
}
</script>

<style scoped>
.plan-overview.card { min-width: 0; padding: 18px; }
.overview-heading { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-bottom: 14px; }
.overview-heading > div { display: flex; align-items: baseline; flex-wrap: wrap; gap: 5px 12px; }
.overview-heading strong { font-size: 14px; font-weight: 600; }
.overview-caption { color: var(--el-text-color-secondary); font-size: 11px; }
.overview-browse { padding: 3px 0; border: 0; background: transparent; color: var(--el-color-primary-dark-2); font: inherit; font-size: 12px; cursor: pointer; }
.overview-browse:focus-visible { outline: 2px solid var(--el-color-primary); outline-offset: 3px; }
.overview-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin: 0; padding: 0; list-style: none; }
.overview-item { min-width: 0; padding: 14px; border: 1px solid var(--el-border-color-light); border-radius: 10px; background: var(--el-fill-color-extra-light); }
.overview-item h3 { margin: 0; font-size: 12px; font-weight: 600; color: var(--el-text-color-regular); overflow-wrap: anywhere; }
.plan-overview .overview-price { margin: 8px 0 4px; color: var(--el-color-primary); font-size: 23px; font-weight: 650; line-height: 1.3; font-variant-numeric: tabular-nums; word-break: normal; }
.overview-price span { margin-right: 2px; font-size: 12px; font-weight: 400; }
.plan-overview .overview-facts { margin: 0; color: var(--el-text-color-secondary); font-size: 12px; line-height: 1.7; word-break: normal; overflow-wrap: anywhere; }
.overview-facts span { margin: 0 4px; }
.plan-overview .overview-note { margin: 10px 0 0; color: var(--el-text-color-secondary); font-size: 11px; line-height: 1.7; word-break: normal; }
.plan-overview .overview-state { margin: 0; padding: 12px 0; color: var(--el-text-color-secondary); font-size: 12px; line-height: 1.7; word-break: normal; }
.overview-state .overview-browse { margin-left: 8px; }
@media (max-width: 420px) { .overview-grid { grid-template-columns: 1fr 1fr; } .overview-item { padding: 12px; } }
</style>
