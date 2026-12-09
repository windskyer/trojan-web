<template>
    <section class="purchase-summary" :class="{ 'purchase-summary--compact': compact }" :aria-label="$t('planPresentation.summaryTitle')">
        <dl class="purchase-facts">
            <div>
                <dt>{{ $t('planPresentation.totalPrice') }}</dt>
                <dd class="purchase-price">¥{{ formatPlanAmount(plan.price) }}</dd>
            </div>
            <div>
                <dt>{{ $t('planPresentation.validity') }}</dt>
                <dd>{{ formatPlanDuration(plan.duration_days, $t) }}</dd>
            </div>
            <div>
                <dt>{{ $t('planPresentation.totalTraffic') }}</dt>
                <dd>{{ formatPlanTraffic(plan.total_data_gb) }}</dd>
            </div>
        </dl>
        <p v-if="!compact" class="purchase-payment-note">{{ getPlanPaymentNote(plan, $t) }}</p>
        <details v-if="compact" class="purchase-details">
            <summary>{{ $t('planPresentation.noticeTitle') }}</summary>
            <p>{{ $t('planPresentation.validity') }}: {{ formatPlanDuration(plan.duration_days, $t) }} · {{ $t('planPresentation.totalTraffic') }}: {{ formatPlanTraffic(plan.total_data_gb) }}</p>
            <p class="purchase-payment-note">{{ getPlanPaymentNote(plan, $t) }}</p>
            <plan-service-notice :support-url="supportUrl" />
        </details>
        <plan-service-notice v-else :support-url="supportUrl" />
    </section>
</template>

<script setup>
import {
    formatPlanAmount,
    formatPlanDuration,
    formatPlanTraffic,
    getPlanPaymentNote,
} from '@/utils/planPresentation'

defineProps({
    compact: { type: Boolean, default: false },
    plan: { type: Object, required: true },
    supportUrl: { type: String, required: true },
})
</script>

<style scoped>
.purchase-facts { display: grid; gap: 10px; margin: 0; }
.purchase-facts > div { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; }
.purchase-facts dt { font-size: 13px; color: var(--el-text-color-secondary); }
.purchase-facts dd { margin: 0; font-weight: 600; font-variant-numeric: tabular-nums; text-align: right; }
.purchase-facts .purchase-price { color: var(--el-color-primary); font-size: 26px; }
.purchase-summary .purchase-payment-note { margin: 8px 0 16px; font-size: 12px; color: var(--el-text-color-secondary); line-height: 1.6; word-break: normal; }
.purchase-summary .plan-service-notice { margin-bottom: 8px; }
.purchase-summary--compact .purchase-facts { gap: 4px; }
.purchase-summary--compact .purchase-facts > div:not(:first-child) { display: none; }
.purchase-details { margin-top: 6px; font-size: 12px; color: var(--el-text-color-secondary); }
.purchase-details summary { cursor: pointer; width: fit-content; }
.purchase-details[open] summary { margin-bottom: 10px; }
</style>
