<template>
    <el-button :class="{ 'site-share': !plan }" :aria-label="heading" :title="heading" link type="primary" :icon="Share" aria-haspopup="dialog" @click="open">{{ heading }}</el-button>
    <el-dialog v-model="visible" append-to-body align-center :title="heading" width="min(420px, 94vw)">
        <div class="public-share">
            <img v-if="poster" :src="poster" :alt="title + ' · ' + caption" />
            <p v-else role="status">{{ t(poster === null ? 'publicShare.loading' : 'publicShare.error') }}</p>
            <div class="actions">
                <el-button type="primary" @click="copy">{{ t('publicShare.copy') }}</el-button>
                <el-button v-if="poster" tag="a" :href="poster" download="share.png">{{ t('publicShare.save') }}</el-button>
                <el-button v-if="canShare" @click="share">{{ t('publicShare.native') }}</el-button>
                <el-button tag="a" :href="telegramLink(link('telegram'), message)" target="_blank" rel="noopener noreferrer">Telegram</el-button>
            </div>
            <p role="status">{{ status || t('publicShare.safe') }}</p>
            <textarea v-if="manual" ref="field" readonly rows="5" :aria-label="t('publicShare.copy')" :value="copyText" />
        </div>
    </el-dialog>
</template>

<script setup>
import { computed, nextTick, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Share } from '@element-plus/icons-vue'
import QRCode from 'easyqrcodejs'
import { publicShareUrl, telegramLink } from '@/utils/publicShare.mjs'

const props = defineProps({ brand: String, plan: String, label: String })
const { t } = useI18n()
const visible = ref(false)
const poster = ref(null)
const status = ref('')
const manual = ref(false)
const field = ref(null)
const canShare = typeof navigator.share === 'function'
const heading = computed(() => t(props.plan ? 'publicShare.plan' : 'publicShare.site'))
const caption = computed(() => t(props.plan ? 'publicShare.scan' : 'publicShare.trial'))
const title = computed(() => [props.brand, props.label].filter(Boolean).join(' · '))
const message = computed(() => title.value + '\n' + t(props.plan ? 'publicShare.planMessage' : 'freePage.description'))
const link = channel => publicShareUrl(location.origin, channel, props.plan)
const copyText = computed(() => message.value + '\n' + link('copy'))

async function copy() {
    try {
        await navigator.clipboard.writeText(copyText.value)
        manual.value = false
        status.value = t('publicShare.copied')
    } catch {
        manual.value = true
        status.value = t('publicShare.manual')
        await nextTick()
        field.value?.select()
    }
}

async function share() {
    try {
        await navigator.share({ title: title.value, text: message.value, url: link('native') })
    } catch (error) {
        if (error.name !== 'AbortError') await copy()
    }
}

function open() {
    visible.value = true
    status.value = ''
    manual.value = false
    poster.value = null
    const target = document.createElement('div')
    try {
        new QRCode(target, {
            text: link('poster'), width: 420, height: 420, quietZone: 48,
            quietZoneColor: '#ffffff', correctLevel: QRCode.CorrectLevel.M,
            onRenderingEnd() {
                try {
                    poster.value = drawPoster(target.querySelector('canvas'))
                } catch {
                    poster.value = ''
                }
            },
        })
    } catch {
        poster.value = ''
    }
}

function drawPoster(qr) {
    const canvas = document.createElement('canvas')
    canvas.width = 800
    canvas.height = 960
    const ctx = canvas.getContext('2d')
    const gradient = ctx.createLinearGradient(0, 0, 800, 960)
    gradient.addColorStop(0, '#472882')
    gradient.addColorStop(1, '#8661c4')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 800, 960)
    ctx.fillStyle = '#ffffff'
    ctx.textAlign = 'center'
    ctx.font = 'bold 54px sans-serif'
    ctx.fillText(title.value, 400, 110, 710)
    ctx.font = '30px sans-serif'
    ctx.fillText('iOS  ·  Windows  ·  Android', 400, 172)
    ctx.drawImage(qr, (800 - qr.width) / 2, 480 - qr.height / 2)
    ctx.font = 'bold 42px sans-serif'
    ctx.fillText(caption.value, 400, 830, 710)
    ctx.font = '30px sans-serif'
    ctx.fillText(location.host, 400, 895, 710)
    return canvas.toDataURL('image/png')
}
</script>

<style scoped>
.site-share { margin-left: auto; min-height: 32px; vertical-align: middle; }
@media (max-width: 768px) {
    .site-share { min-width: 32px; font-size: 18px; }
    .site-share :deep(> span) { display: none; }
}
.public-share { text-align: center; }
.public-share img { display: block; width: min(100%, 280px, 44vh); margin: 0 auto 16px; border-radius: 14px; }
.actions { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
.actions .el-button { margin: 0; flex: 1 1 145px; text-decoration: none; }
.public-share p { margin: 12px 0 0; color: var(--el-text-color-secondary); line-height: 1.6; }
.public-share textarea { width: 100%; box-sizing: border-box; }
</style>
