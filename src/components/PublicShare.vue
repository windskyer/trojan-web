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
const { t, tm, rt } = useI18n()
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
            text: link('poster'), width: 328, height: 328, quietZone: 40,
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
    canvas.width = 960
    canvas.height = 1200
    const ctx = canvas.getContext('2d')
    const white = '#ffffff'
    const mint = '#83f7dc'
    const ink = '#211b47'
    function text(value, x, y, size, color, width, weight = 500) {
        ctx.fillStyle = color
        ctx.font = weight + ' ' + size + 'px system-ui, sans-serif'
        ctx.fillText(value, x, y, width)
    }
    function box(x, y, w, h, radius, color) {
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.roundRect(x, y, w, h, radius)
        ctx.fill()
    }

    const sky = ctx.createLinearGradient(0, 0, 960, 680)
    sky.addColorStop(0, '#24155d')
    sky.addColorStop(.58, '#6040c4')
    sky.addColorStop(1, '#3276b7')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, 960, 1200)

    // A tilted globe with orbital paths and connected nodes.
    ctx.save()
    ctx.translate(850, 155)
    ctx.rotate(-.42)
    ctx.lineWidth = 3
    for (const [rx, ry, angle] of [[173,173,0], [92,173,0], [173,62,0], [265,84,0], [216,81,1.2]]) {
        ctx.beginPath()
        ctx.ellipse(0, 0, rx, ry, angle, 0, Math.PI * 2)
        ctx.strokeStyle = rx > 173 ? '#a0f3ff99' : '#ffffff42'
        ctx.stroke()
    }
    for (const [x,y] of [[-265,0], [-130,-73], [0,84], [92,0]]) {
        box(x-21, y-21, 42, 42, 21, '#83f7dc33')
        box(x-10, y-10, 20, 20, 10, mint)
    }
    ctx.restore()

    text(props.brand || 'PP', 60, 82, 40, mint, 560, 700)
    text(t(props.plan ? 'publicShare.planTitle' : 'publicShare.trialTitle'), 56, 201, 80, white, 604, 800)
    text(props.plan ? props.label || props.plan : t('publicShare.trialIntro'), 60, 287, 39, white, 810, 600)
    let left = 60
    for (const device of ['iOS', 'Windows', 'Android']) {
        ctx.font = '600 34px system-ui, sans-serif'
        const width = Math.ceil(ctx.measureText(device).width) + 52
        box(left, 332, width, 64, 32, '#ffffff26')
        text(device, left + 26, 376, 34, white, width - 52, 600)
        left += width + 16
    }

    box(32, 444, 896, 724, 40, white)
    const steps = tm(props.plan ? 'publicShare.planSteps' : 'publicShare.trialSteps')
    steps.forEach((step, index) => {
        const y = 520 + index * 84
        box(78, y - 44, 66, 60, 18, '#eeeaff')
        text('0' + (index + 1), 89, y - 2, 32, '#6040c4', 44, 750)
        text(rt(step), 168, y, 40, ink, 716, 600)
    })
    box(78, 740, 804, 2, 1, '#e6e1f4')
    // Align QR modules to whole pixels and reserve room for the quiet zone.
    const size = Math.min(420, qr.width)
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(qr, 266 - Math.floor(size / 2), 954 - Math.floor(size / 2), size, size)
    text(caption.value, 488, 872, 48, '#6040c4', 404, 800)
    text(t('publicShare.savedScan'), 488, 939, 31, ink, 404)
    text(t('publicShare.directVisit'), 488, 1027, 30, '#676180', 404)
    text(location.host, 488, 1084, 40, ink, 404, 700)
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
.public-share img { display: block; width: min(100%, 364px, 55vh); margin: 0 auto 16px; border-radius: 14px; }
.actions { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
.actions .el-button { margin: 0; flex: 1 1 145px; text-decoration: none; }
.public-share p { margin: 12px 0 0; color: var(--el-text-color-secondary); line-height: 1.6; }
.public-share textarea { width: 100%; box-sizing: border-box; }
</style>
