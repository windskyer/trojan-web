<template>
    <div class="workspace-page info-page">
        <div class="profile-overview">
            <section class="card account-card">
                <div class="card-heading">
                    <span class="card-symbol" aria-hidden="true"><svg-icon icon-class="user" /></span>
                    <h2>{{ $t('user.info.accountTitle') }}</h2>
                </div>
                <div class="account-fields">
                    <button
                        v-for="field in accountFields"
                        :key="field.key"
                        type="button"
                        class="account-copy-row"
                        :class="{ 'account-field-wide': field.key === 'uuid' }"
                        :title="$t('user.info.clickToCopy')"
                        @click="copyText(field.value)"
                    >
                        <span class="account-copy-content">
                            <span class="account-copy-label">{{ field.label }}</span>
                            <span class="account-copy-value">{{ field.value || '—' }}</span>
                        </span>
                        <el-icon class="account-copy-icon"><CopyDocument /></el-icon>
                    </button>
                </div>
            </section>

            <div class="card traffic-card">
                <div class="card-heading">
                    <span class="card-symbol" aria-hidden="true"><svg-icon icon-class="chart" /></span>
                    <h2>{{ $t('user.info.trafficTitle') }}</h2>
                </div>
                <div class="traffic-summary">
                    <span>{{ $t('user.info.used') }}</span>
                    <strong>{{ usedPercent.toFixed(1) }}<small>%</small></strong>
                </div>
                <el-progress
                    :percentage="Math.min(usedPercent, 100)"
                    :show-text="false"
                    :stroke-width="8"
                    :status="usedPercent >= 100 ? 'exception' : undefined"
                    :aria-label="$t('user.info.trafficTitle')"
                />
                <dl class="traffic-details">
                    <div><dt>{{ $t('user.info.used') }}</dt><dd>{{ formatBytes(user.usedBytes) }}</dd></div>
                    <div><dt>{{ $t('user.info.total') }}</dt><dd>{{ formatBytes(user.totalBytes) }}</dd></div>
                    <div><dt>{{ $t('user.info.remaining') }}</dt><dd>{{ formatBytes(remainBytes) }}</dd></div>
                </dl>
            </div>
        </div>

        <div class="profile-body">
            <div class="card subscription-card">
                <div class="card-heading">
                    <span class="card-symbol" aria-hidden="true"><svg-icon icon-class="documentation" /></span>
                    <h2>{{ $t('user.info.subscriptionTitle') }}</h2>
                </div>

                <div class="link-cards">
                    <div v-if="subscribeUrl" class="link-card">
                        <p class="link-card-label">
                            {{ $t('user.free.subscriptionAddress') }}
                        </p>
                        <div class="link-row">
                            <p class="link-text" role="button" tabindex="0" :title="subscribeUrl" @click="copyText(subscribeUrl)" @keydown.enter="copyText(subscribeUrl)" @keydown.space.prevent="copyText(subscribeUrl)">
                                {{ subscribeUrl }}
                            </p>
                            <div class="link-actions">
                                <el-button class="link-action" type="primary" plain size="small" :title="$t('user.info.clickToCopy')" :aria-label="$t('user.info.clickToCopy')" @click="copyText(subscribeUrl)"><el-icon><CopyDocument /></el-icon></el-button>
                                <el-button
                                    class="link-action"
                                    type="primary"
                                    plain
                                    size="small"
                                    :aria-label="$t('user.info.qrcode')"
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
                                    type="info"
                                    plain
                                    size="small"
                                    :aria-label="$t('user.info.openLink')"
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
                    <div
                        class="link-card"
                        v-for="(item, index) in normalizedLinks"
                        :key="`${item.url}-${index}`"
                    >
                        <p class="link-card-label">{{ item.name }}</p>
                        <div class="link-row">
                            <p class="link-text" role="button" tabindex="0" :title="item.url" @click="copyText(item.url)" @keydown.enter="copyText(item.url)" @keydown.space.prevent="copyText(item.url)">
                                {{ item.url }}
                            </p>
                            <div class="link-actions">
                                <el-button class="link-action" type="primary" plain size="small" :title="$t('user.info.clickToCopy')" :aria-label="$t('user.info.clickToCopy')" @click="copyText(item.url)"><el-icon><CopyDocument /></el-icon></el-button>
                                <el-button
                                    class="link-action"
                                    type="primary"
                                    plain
                                    size="small"
                                    :aria-label="$t('user.info.qrcode')"
                                    @click="showQRCode(item.url)"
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
                                    type="info"
                                    plain
                                    size="small"
                                    :aria-label="$t('user.info.openLink')"
                                    @click="openLink(item.url)"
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
                    <p
                        v-if="!subscribeUrl && normalizedLinks.length === 0"
                        class="empty-text"
                    >
                        {{ $t('user.info.noLinks') }}
                    </p>
                </div>
            </div>

            <div class="profile-support">
                <section class="card expiry-card">
                    <div class="card-heading">
                        <span class="card-symbol" aria-hidden="true"><svg-icon icon-class="password" /></span>
                        <h2>{{ $t('user.info.expiryTitle') }}</h2>
                    </div>
                    <div class="expiry-summary" :class="{ urgent: user.expiryDate && remainDays <= 7 }">
                        <span>{{ $t('user.info.remainingDays') }}</span>
                        <strong>{{ user.expiryDate ? remainDays : '—' }}<small>{{ $t('user.days') }}</small></strong>
                    </div>
                    <dl class="expiry-date">
                        <dt>{{ $t('user.info.expiryDate') }}</dt>
                        <dd>{{ user.expiryDate || '—' }}</dd>
                    </dl>
                    <div class="expiry-actions">
                        <el-button :type="remainDays <= 7 ? 'danger' : 'primary'" @click="openRenewalPlans">{{ renewButtonText }}</el-button>
                    </div>
                </section>

                <div class="card tutorial-section">
                    <div class="card-heading">
                        <span class="card-symbol" aria-hidden="true"><svg-icon icon-class="free" /></span>
                        <h2>{{ $t('user.free.tutorialTitle') }}</h2>
                    </div>
                    <p class="tutorial-entry-description">{{ $t('accountLayout.tutorialHint') }}</p>
                    <el-button class="tutorial-entry-button" @click="tutorialVisible = true">{{ $t('accountLayout.openTutorial') }} →</el-button>
                </div>
            </div>
        </div>

        <plan-overview @browse="openRenewalPlans" />

        <el-dialog v-model="renewalVisible" class="workspace-dialog renewal-dialog"
            :title="$t('user.info.planListTitle')" width="min(1180px, calc(100vw - 32px))"
            align-center append-to-body destroy-on-close
            :show-close="!renewalCheckoutActive"
            :close-on-click-modal="!renewalCheckoutActive"
            :close-on-press-escape="!renewalCheckoutActive"
            @closed="renewalCheckoutActive = false">
            <plan-selector :username="renewalUsername" @checkout-change="renewalCheckoutActive = $event" @renewed="getUserInfo" />
        </el-dialog>
        <qr-code-dialog v-model="qrcodeVisible" :value="shareLink" @closed="shareLink = ''" />
        <el-drawer v-model="tutorialVisible" :title="$t('user.free.tutorialTitle')" size="620px" class="setup-guide-drawer" append-to-body destroy-on-close>
            <setup-guide :subscription-url="subscribeUrl" :support-url="supportBotLink" />
        </el-drawer>
    </div>
</template>

<script>
import QrCodeDialog from '@/components/QrCodeDialog'
import { userInfo } from '@/api/user'
import { readableBytes } from '@/utils/common'
import { CopyDocument, Grid, Link as LinkIcon } from '@element-plus/icons-vue'

const BYTES_PER_GB = 1024 * 1024 * 1024
const SUPPORT_BOT_LINK = 'https://t.me/TrojanAccess_bot?start=help'

export default {
    name: 'UserInfo',
    components: { QrCodeDialog, CopyDocument, Grid, LinkIcon },
    data() {
        return { user: {
                username: '',
                uuid: '',
                email: '',
                tgUsername: '',
                password: '',
                usedBytes: 0,
                totalBytes: 0,
                usedGB: 0,
                totalGB: 0,
                expiryDate: '',
                links: [],
            }, tutorialVisible: false, renewalVisible: false, renewalCheckoutActive: false, qrcodeVisible: false, shareLink: '' }
    },
    created() { this.getUserInfo() },
    watch: { '$route.query.username'() { this.renewalVisible = false; this.renewalCheckoutActive = false; this.getUserInfo() } },
    computed: {
        renewalUsername() { return typeof this.$route.query.username === 'string' ? this.$route.query.username : '' },
        accountFields() {
            return [
                { key: 'username', label: this.$t('user.info.username'), value: this.user.username },
                { key: 'email', label: this.$t('user.info.email'), value: this.user.email },
                { key: 'uuid', label: this.$t('user.info.uuid'), value: this.user.uuid },
                { key: 'telegram', label: this.$t('user.info.tgUsername'), value: this.user.tgUsername || '-' },
                { key: 'password', label: this.$t('user.info.linkPassword'), value: this.user.password },
            ]
        },
        usedPercent() {
            const used = Number(this.user.usedBytes)
            const total = Number(this.user.totalBytes)
            if (!Number.isFinite(used) || !Number.isFinite(total) || total <= 0) return 0
            const percentage = (used / total) * 100
            return Number.isFinite(percentage) ? Math.max(percentage, 0) : 0
        },
        remainGB() {
            return Math.max(this.user.totalGB - this.user.usedGB, 0)
        },
        remainBytes() {
            return Math.max(this.user.totalBytes - this.user.usedBytes, 0)
        },
        remainDays() {
            const now = new Date()
            const end = new Date(this.user.expiryDate + 'T23:59:59')
            const diff = end.getTime() - now.getTime()
            return Math.max(Math.ceil(diff / (24 * 60 * 60 * 1000)), 0)
        },
        normalizedLinks() {
            return (this.user.links || [])
                .map((item, index) => {
                    if (typeof item === 'string') {
                        const protocol = item.split('://')[0] || ''
                        const name = protocol
                            ? `${protocol.toUpperCase()} (${this.$t('user.info.clickToCopy')})`
                            : `${this.$t('user.info.linkName')} ${index + 1}`
                        return { name, url: item }
                    }
                    if (!item || typeof item !== 'object') {
                        return null
                    }
                    const url = item.url || item.link || item.value || ''
                    if (!url) {
                        return null
                    }
                    const name =
                        item.name ||
                        item.title ||
                        `${this.$t('user.info.linkName')} ${index + 1}`
                    return { name, url }
                })
                .filter(Boolean)
        },
        subscribeUrl() {
            const username = this.user.username
            const password = this.user.password
            if (!username || !password) {
                return ''
            }
            try {
                const userInfo = btoa(
                    `{"user": "${username}", "pass": "${password}"}`,
                )
                return `${window.location.origin}/trojan/user/subscribe?token=${userInfo}`
            } catch (error) {
                return ''
            }
        },
        renewButtonText() {
            return this.remainDays <= 7
                ? this.$t('user.info.renewUrgent')
                : this.$t('user.info.renew')
        },
        supportBotLink() {
            return SUPPORT_BOT_LINK
        },
    },
    methods: {
        openRenewalPlans() {
            this.renewalVisible = true
        },
        bytesToGB(bytes) {
            const value = Number(bytes)
            if (!Number.isFinite(value) || value <= 0) {
                return 0
            }
            return value / BYTES_PER_GB
        },
        toBytes(gb) {
            const value = Number(gb)
            if (!Number.isFinite(value) || value <= 0) {
                return 0
            }
            return value * BYTES_PER_GB
        },
        formatBytes(bytes) {
            return readableBytes(Number(bytes || 0))
        },
        decodePassword(password) {
            if (!password) {
                return ''
            }
            try {
                return atob(password)
            } catch (error) {
                return password
            }
        },
        async copyText(text) {
            try {
                await navigator.clipboard.writeText(text)
                this.$message.success(this.$t('user.info.copySuccess'))
            } catch (error) {
                this.$message.error(this.$t('user.info.copyFail'))
            }
        },
        async getUserInfo() {
            try {
                const params = {}
                if (this.$route.query.username) {
                    params.username = this.$route.query.username
                }
                const result = await userInfo(params)
                if (result.message !== 'success') {
                    this.$message.error(
                        result.message || this.$t('user.info.fetchFail'),
                    )
                    return
                }
                const userinfo = result.data.userinfo || {}
                const usedBytes =
                    Number(userinfo.Download ?? userinfo.download ?? 0) +
                    Number(userinfo.Upload ?? userinfo.upload ?? 0)
                const quotaBytes = Number(userinfo.Quota ?? userinfo.quota ?? 0)
                const usedGB = Number(
                    userinfo.usedGB ??
                        userinfo.UsedGB ??
                        userinfo.used ??
                        userinfo.Used ??
                        this.bytesToGB(usedBytes),
                )
                const totalGB = Number(
                    userinfo.totalGB ??
                        userinfo.TotalGB ??
                        userinfo.total ??
                        userinfo.Total ??
                        this.bytesToGB(quotaBytes),
                )
                this.user = {
                    uuid: userinfo.uuid || userinfo.UUID || '',
                    username: userinfo.username || userinfo.Username || '',
                    email: userinfo.email || userinfo.Email || '',
                    tgUsername:
                        userinfo.TG_Username ||
                        userinfo.tg_username ||
                        userinfo.tgUsername ||
                        '',
                    password: this.decodePassword(
                        userinfo.password || userinfo.Password || '',
                    ),
                    usedBytes: usedBytes || this.toBytes(usedGB),
                    totalBytes: quotaBytes || this.toBytes(totalGB),
                    usedGB,
                    totalGB,
                    expiryDate:
                        userinfo.expiryDate || userinfo.ExpiryDate || '',
                    links: result.data.links || [],
                }
            } catch (error) {
                this.$message.error(this.$t('user.info.fetchFail'))
            }
        },
        showQRCode(url) {
            this.shareLink = url
            this.qrcodeVisible = true
        },
        openLink(url) {
            if (!url) return
            window.open(url, '_blank')
        },
        openClash(url) {
            if (!url) return
            window.location.href = `clash://install-config?url=${url}`
        },
    },
}
</script>

<style scoped>
.info-page {
    display: flex;
    flex-direction: column;
    gap: 20px;
    max-width: 1440px;
    margin: 0 auto;
    padding: 24px 12px 16px;
    font-size: 14px;
}

.card {
    min-width: 0;
    margin-bottom: 0;
    padding: 24px;
    border-radius: 17px;
    background: var(--el-bg-color);
    border: 1px solid var(--el-border-color-lighter);
}

.profile-overview {
    display: grid;
    grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
    gap: 20px;
}

.profile-body {
    display: grid;
    grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
    align-items: start;
    gap: 20px;
}

.profile-support {
    display: flex;
    flex-direction: column;
    gap: 20px;
    min-width: 0;
}

.card-heading {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 18px;
}

.card-symbol {
    display: grid;
    place-items: center;
    flex-shrink: 0;
    width: 30px;
    height: 30px;
    border-radius: 9px;
    background: var(--el-color-primary-light-9);
    color: var(--el-color-primary);
    font-size: 16px;
}

.traffic-card {
    display: flex;
    flex-direction: column;
}

.traffic-card .card-heading {
    margin-bottom: 0;
}

.traffic-summary {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
    margin: 18px 0;
    color: var(--el-text-color-secondary);
}

.traffic-summary strong {
    font-size: 32px;
    font-weight: 650;
    color: var(--el-text-color-primary);
}

.traffic-summary small {
    margin-left: 3px;
    font-size: 16px;
    font-weight: 500;
}

.traffic-details {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
    margin: auto 0 0;
    padding-top: 24px;
}

.traffic-details dt {
    color: var(--el-text-color-secondary);
    font-size: 12px;
}

.traffic-details dd {
    margin: 8px 0 0;
    font-size: 16px;
    font-weight: 600;
    overflow-wrap: anywhere;
}

@media (max-width: 1100px) {
    .profile-body {
        grid-template-columns: minmax(0, 1fr);
    }
}

@media (max-width: 900px) {
    .profile-overview {
        grid-template-columns: minmax(0, 1fr);
    }
}

@media (max-width: 600px) {
    .card {
        padding: 18px;
    }
}

.card h2 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    color: var(--el-text-color-primary);
}

.divider {
    height: 1px;
    margin: 10px 0 12px;
    background: var(--el-border-color-lighter);
}

.card p {
    margin: 6px 0;
    line-height: 1.7;
    word-break: break-all;
}

.account-fields {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
}

.account-field-wide {
    grid-column: 1 / -1;
}

.account-copy-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-width: 0;
    gap: 10px;
    padding: 11px 12px;
    border: 1px solid transparent;
    border-radius: 10px;
    background: var(--el-fill-color-extra-light);
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
}

.account-copy-row:hover,
.account-copy-row:focus-visible {
    border-color: var(--el-color-primary-light-7);
    background: var(--el-color-primary-light-9);
}

.account-copy-row:focus-visible {
    outline: 2px solid var(--el-color-primary-light-5);
    outline-offset: 2px;
}

.account-copy-content {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
}

.account-copy-label {
    flex: 0 0 auto;
    color: var(--el-text-color-secondary);
    font-size: 12px;
}

.account-copy-value {
    min-width: 0;
    overflow-wrap: anywhere;
    font-weight: 500;
    line-height: 1.5;
}

.account-field-wide .account-copy-value {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 12px;
}

.account-copy-row:hover .account-copy-value,
.account-copy-row:focus-visible .account-copy-value {
    color: var(--el-color-primary);
}

.account-copy-icon {
    flex: 0 0 auto;
    opacity: 0.45;
    color: var(--el-color-primary);
    transition: opacity 0.15s ease;
}

.account-copy-row:hover .account-copy-icon,
.account-copy-row:focus-visible .account-copy-icon {
    opacity: 1;
}

@media (max-width: 768px) {
    .account-copy-icon {
        opacity: 1;
    }
}

.link-cards {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.link-card {
    padding: 12px 14px;
    border-radius: 10px;
    border: 1px solid var(--el-border-color-lighter);
    background: var(--el-fill-color-extra-light);
}

.link-card-label {
    margin: 0 0 6px;
    font-size: 13px;
    font-weight: 600;
    color: var(--el-text-color-secondary);
}

.link-label {
    margin: 0;
    color: var(--el-color-primary);
    text-decoration: underline;
}

.link-text {
    margin: 0;
    color: var(--el-color-primary);
    cursor: pointer;
    text-decoration: none;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 12px;
    flex: 1 1 auto;
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.link-text:hover {
    text-decoration: underline;
}

.link-text:focus-visible {
    outline: 2px solid var(--el-color-primary-light-5);
    outline-offset: 3px;
    border-radius: 3px;
}

.link-row {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: nowrap;
}

.link-actions {
    display: flex;
    gap: 6px;
    flex-wrap: nowrap;
    margin-left: auto;
    flex-shrink: 0;
}

.link-actions .el-button + .el-button {
    margin-left: 0;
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

.expiry-summary {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    margin: 8px 0 22px;
    color: var(--el-text-color-secondary);
    font-size: 12px;
}

.expiry-summary strong {
    color: var(--el-text-color-primary);
    font-size: 32px;
    font-weight: 650;
}

.expiry-summary small {
    margin-left: 5px;
    font-size: 13px;
    font-weight: 400;
}

.expiry-summary.urgent strong {
    color: var(--el-color-danger);
}

.expiry-date {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
    margin: 0;
}

.expiry-date dt {
    color: var(--el-text-color-secondary);
    font-size: 12px;
}

.expiry-date dd {
    margin: 0;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
}

.expiry-actions {
    margin-top: 20px;
}

.expiry-actions .el-button {
    width: 100%;
    height: 36px;
}

.empty-text { color: var(--el-text-color-secondary); }
.tutorial-entry-description { color: var(--el-text-color-secondary); font-size: 12px; }
.tutorial-entry-button { width: 100%; margin-top: 12px; }
.setup-guide-drawer { max-width: 100vw; }
@media (max-width: 600px) {
    .info-page { padding: 18px 0 12px; gap: 14px; }
    .profile-overview, .profile-body, .profile-support { gap: 14px; }
    .card { padding: 18px; }
}
@media (max-width: 480px) { .account-fields { grid-template-columns: minmax(0, 1fr); } }
</style>

<style>
.renewal-dialog.workspace-dialog .el-dialog__body {
    max-height: max(160px, calc(100dvh - 180px));
    overflow-y: auto;
}
</style>
