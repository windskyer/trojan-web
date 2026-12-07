<template>
    <div class="workspace-page plans-page">
        <header class="plans-page-heading">
            <div><h1>{{ $t('route.plans') }}</h1><p>{{ $t('freePage.plansHint') }}</p></div>
            <router-link :to="accountRoute">{{ $t('accountLayout.backToAccount') }} →</router-link>
        </header>
        <section class="card plans-section" :aria-label="$t('user.info.planListTitle')">
            <div class="plans-account">
                <span>{{ $t('accountLayout.purchaseAccount') }}</span>
                <strong v-if="!accountLoading && !accountError">{{ user.email }}</strong>
                <span v-else-if="accountLoading" role="status">{{ $t('freePage.loading') }}</span>
                <span v-else role="alert">{{ $t('user.info.fetchFail') }} <button type="button" @click="getUserInfo">{{ $t('freePage.retry') }}</button></span>
            </div>
            <p v-if="plansLoading" class="plans-load-state" role="status">{{ $t('freePage.loading') }}</p>
            <div v-else-if="plansError" class="plans-load-state" role="alert"><p>{{ $t('freePage.plansError') }}</p><el-button @click="getPlanList">{{ $t('freePage.retry') }}</el-button></div>
            <div v-else-if="paidPlans.length > 0" class="plan-grid">
                <article
                    v-for="plan in paidPlans"
                    :key="plan.name"
                    class="plan-card"
                >
                    <h3 class="plan-label">{{ getPlanLabel(plan) }}</h3>
                    <span class="plan-quota-badge">{{ $t('planPresentation.validityQuota') }}</span>
                    <p class="plan-price"><span class="plan-currency">¥</span>{{ formatPlanPrice(plan.price) }}</p>
                    <p class="plan-payment-note">{{ getPlanPaymentNote(plan) }}</p>
                    <dl class="plan-features">
                        <div>
                            <dt>{{ $t('planPresentation.totalTraffic') }}</dt>
                            <dd>{{ plan.total_data_gb }}<span class="plan-unit">GB</span></dd>
                        </div>
                        <div>
                            <dt>{{ $t('planPresentation.validity') }}</dt>
                            <dd>{{ $t('planPresentation.days', { count: plan.duration_days }) }}</dd>
                        </div>
                    </dl>
                    <button type="button" class="plan-select" :disabled="accountLoading || accountError" @click="openPlanDialog(plan)">
                        {{ $t('freePage.choosePlan') }}
                        <span aria-hidden="true">→</span>
                    </button>
                </article>
            </div>
            <p v-else>{{ $t('user.info.emptyPlans') }}</p>
            <details class="plans-terms"><summary>{{ $t('planPresentation.noticeTitle') }}<small>{{ $t('accountLayout.planScopeHint') }}</small></summary><plan-service-notice :support-url="supportBotLink" /></details>
        </section>
        <el-dialog
            class="workspace-dialog plan-dialog"
            :title="selectedPlan ? getPlanLabel(selectedPlan) : ''"
            v-model="planDialogVisible"
            :width="planDialogWidth"
            :show-close="true"
            :close-on-click-modal="!planCodeSent && !planOrderCreated"
            :close-on-press-escape="!planCodeSent && !planOrderCreated"
        >
            <div v-if="selectedPlan" class="plan-dialog-content">
                <plan-purchase-summary :plan="selectedPlan" :support-url="supportBotLink" />

                <template v-if="!planOrderCreated">
                    <div class="plan-input-row">
                        <el-input
                            v-model="user.email"
                            type="email"
                            :placeholder="$t('user.free.planEmailPlaceholder')"
                            disabled
                        />
                        <el-button
                            type="primary"
                            class="plan-send-btn"
                            :disabled="planCodeSent && planResendCountdown > 0"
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
                            {{ $t('user.free.paySuccessUpdated') }}
                        </p>
                        <p class="plan-success-desc">
                            {{ $t('user.free.paySuccessSent') }}
                            <strong>{{ user.email }}</strong>
                        </p>
                        <div class="plan-success-meta">
                            <p>{{ $t('user.free.paymentNote') }}</p>
                            <span
                                class="copy-value"
                                @click="copyText(orderName)"
                                >{{ orderName }}</span
                            >
                            <p>{{ $t('user.free.clickToCopyNote') }}</p>
                            <p class="plan-success-fresh">
                                {{ $t('user.info.expiryDate') }}:
                                <strong>{{ user.expiryDate || '-' }}</strong>
                            </p>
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
                            <el-button
                                type="primary"
                                @click="planDialogVisible = false"
                            >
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
    </div>
</template>

<script>
import QrCodeCard from '@/components/QrCodeCard'
import { generateOrder, orderStatus, sendCode } from '@/api/email'
import { planList } from '@/api/plan'
import { userInfo } from '@/api/user'
import { getPlanDisplayName, formatPlanAmount, getPlanPaymentNote } from '@/utils/planPresentation'

const BASE_URL = import.meta.env.BASE_URL || '/'
const SUPPORT_BOT_LINK = 'https://t.me/TrojanAccess_bot?start=help'
const mailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default {
    name: 'PlansPage',
    components: { QrCodeCard },
    data() { return {
        user: { email: '', expiryDate: '' },
        plansLoading: true, plansError: false, accountLoading: true, accountError: false,
        pageActive: true,
        checkoutEpoch: 0,
        plans: [],
        planDialogVisible: false,
        selectedPlan: null,
        planOrderCreated: false,
        planCodeDigits: ['', '', '', '', '', ''],
        planCodeRefs: [],
        planCodeSent: false,
        planResendCountdown: 0,
        planResendTimer: null,
        orderPollingInterval: null,
        orderName: '',
        orderPollingState: 'idle',
        viewportWidth:
                typeof window !== 'undefined' ? window.innerWidth : 1024,
    } },
    created() { this.getUserInfo(); this.getPlanList() },
    mounted() { this.updateViewportWidth(); window.addEventListener('resize', this.updateViewportWidth, { passive: true }) },
    beforeUnmount() { this.pageActive = false; this.resetPlanDialogState(); window.removeEventListener('resize', this.updateViewportWidth) },
    watch: {
        planDialogVisible(visible) { if (!visible) this.resetPlanDialogState() },
        '$route.query.username'() { this.resetPlanDialogState(); this.getUserInfo() },
    },
    computed: {
        accountRoute() { const username = this.$route.query.username; return { path: '/user/info', query: username ? { username } : {} } },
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
        planDialogWidth() {
            return this.viewportWidth <= 480 ? '92%' : '420px'
        },
        paidPlans() {
            return (this.plans || []).filter((plan) => {
                const name = String(plan?.name || '').toLowerCase()
                return name && name !== 'free' && name !== 'welcome'
            })
        },
        isPlanCodeComplete() {
            return this.planCodeDigits.join('').length === 6
        },
        selectedPlanImage() {
            return this.resolvePlanImage(this.selectedPlan?.image_path || '')
        },
        supportBotLink() {
            return SUPPORT_BOT_LINK
        },
    },
    methods: {
        async getUserInfo() {
            this.accountLoading = true
            this.accountError = false
            const username = this.$route.query.username
            try {
                const result = await userInfo(username ? { username } : {})
                if (!this.pageActive || this.$route.query.username !== username) return
                const info = result.data?.userinfo || {}
                const email = info.email || info.Email || ''
                if (result.message !== 'success' || !mailReg.test(email)) throw Error('Account unavailable')
                this.user = { email, expiryDate: info.expiryDate || info.ExpiryDate || '' }
            } catch {
                if (this.pageActive && this.$route.query.username === username) this.accountError = true
            } finally {
                if (this.pageActive && this.$route.query.username === username) this.accountLoading = false
            }
        },
        async getPlanList() {
            this.plansLoading = true
            this.plansError = false
            try {
                const result = await planList()
                if (!this.pageActive) return
                if (result.code !== 200 || result.message !== 'success') throw Error('Plans unavailable')
                this.plans = Array.isArray(result.data) ? result.data : []
            } catch {
                if (this.pageActive) this.plansError = true
            } finally {
                if (this.pageActive) this.plansLoading = false
            }
        },
        updateViewportWidth() {
            this.viewportWidth = window.innerWidth || 1024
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
        async copyText(text) {
            try {
                await navigator.clipboard.writeText(text)
                this.$message.success(this.$t('user.info.copySuccess'))
            } catch (error) {
                this.$message.error(this.$t('user.info.copyFail'))
            }
        },
        resetPlanDialogState() {
            this.checkoutEpoch++
            this.stopOrderPolling()
            this.planDialogVisible = false
            this.selectedPlan = null
            this.planOrderCreated = false
            this.planCodeDigits = ['', '', '', '', '', '']
            this.planCodeRefs = []
            this.planCodeSent = false
            this.planResendCountdown = 0
            clearInterval(this.planResendTimer)
            this.orderName = ''
            this.orderPollingState = 'idle'
        },
        openPlanDialog(plan) {
            if (!this.user.email || this.accountLoading || this.accountError || !plan || ['free', 'welcome'].includes(String(plan.name || '').toLowerCase())) {
                return
            }
            this.stopOrderPolling()
            this.selectedPlan = plan || null
            this.planOrderCreated = false
            this.planCodeDigits = ['', '', '', '', '', '']
            this.planCodeRefs = []
            this.orderName = ''
            this.orderPollingState = 'idle'
            this.planDialogVisible = true
        },
        async handleGetPlanCode() {
            const epoch = this.checkoutEpoch
            const email = String(this.user.email || '')
            if (!email || !mailReg.test(email)) {
                this.$message.error(this.$t('mailError'))
                return
            }
            const formData = new FormData()
            formData.set('email', email)
            const result = await sendCode(formData)
            if (!this.pageActive || epoch !== this.checkoutEpoch || !this.planDialogVisible) return
            if (result.code !== 200 || result.message !== 'success') {
                return
            }
            this.$message.success(this.$t('user.free.codeSent'))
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
            const epoch = this.checkoutEpoch
            const email = String(this.user.email || '')
            if (!email || !mailReg.test(email)) {
                this.$message.error(this.$t('mailError'))
                return
            }
            if (this.planCodeDigits.join('').length !== 6) {
                this.$message.error(this.$t('user.free.codeInvalid'))
                return
            }
            if (!this.selectedPlan?.name) {
                return
            }
            const formData = new FormData()
            formData.set('email', email)
            formData.set('code', this.planCodeDigits.join(''))
            formData.set('plan_name', this.selectedPlan.name)
            try {
                const result = await generateOrder(formData)
                if (!this.pageActive || epoch !== this.checkoutEpoch || !this.planDialogVisible) return
                if (result.code !== 200 || result.message !== 'success') {
                    this.$message.error(
                        result.message || this.$t('user.free.orderCreateFail'),
                    )
                    return
                }
                this.planOrderCreated = true
                this.orderName = result.data?.order_name || ''
                this.orderPollingState = 'pending'
                this.startOrderPolling()
            } catch (error) {
                if (this.pageActive && epoch === this.checkoutEpoch) this.$message.error(this.$t('user.free.orderCreateFail'))
            }
        },
        startOrderPolling() {
            this.stopOrderPolling()
            this.checkOrderStatus()
            this.orderPollingInterval = setInterval(() => {
                this.checkOrderStatus()
            }, 5000)
        },
        stopOrderPolling() {
            if (this.orderPollingInterval) {
                clearInterval(this.orderPollingInterval)
                this.orderPollingInterval = null
            }
        },
        async checkOrderStatus() {
            const epoch = this.checkoutEpoch
            if (
                !this.user.email ||
                !this.planCodeDigits.join('') ||
                !this.orderName
            ) {
                return
            }
            const formData = new FormData()
            formData.set('email', String(this.user.email || ''))
            formData.set('code', this.planCodeDigits.join(''))
            formData.set('order_name', this.orderName)
            try {
                const result = await orderStatus(formData)
                if (!this.pageActive || epoch !== this.checkoutEpoch || !this.planDialogVisible) return
                if (result.code === 200 && result.message === 'success') {
                    const data = result.data || {}
                    const status = data.status
                    if (status === 'success' || status === 'paid') {
                        this.stopOrderPolling()
                        this.orderPollingState = status
                        this.$message.success(
                            `${this.$t('user.free.paymentSuccess')}${String(this.user.email || '')}`,
                        )
                        this.getUserInfo()
                    } else if (status === 'pending') {
                        // 继续轮询，等待支付
                    } else {
                        // fail / expired / refunded 及其他终态，停止轮询并显示当前状态
                        this.stopOrderPolling()
                        this.orderPollingState = status
                        this.planOrderCreated = false
                        const statusMsgKey = `user.free.orderStatus${status.charAt(0).toUpperCase() + status.slice(1)}`
                        this.$message.error(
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
}
</script>

<style scoped>
.card {
    min-width: 0;
    margin-bottom: 0;
    padding: 24px;
    border-radius: 17px;
    background: var(--el-bg-color);
    border: 1px solid var(--el-border-color-lighter);
}

.plans-section {
    container-type: inline-size;
    scroll-margin-top: calc(var(--workspace-header-height, 50px) + 20px);
}

.plans-section:focus-visible {
    outline: 2px solid var(--el-color-primary-light-5);
    outline-offset: 4px;
}

.plans-section .plans-hint {
    margin: 4px 0 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
    word-break: normal;
}

.plan-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
}

.plan-card {
    display: flex;
    flex-direction: column;
    min-width: 0;
    padding: 20px;
    border-radius: 14px;
    border: 1px solid var(--el-border-color-light);
    background: var(--el-bg-color);
    transition:
        transform 0.15s ease,
        box-shadow 0.15s ease,
        border-color 0.15s ease;
}

.plan-card:hover,
.plan-card:focus-within {
    transform: translateY(-2px);
    border-color: var(--el-color-primary-light-5);
    box-shadow: 0 10px 24px #8b67d414;
}

.plan-label {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
    line-height: 1.6;
    overflow-wrap: anywhere;
}


.plan-card .plan-price {
    margin: auto 0 0;
    padding: 20px 0 0;
    font-size: 30px;
    font-weight: 700;
    color: var(--el-color-primary);
    line-height: 1.2;
    letter-spacing: -0.8px;
    font-variant-numeric: tabular-nums;
    word-break: normal;
}

.plan-quota-badge {
    align-self: flex-start;
    margin-top: 10px;
    padding: 3px 8px;
    border-radius: 5px;
    background: var(--el-fill-color-light);
    color: var(--el-text-color-secondary);
    font-size: 11px;
    line-height: 1.5;
}

.plan-card .plan-payment-note {
    min-height: 36px;
    margin: 6px 0 14px;
    font-size: 11px;
    color: var(--el-text-color-secondary);
    line-height: 1.6;
    word-break: normal;
}

.plan-currency {
    margin-right: 3px;
    font-size: 17px;
    font-weight: 500;
}

.plan-features {
    display: grid;
    gap: 10px;
    margin: 0 0 20px;
    padding-top: 16px;
    border-top: 1px solid var(--el-border-color-lighter);
    font-size: 13px;
    line-height: 1.5;
}

.plan-features > div {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
}

.plan-features dt {
    color: var(--el-text-color-secondary);
}

.plan-features dd {
    margin: 0;
    text-align: right;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
}

.plan-unit {
    margin-left: 4px;
    font-size: 11px;
    font-weight: 400;
}

.plan-select {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
    min-height: 40px;
    padding: 10px 12px;
    border: 1px solid var(--el-color-primary-light-8);
    border-radius: 8px;
    background: var(--el-color-primary-light-9);
    color: var(--el-color-primary-dark-2);
    font: inherit;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
}

.plan-select:hover {
    background: var(--el-color-primary);
    border-color: var(--el-color-primary);
    color: white;
}

.plan-select:focus-visible {
    outline: 2px solid var(--el-color-primary);
    outline-offset: 3px;
}

@container (min-width: 460px) {
    .plan-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@container (min-width: 760px) {
    .plan-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}

@container (min-width: 1120px) {
    .plan-grid { grid-template-columns: repeat(5, minmax(0, 1fr)); }
}

@media (prefers-reduced-motion: reduce) {
    .plan-card { transition: none; }
    .plan-card:hover, .plan-card:focus-within { transform: none; }
}

.empty-text {
    color: var(--el-text-color-secondary);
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
}

.plan-input-row :deep(.el-input__wrapper) {
    border-radius: 0;
    box-shadow: none !important;
}

.plan-send-btn {
    flex-shrink: 0;
    border-radius: 0 8px 8px 0;
    white-space: nowrap;
}

.plan-code-section {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.plan-submit-btn {
    width: 100%;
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

.plan-success-fresh {
    margin-top: 8px !important;
}

.plan-success-fresh strong {
    font-weight: 800;
    color: var(--el-color-primary-dark-2);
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

.plan-dialog.el-dialog {
    max-width: calc(100vw - 32px);
    box-sizing: border-box;
}

@keyframes plan-spin {
    from {
        transform: rotate(0deg);
    }

    to {
        transform: rotate(360deg);
    }
}
.plans-page { font-size: 14px; }
.plans-page-heading { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px; margin-bottom: 22px; }
.plans-page-heading h1 { margin: 0 0 8px; font-size: 25px; font-weight: 600; }
.plans-page-heading p { margin: 0; color: var(--el-text-color-secondary); font-size: 13px; line-height: 1.7; }
.plans-page-heading a { color: var(--el-color-primary-dark-2); font-size: 13px; }
.plans-account { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 12px; margin-bottom: 22px; font-size: 12px; color: var(--el-text-color-secondary); }
.plans-account strong { color: var(--el-text-color-primary); font-weight: 500; overflow-wrap: anywhere; }
.plans-account button { border: 0; padding: 0 4px; background: transparent; color: var(--el-color-primary); font: inherit; cursor: pointer; }
.plans-load-state { padding: 30px 0; color: var(--el-text-color-secondary); text-align: center; }
.plans-terms { margin-top: 24px; padding-top: 18px; border-top: 1px solid var(--el-border-color-light); }
.plans-terms summary { display: flex; align-items: baseline; flex-wrap: wrap; gap: 6px 12px; font-size: 13px; cursor: pointer; }
.plans-terms summary::before { content: '▸'; color: var(--el-text-color-secondary); }
.plans-terms[open] summary::before { content: '▾'; }
.plans-terms summary small { color: var(--el-text-color-secondary); font-size: 12px; }
.plans-terms .plan-service-notice { margin-top: 14px; margin-bottom: 0; }
.plan-select:disabled { opacity: .5; cursor: default; }
.plan-select:disabled:hover { background: var(--el-color-primary-light-9); border-color: var(--el-color-primary-light-8); color: var(--el-color-primary-dark-2); }
@media (max-width: 600px) { .plans-page .card { padding: 18px; } .plans-page-heading h1 { font-size: 22px; } }
</style>
