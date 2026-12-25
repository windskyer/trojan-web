<template>
    <a class="gift-store" :class="{ 'gift-card': placement === 'hero' }" :href="'https://gc.flftuu.com/?utm_source=trojan-web&utm_medium=referral&utm_campaign=gift_store&utm_content=' + placement"
        target="_blank" rel="noopener noreferrer"
        :aria-label="$i18n.locale === 'zh' ? 'Apple 美区礼品卡（新标签页打开）' : 'US Apple Gift Cards (opens in a new tab)'">
        <template v-if="placement === 'hero'">
            <span class="card-top">Apple Gift Card <svg-icon icon-class="arrow-up-right" aria-hidden="true" /></span>
            <span class="card-art">
                <img src="../assets/apple-gift.svg" alt="" />
                <span v-if="$i18n.locale === 'zh'">更多灵感，<br />即刻开启。</span>
                <span v-else>More inspiration.<br />Ready to give.</span>
            </span>
            <span class="card-bottom"><span>UNITED STATES</span><span>US · USD</span></span>
        </template>
        <template v-else>
            <el-icon aria-hidden="true"><Present /></el-icon>
            <span>{{ $i18n.locale === 'zh' ? 'Apple 美区礼品卡' : 'US Apple Gift Cards' }}</span>
            <svg-icon icon-class="arrow-up-right" aria-hidden="true" />
        </template>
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
@media (max-width: 900px) {
    .header-gift { min-width: 32px; justify-content: center; }
    .header-gift > span, .header-gift > .svg-icon { display: none; }
}
.gift-store .el-icon { font-size: 16px; }
.gift-store:not(.gift-card):hover span { text-decoration: underline; text-underline-offset: 3px; }
a.gift-card {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    box-sizing: border-box;
    justify-self: center;
    width: min(90%, 292px);
    aspect-ratio: 365 / 235;
    margin: 20px 0;
    flex-direction: column;
    align-items: stretch;
    gap: 0;
    padding: 6%;
    border-radius: 4.66% / 7.23%;
    background: linear-gradient(130deg, #2c644d, #173d31);
    color: white;
    transform: rotate(-9deg);
    box-shadow: 0 22px 30px -12px #1a3e3850;
    container-type: inline-size;
}
.gift-card::after {
    content: "";
    position: absolute;
    z-index: -1;
    width: 82%;
    aspect-ratio: 1;
    border: 11cqi solid #ffffff09;
    border-radius: 50%;
    right: -37%;
    top: -13%;
}
.card-top, .card-bottom { display: flex; align-items: center; justify-content: space-between; }
.card-top { font: 500 4.2cqi/1.4 Arial, sans-serif; }
.card-art { display: flex; align-items: center; justify-content: center; gap: 10cqi; flex: 1; }
.card-art img { width: 24cqi; height: auto; }
.card-art span { font: 4cqi/1.8 Arial, sans-serif; letter-spacing: .5cqi; color: #e1eadc; }
.card-bottom { font: 3.1cqi/1.4 Arial, sans-serif; letter-spacing: .55cqi; color: #c2d5c9; }
.gift-card:hover .card-top { text-decoration: underline; text-underline-offset: 3px; }
.gift-card:focus-visible { outline: 3px solid var(--el-color-primary); outline-offset: 4px; }
@media (max-width: 768px) {
    a.gift-card { padding: min(6%, 19px); }
}
</style>
