<template>
    <aside class="plan-service-notice" :aria-label="$t('planPresentation.noticeTitle')">
        <strong class="notice-title">{{ $t('planPresentation.noticeTitle') }}</strong>
        <p class="notice-text">{{ $t('planPresentation.serviceScope') }}</p>
        <p class="notice-text">{{ $t('planPresentation.trafficRule') }}</p>
        <p class="notice-text">{{ $t('planPresentation.platformRule') }}</p>
        <p class="notice-text">
            {{ $t('planPresentation.purchaseRules') }}
            <a :href="supportUrl" target="_blank" rel="noopener noreferrer">{{ $t('planPresentation.contactSupport') }} ↗</a>
        </p>
    </aside>
</template>

<script setup>
defineProps({
    supportUrl: { type: String, required: true },
})
</script>

<style scoped>
.plan-service-notice {
    margin: 0 0 18px;
    padding: 14px 16px;
    border: 1px solid var(--el-border-color-light);
    border-radius: 10px;
    background: var(--el-fill-color-lighter);
    color: var(--el-text-color-regular);
    font-size: 12px;
    line-height: 1.7;
}
.plan-service-notice .notice-title {
    color: var(--el-text-color-primary);
    font-weight: 600;
}
.plan-service-notice .notice-text {
    margin: 5px 0 0;
    word-break: normal;
    overflow-wrap: anywhere;
    line-height: 1.7;
}
.plan-service-notice a {
    color: var(--el-color-primary-dark-2);
    text-decoration: underline;
    text-underline-offset: 3px;
}
</style>
