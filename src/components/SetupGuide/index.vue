<template>
    <div class="setup-guide">
        <p class="guide-intro">{{ $t('setupGuide.intro') }}</p>
        <div class="guide-platforms" role="group" :aria-label="$t('setupGuide.chooseDevice')">
            <button v-for="platform in platforms" :key="platform.id" type="button"
                :aria-pressed="activePlatform === platform.id" @click="activePlatform = platform.id">
                {{ platform.label }}
            </button>
        </div>
        <div v-if="availableClients.length > 1" class="guide-clients" role="group" :aria-label="$t('setupGuide.chooseClient')">
            <button v-for="item in availableClients" :key="item.id" type="button"
                :aria-pressed="client.id === item.id" @click="clientId = item.id">{{ item.name }}</button>
        </div>

        <section class="guide-panel" :aria-label="client.name">
            <h3 class="guide-client-name">{{ client.name }}</h3>
            <ol class="guide-steps">
                <li v-for="(step, index) in steps" :key="`${client.id}-${step}`">
                    <span class="guide-step-number" aria-hidden="true">{{ index + 1 }}</span>
                    <div class="guide-step-content">
                        <h4>{{ $t(`setupGuide.${step}Title`) }}</h4>
                        <p>{{ step === 'verify' ? $t(`setupGuide.${activePlatform === 'windows' ? 'verifyDesktop' : 'verifyMobile'}`) : $t(`setupGuide.clients.${client.id}.${step}`) }}</p>
                        <a v-if="step === 'install'" class="guide-download" :href="client.download" target="_blank" rel="noopener noreferrer">
                            {{ $t('setupGuide.download', { name: client.name }) }} ↗
                        </a>
                        <template v-if="step === 'import'">
                            <button class="guide-copy" type="button" :disabled="!clientSubscription || copyPending" @click="copySubscription">
                                {{ $t(copyState === 'success' ? 'setupGuide.copied' : 'setupGuide.copySubscription') }}
                            </button>
                            <p v-if="!clientSubscription" class="guide-small">{{ $t('setupGuide.subscriptionMissing') }}</p>
                            <p v-if="copyState" class="guide-small" role="status">{{ $t(copyState === 'success' ? 'setupGuide.copySuccess' : 'setupGuide.copyFailed') }}</p>
                        </template>
                        <figure v-if="step === 'import' || step === 'connect'" class="guide-figure">
                            <el-image :src="`/static/tutorial/${client.id}-${step}.svg`"
                                :preview-src-list="[`/static/tutorial/${client.id}-${step}.svg`]"
                                :alt="`${client.name} — ${$t(`setupGuide.${step}Title`)}`"
                                fit="contain" loading="lazy" preview-teleported :z-index="4000" />
                            <figcaption>{{ $t('setupGuide.imageHint') }}</figcaption>
                        </figure>
                    </div>
                </li>
            </ol>
            <p class="guide-note">{{ $t('setupGuide.privateLink') }}</p>
            <p class="guide-reference"><span>{{ $t('setupGuide.versionNote') }}</span><a :href="client.docs" target="_blank" rel="noopener noreferrer">{{ $t('setupGuide.officialReference') }} ↗</a></p>
        </section>

        <div class="guide-faq">
            <h3>{{ $t('setupGuide.troubleshooting') }}</h3>
            <details v-for="topic in faqTopics" :key="topic">
                <summary>{{ $t(`setupGuide.faq.${topic}.question`) }}</summary>
                <p>{{ $t(`setupGuide.faq.${topic}.answer`) }}</p>
            </details>
            <a class="guide-support" :href="supportUrl" target="_blank" rel="noopener noreferrer">{{ $t('setupGuide.contactSupport') }} ↗</a>
        </div>
    </div>
</template>

<script>
import { tutorialPlatforms, detectTutorialPlatform, getTutorialClients, getTutorialSubscriptionUrl } from '@/utils/setupGuide'

export default {
    name: 'SetupGuide',
    props: {
        subscriptionUrl: { type: String, default: '' },
        supportUrl: { type: String, required: true },
    },
    data() {
        return {
            platforms: tutorialPlatforms,
            activePlatform: detectTutorialPlatform(typeof navigator === 'undefined' ? '' : navigator.userAgent),
            clientId: '',
            steps: ['install', 'import', 'connect', 'verify'],
            faqTopics: ['empty', 'connection', 'disconnect', 'refresh'],
            copyState: '',
            copyPending: false,
            copyEpoch: 0,
        }
    },
    computed: {
        availableClients() { return getTutorialClients(this.activePlatform) },
        client() { return this.availableClients.find(item => item.id === this.clientId) || this.availableClients[0] },
        clientSubscription() { return getTutorialSubscriptionUrl(this.subscriptionUrl, this.client.id) },
    },
    watch: {
        activePlatform() { this.clientId = ''; this.resetCopyState() },
        clientId() { this.resetCopyState() },
        subscriptionUrl() { this.resetCopyState() },
    },
    beforeUnmount() { this.resetCopyState() },
    methods: {
        resetCopyState() { this.copyEpoch++; this.copyState = ''; this.copyPending = false },
        async copySubscription() {
            const url = this.clientSubscription
            if (!url || this.copyPending) return
            const epoch = this.copyEpoch
            this.copyPending = true
            this.copyState = ''
            try {
                await navigator.clipboard.writeText(url)
                if (epoch === this.copyEpoch && url === this.clientSubscription) this.copyState = 'success'
            } catch {
                if (epoch === this.copyEpoch && url === this.clientSubscription) this.copyState = 'error'
            } finally {
                if (epoch === this.copyEpoch) this.copyPending = false
            }
        },
    },
}
</script>

<style scoped>
.setup-guide { min-width: 0; font-size: 13px; color: var(--el-text-color-primary); }
.setup-guide .guide-intro { margin: 0 0 14px; color: var(--el-text-color-secondary); font-size: 12px; line-height: 1.7; word-break: normal; }
.guide-platforms { display: flex; gap: 4px; padding: 4px; border-radius: 10px; background: var(--el-fill-color-light); }
.guide-platforms button { flex: 1; min-width: 0; padding: 10px 6px; border: 1px solid transparent; border-radius: 7px; background: transparent; color: var(--el-text-color-secondary); font: inherit; font-weight: 600; cursor: pointer; }
.guide-platforms button[aria-pressed="true"] { background: var(--el-bg-color); border-color: var(--el-color-primary-light-8); color: var(--el-color-primary-dark-2); }
.guide-clients { display: flex; flex-wrap: wrap; gap: 8px; margin: 14px 0; }
.guide-clients button { padding: 6px 10px; border: 1px solid var(--el-border-color-light); border-radius: 6px; background: var(--el-bg-color); color: var(--el-text-color-secondary); font: inherit; font-size: 12px; cursor: pointer; }
.guide-clients button[aria-pressed="true"] { color: var(--el-color-primary-dark-2); border-color: var(--el-color-primary-light-5); background: var(--el-color-primary-light-9); }
.guide-panel { margin-top: 16px; }
.setup-guide .guide-client-name { margin: 0 0 16px; font-size: 15px; font-weight: 600; }
.guide-steps { display: grid; gap: 20px; margin: 0; padding: 0; list-style: none; }
.guide-steps li { display: flex; align-items: flex-start; gap: 10px; }
.guide-step-number { display: grid; place-items: center; width: 24px; height: 24px; flex-shrink: 0; border-radius: 8px; color: var(--el-color-primary-dark-2); background: var(--el-color-primary-light-9); font-size: 12px; font-weight: 600; }
.guide-step-content { min-width: 0; width: 100%; }
.guide-figure { margin: 12px 0 0; max-width: 640px; }
.guide-figure .el-image { display: block; width: 100%; border: 1px solid var(--el-border-color-light); border-radius: 10px; overflow: hidden; cursor: zoom-in; }
.guide-figure figcaption { margin-top: 5px; font-size: 11px; color: var(--el-text-color-secondary); line-height: 1.6; }
.guide-step-content h4 { margin: 1px 0 5px; font-size: 13px; font-weight: 600; }
.setup-guide .guide-step-content p, .setup-guide .guide-faq p { margin: 0; font-size: 12px; line-height: 1.8; color: var(--el-text-color-regular); word-break: normal; overflow-wrap: anywhere; }
.guide-download, .guide-support, .guide-reference a { color: var(--el-color-primary-dark-2); text-decoration: underline; text-underline-offset: 3px; font-size: 12px; }
.guide-download { display: inline-block; margin-top: 7px; }
.guide-copy { margin-top: 10px; min-height: 36px; padding: 7px 12px; border: 1px solid var(--el-color-primary-light-8); border-radius: 7px; background: var(--el-color-primary-light-9); color: var(--el-color-primary-dark-2); font: inherit; font-size: 12px; cursor: pointer; }
.guide-copy:disabled { opacity: .6; cursor: default; }
.setup-guide .guide-step-content .guide-small { margin-top: 7px; color: var(--el-text-color-secondary); font-size: 11px; }
.setup-guide .guide-note { margin: 18px 0 0; padding: 10px 12px; border-radius: 8px; background: var(--el-fill-color-lighter); color: var(--el-text-color-secondary); font-size: 11px; line-height: 1.7; word-break: normal; }
.setup-guide .guide-reference { display: flex; flex-wrap: wrap; gap: 5px 12px; margin: 10px 0 0; font-size: 11px; line-height: 1.7; color: var(--el-text-color-secondary); word-break: normal; }
.guide-faq { margin-top: 20px; padding-top: 18px; border-top: 1px solid var(--el-border-color-light); }
.guide-faq h3 { margin: 0 0 10px; font-size: 13px; font-weight: 600; }
.guide-faq details { padding: 10px 0; border-bottom: 1px solid var(--el-border-color-lighter); }
.guide-faq summary { cursor: pointer; font-size: 12px; line-height: 1.7; }
.setup-guide .guide-faq details p { margin-top: 7px; }
.guide-support { display: inline-block; margin-top: 12px; }
.setup-guide button:focus-visible, .setup-guide summary:focus-visible { outline: 2px solid var(--el-color-primary); outline-offset: 3px; }
</style>
