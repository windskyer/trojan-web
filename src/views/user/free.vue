<template>
    <main class="free-page">
        <header class="free-header page-width">
            <router-link class="free-brand" to="/"><brand-logo alt="" width="36" height="36" /><span>{{ settingsStore.docTitle || 'PP' }}</span></router-link>
            <GiftStoreLink placement="home" />
            <nav :aria-label="$t('freePage.navigation')"><button type="button" class="language-button" @click="toggleLanguage">{{ $i18n.locale === 'zh' ? 'English' : '中文' }}</button><router-link to="/login">{{ $t('login') }}</router-link><router-link class="nav-register" to="/register">{{ $t('register') }} <svg-icon icon-class="arrow-up-right" /></router-link></nav>
        </header>
        <div class="page-width free-content">
            <section class="free-hero">
                <div class="hero-copy"><h1>{{ $t('freePage.headline') }} <span>{{ $t('freePage.headlineAccent') }}</span></h1><p>{{ $t('freePage.description') }}</p><div class="hero-actions"><a class="primary-link" href="#free-access" @click.prevent="scrollToSection('free-access')">{{ $t('freePage.start') }} <span aria-hidden="true">→</span></a><a class="secondary-link" href="#free-plans" @click.prevent="scrollToSection('free-plans')">{{ $t('freePage.viewPlans') }}</a></div><div class="hero-tags"><span>✓ {{ $t('freePage.noSignup') }}</span><span>✓ iOS / Windows / Android</span></div></div>
                <a class="hero-connect" :aria-label="$t('freePage.start')" href="#free-access" @click.prevent="scrollToSection('free-access')">
                    <span class="hero-connect-icon" aria-hidden="true"><brand-logo width="64" height="64" /></span>
                    <span>{{ $t('freePage.noSignup') }} <span aria-hidden="true">↗</span></span>
                </a>
            </section>
            <ol class="quick-steps"><li><span>01</span><div><strong>{{ $t('freePage.stepOne') }}</strong><p>{{ $t('freePage.stepOneHint') }}</p></div></li><li><span>02</span><div><strong>{{ $t('freePage.stepTwo') }}</strong><p>{{ $t('freePage.stepTwoHint') }}</p></div></li><li><span>03</span><div><strong>{{ $t('freePage.stepThree') }}</strong><p>{{ $t('freePage.stepThreeHint') }}</p></div></li></ol>
            <section id="free-access" class="access-section">
                <div class="section-heading"><div><h2>{{ $t('freePage.accessTitle') }}</h2></div><span class="section-caption">{{ $t('freePage.accessHint') }}</span></div>
                <div class="access-grid">
                    <div class="access-sidebar">
                        <div v-if="freeLoading" class="load-state" role="status">{{ $t('freePage.loading') }}</div>
                        <div v-else-if="freeError" class="load-state error-state" role="alert"><p>{{ $t('user.free.fetchFail') }}</p><el-button @click="getFreeUserInfo">{{ $t('freePage.retry') }}</el-button></div>
                        <template v-else>
                            <aside class="account-panel">
                                <div class="account-heading"><svg-icon icon-class="user" /><h3>{{ $t('user.free.accountInfo') }}</h3></div>
                                <dl class="account-metrics"><div><dt>{{ $t('user.free.traffic') }}</dt><dd>{{ account.used }} <span>/ {{ account.quota }}</span></dd></div><div><dt>{{ $t('user.free.expiryDate') }}</dt><dd>{{ account.expiryDate || '—' }}</dd></div><div><dt>{{ $t('user.free.password') }}</dt><dd><button class="password-copy" type="button" :disabled="!account.password" @click="copyText(account.password)">{{ account.password || '—' }} <span v-if="account.password">{{ $t('freePage.copy') }}</span></button></dd></div></dl>
                                <div class="account-note"><svg-icon icon-class="documentation" /><p>{{ $t('freePage.accountHint') }}</p></div>
                                <router-link class="account-register" to="/register">{{ $t('freePage.createAccount') }} <svg-icon icon-class="arrow-up-right" /></router-link>
                            </aside>
                            <details class="nodes-details" open>
                                <summary>{{ $t('user.free.nodeLinks') }} <span>{{ links.length }}</span></summary>
                                <div class="links">
                                    <div
                                        v-for="(link, index) in links"
                                        :key="`${link}-${index}`"
                                        class="link-block node-block"
                                    >
                                        <p>{{ getLinkLabel(link, index) }}</p>
                                        <div class="link-row">
                                            <button type="button" class="link-text" @click="copyText(link)">
                                                {{ link }}
                                            </button>
                                            <div class="link-actions">
                                                <el-button
                                                    class="link-action"
                                                    :aria-label="$t('user.info.qrcode')"
                                                    type="primary"
                                                    plain
                                                    size="small"
                                                    @click="showQRCode(link)"
                                                >
                                                    <el-tooltip
                                                        :content="$t('user.info.qrcode')"
                                                        placement="top"
                                                    >
                                                        <el-icon><Grid /></el-icon>
                                                    </el-tooltip>
                                                </el-button>
                                                <el-button
                                                    class="link-action"
                                                    :aria-label="$t('user.info.openLink')"
                                                    type="info"
                                                    plain
                                                    size="small"
                                                    @click="openLink(link)"
                                                >
                                                    <el-tooltip
                                                        :content="$t('user.info.openLink')"
                                                        placement="top"
                                                    >
                                                        <el-icon><LinkIcon /></el-icon>
                                                    </el-tooltip>
                                                </el-button>
                                            </div>
                                        </div>
                                    </div>
                                    <p v-if="!links.length" class="empty-text">
                                        {{ $t('user.free.emptyLinks') }}
                                    </p>
                                </div>

                            </details>
                        </template>
                        <section id="free-plans" class="plans-section" aria-labelledby="free-plans-title">
                            <div class="plans-heading">
                                <h2 id="free-plans-title">{{ $t('user.free.planListTitle') }}</h2>
                                <p>{{ $t('freePage.plansHint') }}</p>
                            </div>
                            <p v-if="plansLoading" class="plan-state" role="status">{{ $t('freePage.loading') }}</p>
                            <div v-else-if="plansError" class="plan-state" role="alert">
                                <p>{{ $t('freePage.plansError') }}</p>
                                <el-button size="small" @click="getPlanList">{{ $t('freePage.retry') }}</el-button>
                            </div>
                            <ul v-else-if="paidPlans.length" class="plan-list">
                                <li v-for="plan in paidPlans" :key="plan.name">
                                    <button type="button" class="plan-option" @click="openPlanDialog(plan)">
                                        <span class="plan-option-heading">
                                            <span class="plan-label">{{ getPlanLabel(plan) }}</span>
                                            <span class="plan-price"><span class="plan-currency">¥</span>{{ formatPlanPrice(plan.price) }}</span>
                                        </span>
                                        <span class="plan-facts">
                                            <span>{{ $t('planPresentation.days', { count: plan.duration_days }) }}</span>
                                            <span>{{ $t('planPresentation.totalTraffic') }} {{ plan.total_data_gb }} GB</span>
                                        </span>
                                        <span class="plan-option-footer">
                                            <span class="plan-payment-note">{{ getPlanPaymentNote(plan) }}</span>
                                            <span class="plan-select">{{ $t('freePage.choosePlan') }} <span aria-hidden="true">→</span></span>
                                        </span>
                                    </button>
                                </li>
                            </ul>
                            <p v-else class="plan-state">{{ $t('user.free.emptyPlans') }}</p>
                            <p class="plan-traffic-note">{{ $t('planPresentation.trafficRule') }}</p>
                            <details class="plan-notice">
                                <summary>{{ $t('planPresentation.noticeTitle') }}</summary>
                                <plan-service-notice :support-url="supportBotLink" />
                            </details>
                        </section>
                    </div>
                    <div v-if="!freeLoading && !freeError" class="access-primary">
                <div class="trial-card">
                    <p class="subtitle">{{ $t('user.free.trialTitle') }}</p>
                    <p class="trial-description">
                        {{ $t('user.free.trialDescription') }}
                    </p>
                    <div v-if="trialLink" class="link-row trial-row">
                        <button type="button"
                            class="link-text trial-link-text"
                            @click="copyText(trialLink)"
                        >
                            {{ trialLink }}
                        </button>
                        <div class="link-actions">
                            <el-button
                                class="link-action"
                                    :aria-label="$t('freePage.copyTrial')"
                                type="primary"
                                plain
                                size="small"
                                @click="handleTrialClick"
                            >
                                {{ $t('freePage.copyTrial') }}
                            </el-button>
                            <el-button
                                class="link-action"
                                    :aria-label="$t('user.info.qrcode')"
                                type="info"
                                plain
                                size="small"
                                @click="showQRCode(trialLink)"
                            >
                                <el-tooltip
                                    :content="$t('user.info.qrcode')"
                                    placement="top"
                                >
                                    <el-icon><Grid /></el-icon>
                                </el-tooltip>
                            </el-button>
                            <el-button
                                class="link-action"
                                    :aria-label="$t('user.info.openLink')"
                                type="success"
                                plain
                                size="small"
                                @click="openLink(trialLink)"
                            >
                                <el-tooltip
                                    :content="$t('user.info.openLink')"
                                    placement="top"
                                >
                                    <el-icon><LinkIcon /></el-icon>
                                </el-tooltip>
                            </el-button>
                        </div>
                    </div>
                    <p v-else class="empty-text">
                        {{ $t('user.free.trialNoLink') }}
                    </p>
                    <p class="trial-note">
                        {{
                            trialUsed
                                ? $t('user.free.trialRegisterHint')
                                : $t('user.free.trialLimitHint')
                        }}
                    </p>
                </div>

                <div class="tutorial-card">
                    <p class="subtitle">{{ $t('user.free.tutorialTitle') }}</p>
                    <div
                        v-if="subscribeUrl"
                        class="link-block subscribe-block tutorial-subscribe"
                    >
                        <p class="subscribe-label">
                            {{ $t('user.free.subscriptionAddress') }}
                        </p>
                        <div class="link-row">
                            <button type="button"
                                class="link-text"
                                @click="copyText(subscribeUrl)"
                            >
                                {{ subscribeUrl }}
                            </button>
                            <div class="link-actions">
                                <el-button
                                    class="link-action"
                                    :aria-label="$t('user.info.qrcode')"
                                    type="primary"
                                    plain
                                    size="small"
                                    @click="showQRCode(subscribeUrl)"
                                >
                                    <el-tooltip
                                        :content="$t('user.info.qrcode')"
                                        placement="top"
                                    >
                                        <el-icon><Grid /></el-icon>
                                    </el-tooltip>
                                </el-button>
                                <el-button
                                    class="link-action"
                                    :aria-label="$t('user.info.openLink')"
                                    type="info"
                                    plain
                                    size="small"
                                    @click="openClash(subscribeUrl)"
                                >
                                    <el-tooltip
                                        :content="$t('user.info.openLink')"
                                        placement="top"
                                    >
                                        <el-icon><LinkIcon /></el-icon>
                                    </el-tooltip>
                                </el-button>
                            </div>
                        </div>
                    </div>
                    <setup-guide :subscription-url="subscribeUrl" :support-url="supportBotLink" />
                </div>

                    </div>

                </div>
            </section>
            <section class="help-banner"><div><h2>{{ $t('freePage.helpTitle') }}</h2><p>{{ $t('freePage.helpHint') }}</p></div><a :href="supportBotLink" target="_blank" rel="noopener noreferrer"><svg-icon icon-class="customer-service" /> {{ $t('sidebar.customerService') }} <svg-icon icon-class="arrow-up-right" /></a></section>
            <footer class="free-footer"><GiftStoreLink placement="home" /><span>{{ settingsStore.docTitle || 'PP' }} · {{ $t('loginPage.footer') }}</span><button type="button" @click="openTelegramChannel"><svg-icon icon-class="telegram" /> Telegram <svg-icon icon-class="arrow-up-right" /></button></footer>
        </div>
        <qr-code-dialog v-model="qrcodeVisible" :value="shareLink" @closed="shareLink = ''" />

        <el-dialog
            class="workspace-dialog plan-dialog"
            align-center
            :title="selectedPlan ? getPlanLabel(selectedPlan) : ''"
            v-model="planDialogVisible"
            :width="planDialogWidth"
            :show-close="true"
            :close-on-click-modal="!planCodeSent && !planOrderCreated"
            :close-on-press-escape="!planCodeSent && !planOrderCreated"
        >
            <div v-if="selectedPlan" class="plan-dialog-content">
                <plan-purchase-summary v-if="!['success', 'paid'].includes(orderPollingState)" :plan="selectedPlan" :support-url="supportBotLink" :compact="planOrderCreated" />
                <template v-if="!planOrderCreated">
                    <div class="plan-input-row">
                        <el-input
                            v-model="planEmail"
                            type="email"
                            :placeholder="$t('user.free.planEmailPlaceholder')"
                            clearable
                        />
                        <el-button
                            type="primary"
                            class="plan-send-btn"
                            :disabled="!isPlanEmailValid || (planCodeSent && planResendCountdown > 0)"
                            @click="handleGetPlanCode"
                        >
                            <span v-if="planCodeSent && planResendCountdown > 0"
                                >{{ planResendCountdown }}s</span
                            >
                            <span v-else>{{ $t('user.free.getCode') }}</span>
                        </el-button>
                    </div>
                    <p class="plan-dialog-tip">
                        {{ $t('user.free.planEmailTip') }}
                    </p>
                    <transition name="plan-fade">
                        <div v-if="planCodeSent" class="plan-code-section">
                            <div class="plan-code-row">
                                <input
                                    v-for="(_, index) in planCodeDigits"
                                    :key="`plan-code-${index}`"
                                    :ref="setPlanCodeRef"
                                    v-model="planCodeDigits[index]"
                                    class="plan-code-input"
                                    type="text"
                                    inputmode="numeric"
                                    maxlength="1"
                                    @input="handlePlanCodeInput(index, $event)"
                                    @keydown="
                                        handlePlanCodeKeydown(index, $event)
                                    "
                                    @paste="handlePlanCodePaste($event)"
                                />
                            </div>
                            <el-button
                                type="primary"
                                class="plan-submit-btn"
                                :disabled="!isPlanCodeComplete"
                                @click="handleCreatePlanOrder"
                            >
                                {{ $t('user.free.createOrder') }}
                            </el-button>
                        </div>
                    </transition>
                </template>
                <template v-else>
                    <div v-if="orderPollingState === 'pending'">
                        <qr-code-card
                            v-if="selectedPlanImage"
                            :image="selectedPlanImage"
                            :image-alt="getPlanLabel(selectedPlan)"
                            :label="$t('qrCode.payment')"
                            :hint="$t('qrCode.paymentHint')"
                        />
                        <p v-else class="empty-text">
                            {{ $t('user.free.planQrEmpty') }}
                        </p>
                        <div class="plan-order-status">
                            <div class="order-checking-row">
                                <span class="plan-order-spinner"></span>
                                <span>{{ $t('user.free.orderChecking') }}</span>
                            </div>
                            <p>{{ $t('user.free.paymentNote') }}</p>
                            <span
                                class="copy-value"
                                @click="copyText(orderName)"
                                >{{ orderName }}</span
                            >
                            <p>{{ $t('user.free.clickToCopyNote') }}</p>
                        </div>
                    </div>
                    <div
                        v-else-if="
                            orderPollingState === 'success' ||
                            orderPollingState === 'paid'
                        "
                        class="plan-order-status plan-success"
                    >
                        <div class="plan-success-icon">✓</div>
                        <p class="plan-success-title">
                            {{ $t('user.free.paySuccessTitle') }}
                        </p>
                        <p class="plan-success-desc">
                            {{ $t('user.free.paySuccessSent') }}
                            <strong>{{ planEmail }}</strong>
                        </p>
                        <div class="plan-success-meta">
                            <p>{{ $t('user.pay.completedOrderLabel') }}</p>
                            <button
                                type="button"
                                class="copy-value"
                                @click="copyText(orderName)"
                                >{{ orderName }}</button
                            >
                            <p>{{ $t('user.pay.completedOrderHint') }}</p>
                        </div>
                        <div class="plan-success-steps">
                            <p class="plan-success-steps-title">
                                {{ $t('user.free.paySuccessStepTitle') }}
                            </p>
                            <ol class="plan-success-steps-list">
                                <li>{{ $t('user.free.paySuccessStep1') }}</li>
                                <li>
                                    {{ $t('user.free.paySuccessStep2Prefix') }}
                                    <router-link
                                        class="inline-link"
                                        to="/login"
                                    >
                                        {{
                                            $t('user.free.paySuccessStep2Link')
                                        }}
                                    </router-link>
                                    {{ $t('user.free.paySuccessStep2Suffix') }}
                                </li>
                                <li>
                                    {{ $t('user.free.paySuccessStep3Prefix') }}
                                    <a
                                        class="inline-link"
                                        :href="supportBotLink"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        {{
                                            $t('user.free.paySuccessStep3Link')
                                        }}
                                    </a>
                                    {{ $t('user.free.paySuccessStep3Suffix') }}
                                </li>
                            </ol>
                        </div>
                        <div class="plan-success-actions">
                            <el-button type="primary" @click="goLogin">
                                {{ $t('user.free.paySuccessGoLogin') }}
                            </el-button>
                            <el-button plain @click="planDialogVisible = false">
                                {{ $t('user.free.paySuccessClose') }}
                            </el-button>
                        </div>
                    </div>
                    <div
                        v-else-if="isFailedOrderState"
                        class="plan-order-status"
                    >
                        <p>{{ $t('user.free.orderFail') }}</p>
                        <p class="order-status-label">
                            {{ $t('user.free.orderStatus') }}：{{
                                orderPollingState
                            }}
                        </p>
                    </div>
                </template>
            </div>
        </el-dialog>
    </main>
</template>

<script>
import { getPlanDisplayName, formatPlanAmount, getPlanPaymentNote } from '@/utils/planPresentation'
import QrCodeDialog from '@/components/QrCodeDialog'
import QrCodeCard from '@/components/QrCodeCard'
import BrandLogo from '@/components/BrandLogo'
import { generateOrder, orderStatus, sendCode } from '@/api/email'
import { planList } from '@/api/plan'
import { freeUserInfo } from '@/api/user'
import { useSettingsStore } from '@/store/settings'
import { readableBytes } from '@/utils/common'
import { Grid, Link as LinkIcon } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const BASE_URL = import.meta.env.BASE_URL || '/'
const SUPPORT_BOT_LINK = 'https://t.me/TrojanAccess_bot?start=help'
const mailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default {
    name: 'FreePage',
    setup() { return { settingsStore: useSettingsStore() } },
    components: {
        QrCodeDialog,
        QrCodeCard,
        BrandLogo,
        Grid,
        LinkIcon,
    },
    data() {
        return {
            freeLoading: true,
            freeError: false,
            plansLoading: true,
            plansError: false,
            subscribeUrl: '',
            links: [],
            plans: [],
            selectedPlan: null,
            planDialogVisible: false,
            planEmail: '',
            planOrderCreated: false,
            planCodeDigits: ['', '', '', '', '', ''],
            planCodeRefs: [],
            planCodeSent: false,
            planResendCountdown: 0,
            planResendTimer: null,
            qrcodeVisible: false,
            trialUsed: false,
            shareLink: '',
            orderPollingInterval: null,
            orderName: '',
            orderPollingState: 'idle',
            account: {
                username: '',
                uuid: '',
                password: '',
                used: '0 Bytes',
                quota: '0 Bytes',
                expiryDate: '',
            },

        }
    },
    created() {
        this.getFreeUserInfo()
        this.getPlanList()
    },
    beforeUnmount() {
        this.stopOrderPolling()
        clearInterval(this.planResendTimer)
    },
    watch: {
        pageTitle: {
            immediate: true,
            handler(title) { if (['/', '/free'].includes(this.$route.path)) document.title = title },
        },
        planDialogVisible(newVal) {
            if (!newVal) {
                this.stopOrderPolling()
                this.selectedPlan = null
                this.planOrderCreated = false
                this.planCodeDigits = ['', '', '', '', '', '']
                this.planCodeRefs = []
                this.planCodeSent = false
                this.planResendCountdown = 0
                clearInterval(this.planResendTimer)
                this.orderName = ''
                this.orderPollingState = 'idle'
            }
        },
    },
    methods: {
        toggleLanguage() {
            const language = this.$i18n.locale === 'zh' ? 'en' : 'zh'
            this.$i18n.locale = language
            localStorage.setItem('language', language)
        },
        scrollToSection(id) {
            document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'auto' })
        },
        decodeBase64(text) {
            if (!text) {
                return ''
            }
            try {
                return atob(text)
            } catch (error) {
                return text
            }
        },
        async copyText(text) {
            try {
                await navigator.clipboard.writeText(text)
                ElMessage.success(this.$t('user.info.copySuccess'))
                return true
            } catch (error) {
                ElMessage.error(this.$t('user.info.copyFail'))
                return false
            }
        },
        async handleTrialClick() {
            if (!this.trialLink) {
                return
            }
            this.trialUsed = await this.copyText(this.trialLink)
        },
        buildSubscribeUrl(username, encodedPassword) {
            if (!username || !encodedPassword) {
                return ''
            }
            const decodedPassword = this.decodeBase64(encodedPassword)
            const userInfo = btoa(
                `{"user": "${username}", "pass": "${decodedPassword}"}`,
            )
            return `${window.location.origin}/trojan/user/subscribe?token=${userInfo}`
        },
        getLinkLabel(link, index) {
            const protocol = String(link || '')
                .split('://')[0]
                .trim()
                .toLowerCase()

            const protocolMap = {
                trojan: 'TROJAN',
                vless: 'VLESS',
                hysteria2: 'HYSTERIA2',
                hy2: 'HYSTERIA2',
            }

            const label =
                protocolMap[protocol] ||
                `${this.$t('user.info.linkName')} ${index + 1}`

            return `${label} ${this.$t('user.info.nodeSuffix')}(${this.$t('user.info.clickToCopy')})`
        },
        formatPlanPrice(price) {
            return formatPlanAmount(price)
        },
        resolvePlanImage(path) {
            if (!path) {
                return ''
            }
            if (/^https?:\/\//.test(path)) {
                return path
            }
            const normalizedBase = BASE_URL.endsWith('/')
                ? BASE_URL
                : `${BASE_URL}/`
            const normalizedPath = String(path).replace(/^\/+/, '')
            return `${normalizedBase}${normalizedPath}`
        },
        getPlanLabel(plan) {
            return getPlanDisplayName(plan, this.$t)
        },
        getPlanPaymentNote(plan) {
            return getPlanPaymentNote(plan, this.$t)
        },
        async getFreeUserInfo() {
            this.freeLoading = true
            this.freeError = false
            try {
                const result = await freeUserInfo()
                if (result.code !== 200 || result.message !== 'success') {
                    ElMessage.error(
                        result.message || this.$t('user.free.fetchFail'),
                    )
                    this.freeError = true
                    return
                }
                const data = result.data || {}
                const userinfo = data.userinfo || {}
                const links = Array.isArray(data.links) ? data.links : []
                const upload = Number(userinfo.Upload ?? 0)
                const download = Number(userinfo.Download ?? 0)
                const used = upload + download
                const quota = Number(userinfo.Quota ?? 0)
                this.links = links
                this.subscribeUrl =
                    this.buildSubscribeUrl(
                        userinfo.Username || '',
                        userinfo.Password || '',
                    ) ||
                    links[0] ||
                    ''
                this.account = {
                    username: userinfo.Username || '',
                    uuid: userinfo.UUID || '',
                    password: this.decodeBase64(userinfo.Password || ''),
                    used: readableBytes(used),
                    quota:
                        quota === -1
                            ? this.$t('user.unlimit')
                            : readableBytes(quota),
                    expiryDate: userinfo.ExpiryDate || '',
                }
            } catch (error) {
                this.freeError = true
            } finally {
                this.freeLoading = false
            }
        },
        async getPlanList() {
            this.plansLoading = true
            this.plansError = false
            try {
                const result = await planList()
                if (result.code !== 200 || result.message !== 'success') {
                    this.plansError = true
                    return
                }
                this.plans = Array.isArray(result.data) ? result.data : []
            } catch (error) {
                this.plans = []
                this.plansError = true
            } finally {
                this.plansLoading = false
            }
        },

        openPlanDialog(plan) {
            if (!plan || String(plan.name || '').toLowerCase() === 'free') {
                return
            }
            if (String(plan.name || '').toLowerCase() === 'welcome') {
                this.$router.push('/register').catch(() => {})
                return
            }
            this.stopOrderPolling()
            this.selectedPlan = plan || null
            this.planEmail = ''
            this.planOrderCreated = false
            this.planCodeDigits = ['', '', '', '', '', '']
            this.planCodeRefs = []
            this.planCodeSent = false
            this.planResendCountdown = 0
            clearInterval(this.planResendTimer)
            this.orderName = ''
            this.orderPollingState = 'idle'
            this.planDialogVisible = true
        },
        async handleGetPlanCode() {
            if (!this.planEmail || !mailReg.test(this.planEmail)) {
                ElMessage.error(this.$t('mailError'))
                return
            }
            const formData = new FormData()
            formData.set('email', this.planEmail)
            const result = await sendCode(formData)
            if (result.code !== 200 || result.message !== 'success') {
                return
            }
            ElMessage.success(this.$t('user.free.codeSent'))
            this.planCodeSent = true
            this.planCodeDigits = ['', '', '', '', '', '']
            this.planCodeRefs = []
            this.startPlanResendCountdown()
            this.$nextTick(() => {
                const firstInput = this.planCodeRefs[0]
                if (firstInput?.focus) {
                    firstInput.focus()
                }
            })
        },

        startPlanResendCountdown() {
            this.planResendCountdown = 60
            clearInterval(this.planResendTimer)
            this.planResendTimer = setInterval(() => {
                if (this.planResendCountdown <= 1) {
                    clearInterval(this.planResendTimer)
                    this.planResendCountdown = 0
                } else {
                    this.planResendCountdown--
                }
            }, 1000)
        },
        setPlanCodeRef(el) {
            if (!el) {
                return
            }
            if (!this.planCodeRefs.includes(el)) {
                this.planCodeRefs.push(el)
            }
        },
        handlePlanCodeInput(index, event) {
            const value = String(event?.target?.value || '').replace(/\D/g, '')
            this.planCodeDigits[index] = value.slice(-1)
            if (value && index < this.planCodeRefs.length - 1) {
                this.planCodeRefs[index + 1]?.focus?.()
            }
        },
        handlePlanCodeKeydown(index, event) {
            if (
                event.key === 'Backspace' &&
                !this.planCodeDigits[index] &&
                index > 0
            ) {
                this.planCodeRefs[index - 1]?.focus?.()
            }
        },
        handlePlanCodePaste(event) {
            const text = (
                event.clipboardData || event.originalEvent?.clipboardData
            )
                ?.getData('text')
                .replace(/\D/g, '')
                .slice(0, 6)
            if (!text) return
            event.preventDefault()
            text.split('').forEach((ch, i) => {
                this.planCodeDigits[i] = ch
            })
            const nextIndex = Math.min(text.length, 5)
            this.$nextTick(() => this.planCodeRefs[nextIndex]?.focus?.())
        },
        async handleCreatePlanOrder() {
            if (!this.planEmail || !mailReg.test(this.planEmail)) {
                ElMessage.error(this.$t('mailError'))
                return
            }
            if (this.planCodeDigits.join('').length !== 6) {
                ElMessage.error(this.$t('user.free.codeInvalid'))
                return
            }
            const formData = new FormData()
            formData.set('email', this.planEmail)
            formData.set('code', this.planCodeDigits.join(''))
            formData.set('plan_name', this.selectedPlan.name)
            try {
                const result = await generateOrder(formData)
                if (result.code !== 200 || result.message !== 'success') {
                    ElMessage.error(
                        result.message || this.$t('user.free.orderCreateFail'),
                    )
                    return
                }
                this.planOrderCreated = true
                this.orderName = result.data?.order_name || ''
                this.orderPollingState = 'pending'
                this.startOrderPolling()
            } catch (error) {
                ElMessage.error(this.$t('user.free.orderCreateFail'))
            }
        },
        openTelegramChannel() {
            window.open('https://t.me/trojan100', '_blank', 'noopener,noreferrer')
        },
        showQRCode(url) {
            this.shareLink = url
            this.qrcodeVisible = true
        },

        openLink(url) {
            if (!url) return
            window.open(url, '_blank', 'noopener,noreferrer')
        },
        openClash(url) {
            if (!url) return
            window.location.href = `clash://install-config?url=${url}`
        },
        goLogin() {
            this.$router.push('/login').catch(() => {})
        },
        startOrderPolling() {
            this.stopOrderPolling() // 确保没有重复的轮询
            this.orderStatus() // 立即调用一次
            this.orderPollingInterval = setInterval(() => {
                this.orderStatus()
            }, 5000) // 每5秒调用一次
        },
        stopOrderPolling() {
            if (this.orderPollingInterval) {
                clearInterval(this.orderPollingInterval)
                this.orderPollingInterval = null
            }
        },
        async orderStatus() {
            if (
                !this.planEmail ||
                !this.planCodeDigits.join('') ||
                !this.orderName
            ) {
                return
            }
            const formData = new FormData()
            formData.set('email', this.planEmail)
            formData.set('code', this.planCodeDigits.join(''))
            formData.set('order_name', this.orderName)
            try {
                const result = await orderStatus(formData)
                if (result.code === 200 && result.message === 'success') {
                    const data = result.data || {}
                    const status = data.status
                    if (status === 'success' || status === 'paid') {
                        this.stopOrderPolling()
                        this.orderPollingState = status
                        const successMessage = `${this.$t('user.free.paymentSuccess')}${this.planEmail}`
                        ElMessage.success(successMessage)
                    } else if (status === 'pending') {
                        // 继续轮询，等待支付
                    } else {
                        // fail / expired / refunded 及其他终态，停止轮询并显示当前状态
                        this.stopOrderPolling()
                        this.orderPollingState = status
                        this.planOrderCreated = false
                        const statusMsgKey = `user.free.orderStatus${status.charAt(0).toUpperCase() + status.slice(1)}`
                        ElMessage.error(
                            this.$te(statusMsgKey)
                                ? this.$t(statusMsgKey)
                                : this.$t('user.free.orderFail'),
                        )
                        this.planDialogVisible = false
                    }
                }
            } catch (error) {
                console.error('Order status check failed:', error)
            }
        },
    },
    computed: {
        pageTitle() { return `${this.settingsStore.docTitle || 'PP'} · ${this.$t('user.free.entry')}` },
        isFailedOrderState() {
            const state = this.orderPollingState
            return (
                state &&
                state !== 'idle' &&
                state !== 'pending' &&
                state !== 'success' &&
                state !== 'paid'
            )
        },
        paidPlans() {
            return (this.plans || []).filter((plan) => {
                const name = String(plan?.name || '').toLowerCase()
                return name && name !== 'free'
            })
        },
        isPlanEmailValid() {
            return mailReg.test(this.planEmail)
        },
        planDialogWidth() {
            return (typeof window !== 'undefined' ? window.innerWidth : 1024) <= 480
                ? '92%'
                : '420px'
        },
        isPlanCodeComplete() {
            return this.planCodeDigits.join('').length === 6
        },
        selectedPlanImage() {
            return this.resolvePlanImage(this.selectedPlan?.image_path || '')
        },
        trialLink() {
            return this.links[0] || this.subscribeUrl || ''
        },
        supportBotLink() {
            return SUPPORT_BOT_LINK
        },
    },
}
</script>

<style lang="scss" scoped>
.plan-dialog.el-dialog {
    max-width: calc(100vw - 32px);
    box-sizing: border-box;
}

.free-page {
    min-height: 100%;
    width: 100%;
    background-color: #f7f8fc;
    color: var(--el-text-color-primary);
    overflow-x: hidden;
}

.subtitle {
    display: block;
    margin: 0 0 10px;
    font-size: 14px;
    font-weight: 700;
}

.links {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.link-block {
    padding: 10px 14px;
    border-radius: 8px;
    border: 1px solid var(--el-border-color-lighter);
}

.link-block + .link-block {
    margin-top: 8px;
}

.subscribe-block {
    margin-bottom: 0;
}

.subscribe-label,
.node-block > p {
    margin: 0 0 6px;
    font-size: 13px;
    font-weight: 600;
    color: var(--el-text-color-secondary);
}

.tutorial-subscribe {
    margin-bottom: 12px;
}

.tutorial-card {
    border: 1px solid var(--el-border-color-lighter);
}

.tutorial-card .subscribe-block {
    margin-bottom: 14px;
}

.link-row {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: nowrap;
}

.link-actions {
    display: flex;
    flex-wrap: nowrap;
    margin-top: 2px;
    margin-left: auto;
    transition:
        opacity 0.15s ease,
        transform 0.15s ease;
}

.trial-description {
    margin: 6px 0 10px;
    color: var(--el-text-color-secondary);
    font-size: 13px;
    line-height: 1.7;
}

.trial-note {
    margin: 8px 0 0;
    color: var(--el-text-color-secondary);
    font-size: 12px;
}

.trial-row .link-actions {
    opacity: 1;
    transform: none;
    pointer-events: auto;
}

.trial-link-text {
    white-space: normal;
}

.link-action {
    padding: 0 6px;
    min-width: 30px;
}

.link-action :deep(.el-icon) {
    margin-right: 0;
}

.link-row:hover .link-actions,
.link-row:focus-within .link-actions {
    opacity: 1;
    transform: translateY(0);
    pointer-events: auto;
}

@media (max-width: 768px) {

    .link-row {
        flex-wrap: wrap;
        align-items: flex-start;
    }

    .link-text {
        white-space: normal;
        overflow: visible;
        text-overflow: clip;
    }

    .link-actions {
        opacity: 1;
        transform: none;
        pointer-events: auto;
    }
}

.link-text {
    margin: 0;
    cursor: pointer;
    text-decoration: underline;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.copy-value {
    color: var(--el-color-primary);
    cursor: pointer;
    text-decoration: underline;
}

.plan-dialog-content {
    display: flex;
    flex-direction: column;
    gap: 12px;
}


.plan-dialog-tip {
    margin: -4px 0 0;
    color: var(--el-text-color-secondary);
    font-size: 12px;
}

.plan-input-row {
    display: flex;
    gap: 0;
    border: 1px solid var(--el-border-color);
    border-radius: 8px;
    overflow: hidden;

    :deep(.el-input__wrapper) {
        border-radius: 0;
        box-shadow: none !important;
    }

    .plan-send-btn {
        flex-shrink: 0;
        border-radius: 0 8px 8px 0;
        white-space: nowrap;
    }
}

.plan-code-section {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.plan-submit-btn {
    width: 100%;
}

.plan-code-row {
    display: flex;
    gap: 8px;
    justify-content: space-between;
}

.plan-code-input {
    width: 44px;
    height: 44px;
    border: 1px solid var(--el-border-color);
    border-radius: 10px;
    text-align: center;
    font-size: 18px;
    font-weight: 600;
    background: var(--el-bg-color);
    color: var(--el-text-color-primary);
    outline: none;
}

.plan-code-input:focus {
    border-color: var(--el-color-primary);
    box-shadow: 0 0 0 2px var(--el-color-primary-light-8);
}

@media (max-width: 360px) {
    .plan-code-row {
        flex-wrap: wrap;
        justify-content: center;
        gap: 6px;
    }

    .plan-code-input {
        width: 40px;
        height: 40px;
        border-radius: 9px;
        font-size: 16px;
    }
}

.plan-order-status {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    color: var(--el-color-primary);
    font-weight: 600;
}

.plan-success {
    color: var(--el-text-color-primary);
    font-weight: 500;
}

.plan-success-icon {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    background: linear-gradient(135deg, var(--el-color-primary), var(--el-color-primary-dark-2));
    border: 1px solid rgba(255, 255, 255, 0.08);
    color: #ffffff;
    font-size: 30px;
    font-weight: 800;
    line-height: 60px;
    text-align: center;
    margin-top: 6px;
}

.plan-success-title {
    margin: 0;
    font-size: 18px;
    font-weight: 700;
    color: var(--el-color-primary);
    text-align: center;
}

.plan-success-desc {
    margin: 0;
    text-align: center;
    color: var(--el-text-color-regular);
}

.plan-success-desc strong {
    font-weight: 800;
    color: var(--el-color-primary-dark-2);
}

.plan-success-meta {
    width: 100%;
    padding: 10px 12px;
    border-radius: 12px;
    border: 1px solid var(--el-border-color-lighter);
    background: var(--el-fill-color-extra-light);
    text-align: center;
}

.plan-success-meta p {
    margin: 0;
    color: var(--el-text-color-secondary);
    font-weight: 500;
}

.plan-success-steps {
    width: 100%;
    padding: 10px 12px;
    border-radius: 12px;
    border: 1px solid var(--el-border-color-lighter);
    background: var(--el-bg-color);
}

.plan-success-steps-title {
    margin: 0 0 6px;
    font-weight: 700;
}

.plan-success-steps-list {
    margin: 0;
    padding-left: 18px;
    color: var(--el-text-color-regular);
    line-height: 1.6;
}

.plan-success-actions {
    width: 100%;
    display: flex;
    gap: 10px;
}

.plan-success-actions :deep(.el-button) {
    flex: 1 1 0;
}

.inline-link {
    color: var(--el-color-primary);
    text-decoration: underline;
}

.inline-link:hover {
    opacity: 0.85;
}

.order-checking-row {
    display: flex;
    align-items: center;
    gap: 8px;
}

.plan-order-spinner {
    width: 16px;
    height: 16px;
    border: 2px solid var(--el-color-primary-light-7);
    border-top-color: var(--el-color-primary);
    border-radius: 50%;
    animation: plan-spin 0.9s linear infinite;
}

.plan-fade-enter-active,
.plan-fade-leave-active {
    transition:
        opacity 0.25s ease,
        transform 0.25s ease;
}
.plan-fade-enter-from,
.plan-fade-leave-to {
    opacity: 0;
    transform: translateY(-6px);
}

@keyframes plan-spin {
    from {
        transform: rotate(0deg);
    }

    to {
        transform: rotate(360deg);
    }
}
/* Use the same theme tokens and card rhythm as the account workspace. */
.page-width { width: min(1280px, calc(100% - 48px)); margin: 0 auto; }
.free-footer .gift-store { display: none; }
@media (max-width: 900px) {
    .free-header .gift-store { display: none; }
    .free-footer .gift-store { display: inline-flex; flex-basis: 100%; justify-content: center; }
}
.free-header { min-height: 76px; display: flex; align-items: center; justify-content: space-between; gap: 16px; border-bottom: 1px solid var(--el-border-color-light); }
.free-brand { display: flex; align-items: center; gap: 10px; font-size: 20px; font-weight: 600; }
.free-header nav { display: flex; align-items: center; gap: 20px; font-size: 13px; }
.language-button { padding: 8px 0; border: 0; background: transparent; color: var(--el-text-color-secondary); font: inherit; cursor: pointer; }
.nav-register, .primary-link { display: inline-flex; align-items: center; gap: 12px; padding: 11px 16px; border-radius: 9px; background: var(--el-color-primary); color: white; }
.free-content { padding-top: 24px; }
.free-hero { padding: 24px; border: 1px solid var(--el-border-color-light); border-radius: 17px; background: var(--el-bg-color); }
.hero-copy h1 { margin: 0 0 10px; font-size: 24px; font-weight: 600; line-height: 1.5; }
.hero-copy h1 span { color: var(--el-color-primary); }
.hero-copy > p { margin: 0; font-size: 13px; line-height: 1.8; color: var(--el-text-color-secondary); }
.hero-actions { display: flex; flex-wrap: wrap; gap: 20px; align-items: center; margin: 18px 0 12px; font-size: 13px; }
.secondary-link { color: var(--el-color-primary-dark-2); }
.hero-tags { display: flex; flex-wrap: wrap; gap: 16px; color: var(--el-text-color-secondary); font-size: 12px; }
.quick-steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; list-style: none; padding: 0; margin: 20px 0 28px; }
.quick-steps li { display: flex; gap: 12px; padding: 16px; background: var(--el-bg-color); border: 1px solid var(--el-border-color-light); border-radius: 12px; }
.quick-steps li > span { color: var(--el-color-primary); font-weight: 600; }
.quick-steps strong { font-size: 13px; font-weight: 600; }
.quick-steps p { margin: 6px 0 0; font-size: 12px; line-height: 1.7; color: var(--el-text-color-secondary); }
.section-heading { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 8px 20px; margin-bottom: 16px; }
.section-heading h2 { margin: 0; font-size: 18px; font-weight: 600; }
.section-caption { font-size: 12px; line-height: 1.7; color: var(--el-text-color-secondary); }
.access-section, .plans-section { scroll-margin-top: 20px; margin-bottom: 28px; }
.access-grid { display: grid; grid-template-columns: 320px minmax(0, 1fr); gap: 20px; align-items: start; }
.access-sidebar { display: grid; gap: 20px; min-width: 0; }

.access-primary { min-width: 0; }
.trial-card, .tutorial-card, .account-panel, .nodes-details, .load-state { padding: 22px; background: var(--el-bg-color); border: 1px solid var(--el-border-color-light); border-radius: 17px; }
.trial-card { margin-bottom: 20px; }
.subtitle { font-size: 16px; font-weight: 600; }
.trial-row { margin: 14px 0; padding: 12px; border-radius: 9px; background: var(--el-fill-color-lighter); flex-wrap: wrap; }
.trial-row .link-text { flex-basis: 100%; }
.trial-row .link-actions { margin-left: 0; }
.account-heading { display: flex; align-items: center; gap: 10px; color: var(--el-color-primary); }
.account-heading h3 { margin: 0; font-size: 16px; font-weight: 600; color: var(--el-text-color-primary); }
.account-metrics { margin: 20px 0; }
.account-metrics > div { padding: 12px 0; border-bottom: 1px solid var(--el-border-color-lighter); }
.account-metrics dt { font-size: 12px; color: var(--el-text-color-secondary); margin-bottom: 8px; }
.account-metrics dd { margin: 0; font-size: 14px; font-weight: 600; overflow-wrap: anywhere; }
.account-metrics dd > span { font-weight: 400; color: var(--el-text-color-secondary); }
.password-copy { padding: 0; border: 0; background: transparent; font: inherit; color: var(--el-color-primary-dark-2); cursor: pointer; text-align: left; overflow-wrap: anywhere; }
.password-copy span { font-size: 11px; margin-left: 6px; }
.account-note { display: flex; gap: 8px; color: var(--el-text-color-secondary); }
.account-note p { margin: 0; font-size: 12px; line-height: 1.7; }
.account-register { display: block; padding: 10px; margin-top: 18px; border: 1px solid var(--el-border-color); border-radius: 9px; text-align: center; font-size: 12px; color: var(--el-color-primary-dark-2); }
.nodes-details { min-width: 0; }
.nodes-details .link-row { flex-wrap: wrap; }
.nodes-details .link-text { flex-basis: 100%; white-space: normal; }
.nodes-details .link-actions { margin-left: 0; }
.nodes-details summary { cursor: pointer; font-size: 13px; }
.nodes-details summary span { margin-left: 8px; color: var(--el-color-primary); }
.nodes-details .links { margin-top: 16px; }
.link-text { min-width: 0; flex: 1; display: block; background: transparent; border: 0; padding: 0; font: inherit; font-size: 12px; line-height: 1.8; text-align: left; overflow-wrap: anywhere; color: var(--el-color-primary-dark-2); }
.link-actions { opacity: 1; transform: none; pointer-events: auto; flex-shrink: 0; gap: 6px; }
.link-actions .el-button + .el-button { margin-left: 0; }
.link-block { background: var(--el-fill-color-extra-light); }
.load-state, .empty-text { text-align: center; font-size: 13px; color: var(--el-text-color-secondary); }
.plans-section { min-width: 0; margin-bottom: 0; padding: 18px; background: var(--el-bg-color); border: 1px solid var(--el-border-color-light); border-radius: 17px; }
.plans-heading h2 { margin: 0; font-size: 16px; font-weight: 600; }
.plans-heading > p { margin: 6px 0 16px; color: var(--el-text-color-secondary); font-size: 12px; line-height: 1.7; }
.plan-list { display: grid; gap: 8px; margin: 0; padding: 0; list-style: none; }
.plan-list > li { min-width: 0; }
.plan-option { display: grid; gap: 7px; width: 100%; padding: 12px; border: 1px solid var(--el-border-color-light); border-radius: 10px; background: var(--el-bg-color); color: var(--el-text-color-primary); font: inherit; text-align: left; cursor: pointer; transition: border-color .15s ease, background-color .15s ease; }
.plan-option:hover, .plan-option:focus-visible { border-color: var(--el-color-primary-light-5); background: var(--el-color-primary-light-9); }
.plan-option-heading { display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 4px 10px; }
.plan-label { font-size: 13px; font-weight: 600; }
.plan-price { color: var(--el-color-primary); font-size: 21px; font-weight: 650; line-height: 1.3; font-variant-numeric: tabular-nums; }
.plan-currency { margin-right: 2px; font-size: 12px; font-weight: 400; }
.plan-facts { display: flex; flex-wrap: wrap; gap: 4px 12px; color: var(--el-text-color-secondary); font-size: 11px; line-height: 1.6; }
.plan-option-footer { display: flex; align-items: baseline; flex-wrap: wrap; justify-content: space-between; gap: 4px 8px; }
.plan-payment-note { color: var(--el-text-color-secondary); font-size: 10px; line-height: 1.6; }
.plan-select { margin-left: auto; color: var(--el-color-primary-dark-2); font-size: 11px; line-height: 1.6; white-space: nowrap; }
.plan-traffic-note { margin: 12px 0; color: var(--el-text-color-secondary); font-size: 11px; line-height: 1.7; }
.plan-notice { padding-top: 12px; border-top: 1px solid var(--el-border-color-lighter); }
.plan-notice > summary { color: var(--el-color-primary-dark-2); font-size: 12px; line-height: 1.8; cursor: pointer; }
.plan-notice :deep(.plan-service-notice) { margin: 10px 0 0; padding: 12px; }
.plan-state { margin: 0; padding: 12px 0; color: var(--el-text-color-secondary); font-size: 12px; line-height: 1.7; }
.help-banner { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 16px; padding: 22px; background: var(--el-bg-color); border: 1px solid var(--el-border-color-light); border-radius: 17px; margin-bottom: 24px; }
.help-banner h2 { margin: 0 0 8px; font-size: 16px; font-weight: 600; }
.help-banner p { margin: 0; font-size: 12px; color: var(--el-text-color-secondary); line-height: 1.7; }
.help-banner a { color: var(--el-color-primary-dark-2); font-size: 13px; }
.free-footer { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; padding-bottom: 24px; font-size: 11px; color: var(--el-text-color-secondary); }
.free-footer button { border: 0; background: transparent; padding: 0; font: inherit; color: inherit; cursor: pointer; }
.free-page :is(button, a, summary, [role='button']):focus-visible { outline: 2px solid var(--el-color-primary); outline-offset: 3px; }
.free-hero { display: grid; grid-template-columns: minmax(0, 1fr) 140px; align-items: center; gap: 28px; padding: 28px; }
.hero-copy h1 { font-size: clamp(26px, 2.4vw, 30px); line-height: 1.5; margin-bottom: 12px; }
.hero-copy > p { max-width: 720px; font-size: 15px; line-height: 1.8; }
.hero-actions { margin: 20px 0 14px; font-size: 15px; gap: 22px; }
.hero-actions .primary-link { min-height: 48px; box-sizing: border-box; padding: 12px 22px; }
.hero-tags { font-size: 14px; }
.hero-connect { display: grid; justify-items: center; align-content: center; gap: 12px; padding: 18px 0; border-radius: 16px; color: var(--el-text-color-secondary); font-size: 12px; }
.hero-connect-icon { display: grid; place-items: center; width: 96px; height: 96px; border-radius: 28px; background: var(--el-fill-color-extra-light); }
.hero-connect-icon img { width: 64px; height: 64px; }
.hero-connect:hover { color: var(--el-color-primary); background: var(--el-fill-color-extra-light); }
.quick-steps li { padding: 20px; gap: 14px; }
.quick-steps li > span { font-size: 22px; line-height: 1.5; }
.quick-steps strong { font-size: 16px; line-height: 1.7; }
.quick-steps p { font-size: 14px; }
@media (max-width: 768px) {
    .page-width { width: calc(100% - 32px); }
    .free-header nav { gap: 12px; }
    .free-brand { font-size: 17px; }
    .free-content { padding-top: 16px; }
    .free-hero, .trial-card, .tutorial-card, .account-panel, .nodes-details { padding: 18px; }
    .free-hero { grid-template-columns: minmax(0, 1fr); gap: 12px; }
    .hero-copy h1 { font-size: 26px; }
    .hero-connect { grid-template-columns: auto 1fr; justify-items: start; align-items: center; gap: 12px; padding: 8px 0; border-radius: 14px; }
    .hero-connect-icon { width: 52px; height: 52px; }
    .hero-connect-icon img { width: 36px; height: 36px; }
    .quick-steps { grid-template-columns: 1fr; gap: 8px; margin-bottom: 24px; }
    .quick-steps p { margin-top: 3px; }
    .access-grid { grid-template-columns: minmax(0, 1fr); gap: 16px; }
    .access-sidebar { gap: 16px; }
    .account-metrics { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 16px; }
    .account-metrics > div:last-child { grid-column: 1 / -1; }
    .link-row { flex-wrap: wrap; }
    .link-text { flex-basis: 100%; white-space: normal; }
    .link-actions { margin-left: 0; }
    :deep(.el-input__inner) { font-size: 16px; }
}
</style>
