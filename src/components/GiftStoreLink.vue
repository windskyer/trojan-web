<template>
    <a class="gift-store" :href="'https://gc.flftuu.com/?utm_source=trojan-web&utm_medium=referral&utm_campaign=gift_store&utm_content=' + placement"
        target="_blank" rel="noopener noreferrer"
        :aria-label="$i18n.locale === 'zh' ? 'Apple 美区礼品卡（新标签页打开）' : 'US Apple Gift Cards (opens in a new tab)'">
        <el-icon aria-hidden="true"><Present /></el-icon>
        <span>{{ $i18n.locale === 'zh' ? 'Apple 美区礼品卡' : 'US Apple Gift Cards' }}</span>
        <svg-icon icon-class="arrow-up-right" aria-hidden="true" />
    </a>
</template>

<script setup>
import { Present } from '@element-plus/icons-vue'

defineProps({ placement: { type: String, required: true } })
</script>

<style scoped>
a.gift-store {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 36px;
    color: var(--el-color-primary);
    font-size: 13px;
    font-weight: 500;
    line-height: 1.4;
    white-space: nowrap;
    text-decoration: none;
}
.gift-store .el-icon { font-size: 16px; }
.gift-store:hover span { text-decoration: underline; text-underline-offset: 3px; }
</style>
