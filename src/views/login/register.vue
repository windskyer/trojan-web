<template>
    <main class="login-page register-page">
        <header class="login-header">
            <router-link to="/login" class="brand"><brand-logo alt="" width="36" height="36" /><span>{{ settingsStore.docTitle || 'PP' }}</span></router-link>
            <GiftStoreLink placement="home" class="header-gift" />
            <HeaderShare />
            <button class="language-button" type="button" @click="toggleLanguage">{{ $i18n.locale === 'zh' ? 'English' : '中文' }}</button>
        </header>
        <section class="login-layout">
            <aside class="brand-panel register-benefits">
                <span class="eyebrow">A LITTLE MORE POSSIBILITY</span>
                <h1>{{ $t('registerPage.headline') }}<br /><span>{{ $t('registerPage.headlineAccent') }}</span></h1>
                <p class="brand-description">{{ $t('welcomeBannerDesc') }}</p>
                <div class="trial-card">
                    <div class="trial-icon"><svg-icon icon-class="free" /></div>
                    <h2>{{ $t('welcomeBannerTitle') }}</h2>
                    <div class="trial-metrics"><div><strong>3<span>GB</span></strong><span>{{ $t('registerPage.data') }}</span></div><div><strong>3<span>{{ $t('registerPage.days') }}</span></strong><span>{{ $t('registerPage.validity') }}</span></div></div>
                    <div class="trial-tags"><span>✓ {{ $t('welcomeTagDevices') }}</span><span>✓ {{ $t('welcomeTagAI') }}</span></div>
                </div>
                <div class="brand-bottom"><span class="status-dot"></span>{{ $t('registerPage.trialNote') }}</div>
            </aside>
            <div class="form-panel">
                <el-form class="login-form register-form" label-position="top" @submit.prevent="codeSent ? handleRegister() : handleSendCode()">
                    <div class="form-heading"><span class="section-label">GET STARTED</span><h2>{{ $t('registerPage.title') }}</h2><p>{{ $t('registerPage.subtitle') }}</p></div>
                    <ol class="registration-steps" :aria-label="$t('registerPage.steps')"><li :class="{ complete: codeSent }"><span>{{ codeSent ? '✓' : '1' }}</span>{{ $t('registerPage.emailStep') }}</li><li :class="{ active: codeSent }" :aria-current="codeSent ? 'step' : undefined"><span>2</span>{{ $t('registerPage.codeStep') }}</li></ol>
                    <el-form-item :label="$t('registerPage.emailLabel')">
                        <el-input ref="emailInput" v-model="email" type="email" name="email" autocomplete="email" :placeholder="$t('registerPage.emailPlaceholder')" :aria-label="$t('registerPage.emailLabel')" :disabled="codeSent || sending || registering" autocapitalize="none" spellcheck="false"><template #prefix><svg-icon icon-class="email" /></template></el-input>
                    </el-form-item>
                    <template v-if="!codeSent">
                        <p class="field-note">{{ $t('registerPage.emailHint') }}</p>
                        <el-button class="login-submit" type="primary" native-type="submit" :loading="sending" :disabled="!isEmailValid || resendCountdown > 0">{{ resendCountdown > 0 ? $t('registerPage.retryAfter', { seconds: resendCountdown }) : $t('user.free.getCode') }}<span v-if="!sending" aria-hidden="true">→</span></el-button>
                    </template>
                    <template v-else>
                        <div class="delivery-note" role="status"><span>{{ $t('registerPage.sentHint') }}</span><button class="text-button" type="button" :disabled="sending || registering" @click="editEmail">{{ $t('registerPage.editEmail') }}</button></div>
                        <el-form-item :label="$t('registerPage.codeLabel')" class="verification-field"><el-input ref="codeInput" :model-value="verificationCode" @update:model-value="updateCode" inputmode="numeric" autocomplete="one-time-code" name="code" :aria-label="$t('registerPage.codeLabel')" :disabled="registering || sending" placeholder="000000" @keydown.enter.prevent="handleRegister" /></el-form-item>
                        <div class="resend-row" aria-live="polite"><span>{{ $t('registerPage.noCode') }}</span><span v-if="resendCountdown > 0">{{ $t('registerPage.retryAfter', { seconds: resendCountdown }) }}</span><button v-else class="text-button" type="button" :disabled="sending || registering" @click="handleSendCode">{{ sending ? $t('registerPage.sending') : $t('registerPage.resend') }}</button></div>
                        <el-button class="login-submit" type="primary" native-type="submit" :loading="registering" :disabled="!isCodeComplete || sending">{{ $t('registerPage.submit') }}<span v-if="!registering" aria-hidden="true">→</span></el-button>
                    </template>
                    <p class="register-prompt">{{ $t('registerPage.haveAccount') }} <router-link to="/login">{{ $t('login') }} <svg-icon icon-class="arrow-up-right" /></router-link></p>
                    <div class="form-divider"><span>{{ $t('loginPage.or') }}</span></div>
                    <router-link class="explore-link" to="/"><svg-icon icon-class="free" /><span>{{ $t('user.free.entry') }}</span><span aria-hidden="true">→</span></router-link>
                    <p v-if="codeSent" class="spam-note">{{ $t('registerPage.spamHint') }}</p>
                </el-form>
            </div>
        </section>
        <footer class="login-footer"><span>{{ settingsStore.docTitle || 'PP' }} · {{ $t('loginPage.footer') }}</span><button type="button" @click="openTelegram"><svg-icon icon-class="telegram" /> Telegram <svg-icon icon-class="arrow-up-right" /></button></footer>
        <el-dialog v-model="showDialog" :title="$t('registerPage.successTitle')" class="register-success-dialog" :show-close="false" :close-on-click-modal="false" :close-on-press-escape="false" width="420px">
            <div class="register-success"><div class="success-icon" aria-hidden="true">✓</div><h2>{{ $t('tgPopupTitle') }}</h2><p>{{ $t('registerPage.autoLoginFailed') }}</p><el-button type="primary" :loading="redirecting" @click="goLogin">{{ $t('verify.goLogin') }}</el-button><p role="status">{{ $t('tgRedirectNote', { countdown: dialogCountdown }) }}</p></div>
        </el-dialog>
    </main>
</template>

<script>
import BrandLogo from '@/components/BrandLogo'
import { sendCode } from '@/api/email'
import { register } from '@/api/permission'
import { useSettingsStore } from '@/store/settings'
import { useUserStore } from '@/store/user'

const mailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default {
    components: { BrandLogo },
    name: 'LoginRegister',

    setup() {
        const settingsStore = useSettingsStore()
        const userStore = useUserStore()
        return { settingsStore, userStore }
    },

    data() {
        return {
            email: '',
            codeSent: false,
            verificationCode: '',
            resendAvailableAt: 0,
            disposed: false,
            sending: false,
            registering: false,
            registered: false,
            resendCountdown: 0,
            resendTimer: null,
            showDialog: false,
            dialogCountdown: 10,
            dialogTimer: null,
            redirecting: false,
        }
    },

    computed: {
        pageTitle() {
            return `${this.settingsStore.docTitle || 'PP'} · ${this.$t('register')}`
        },
        isCodeComplete() {
            return /^\d{6}$/.test(this.verificationCode)
        },
        isEmailValid() {
            return mailReg.test(this.email.trim())
        },
    },

    watch: {
        pageTitle: {
            immediate: true,
            handler(title) {
                if (this.$route.path === '/register') document.title = title
            },
        },
    },

    beforeUnmount() {
        this.disposed = true
        clearInterval(this.resendTimer)
        clearInterval(this.dialogTimer)
    },

    methods: {
        toggleLanguage() {
            const language = this.$i18n.locale === 'zh' ? 'en' : 'zh'
            this.$i18n.locale = language
            localStorage.setItem('language', language)
        },
        editEmail() {
            if (this.sending || this.registering || this.registered) return
            this.codeSent = false
            this.verificationCode = ''
            this.$nextTick(() => this.$refs.emailInput?.focus())
        },
        updateCode(value) {
            this.verificationCode = String(value).replace(/\D/g, '').slice(0, 6)
        },
        /* ---------- 发送验证码 ---------- */
        async handleSendCode() {
            if (this.sending || this.registering || this.resendCountdown > 0 || this.registered) return
            this.email = this.email.trim()
            if (!this.isEmailValid) {
                this.$message.error(this.$t('mailError'))
                return
            }
            this.sending = true
            try {
                const formData = new FormData()
                formData.set('email', this.email)
                const result = await sendCode(formData)
                if (this.disposed) return
                if (result.code !== 200 || result.message !== 'success') {
                    this.$message.error(result.message || this.$t('registerFailed'))
                    return
                }
                this.verificationCode = ''
                this.codeSent = true
                this.$message.success(this.$t('user.free.codeSent'))
                this.startResendCountdown()
                this.$nextTick(() => this.$refs.codeInput?.focus())
            } catch {
                this.$message.error(this.$t('registerFailed'))
            } finally {
                this.sending = false
            }
        },

        startResendCountdown() {
            this.resendAvailableAt = Date.now() + 60000
            clearInterval(this.resendTimer)
            const update = () => {
                this.resendCountdown = Math.max(0, Math.ceil((this.resendAvailableAt - Date.now()) / 1000))
                if (!this.resendCountdown) clearInterval(this.resendTimer)
            }
            update()
            this.resendTimer = setInterval(update, 1000)
        },

        /* ---------- 注册 ---------- */
        async handleRegister() {
            if (this.registering || this.sending || !this.codeSent || this.registered) return
            if (!this.isEmailValid) {
                this.$message.error(this.$t('mailError'))
                return
            }
            const code = this.verificationCode
            if (!this.isCodeComplete) {
                this.$message.error(this.$t('user.free.codeInvalid'))
                return
            }
            this.registering = true
            try {
                const formData = new FormData()
                formData.set('useremail', this.email)
                formData.set('code', code)
                const result = await register(formData)
                if (this.disposed) return
                if (result.message === 'success') {
                    this.registered = true
                    clearInterval(this.resendTimer)
                    await this.finishRegistration(result.data?.token)
                } else {
                    this.$message.error(result.message || this.$t('registerFailed'))
                }
            } catch {
                if (this.disposed) return
                if (this.registered) {
                    this.showDialog = true
                    this.startDialogCountdown()
                } else {
                    this.$message.error(this.$t('registerFailed'))
                }
            } finally {
                this.registering = false
            }
        },

        async finishRegistration(token) {
            if (typeof token === 'string' && token.trim()) {
                this.userStore.setToken(token)
                try {
                    await this.userStore.login()
                } catch {
                    this.userStore.logout()
                    if (this.disposed) return
                    this.showDialog = true
                    this.startDialogCountdown()
                    return
                }
                if (this.disposed) return
                this.$message.success(this.$t('registerSuccess'))
                await this.$router.replace(this.userStore.isAdmin ? '/dashboard' : '/user/info')
                return
            }
            this.showDialog = true
            this.startDialogCountdown()
        },

        startDialogCountdown() {
            this.dialogCountdown = 10
            clearInterval(this.dialogTimer)
            this.dialogTimer = setInterval(() => {
                if (this.dialogCountdown <= 1) {
                    clearInterval(this.dialogTimer)
                    this.goLogin()
                } else {
                    this.dialogCountdown--
                }
            }, 1000)
        },

        goLogin() {
            if (this.redirecting) return
            clearInterval(this.dialogTimer)
            this.redirecting = true
            this.$router.push('/login').catch(() => { this.redirecting = false })
        },

        openTelegram() {
            window.open('https://t.me/trojan100', '_blank', 'noopener,noreferrer')
        },
    },
}
</script>

<style lang="scss" scoped>
@use '@/styles/auth.scss';
.register-benefits { justify-content: flex-start; }
.trial-card { margin: 30px 0; padding: 25px; background: #ffffffc9; border: 1px solid white; border-radius: 20px; box-shadow: 0 12px 30px #65509d08; }
.trial-icon { color: #7954e7; font-size: 25px; margin-bottom: 17px; }
.trial-card h2 { margin: 0 0 23px; font-size: 17px; color: #50446d; }
.trial-metrics { display: grid; grid-template-columns: 1fr 1fr; padding-bottom: 25px; margin-bottom: 20px; border-bottom: 1px solid #ebe6f5; }
.trial-metrics > div { display: flex; flex-direction: column; gap: 8px; color: #9a91ad; font-size: 12px; }
.trial-metrics > div + div { border-left: 1px solid #ebe6f5; padding-left: 25px; }
.trial-metrics strong { font-size: 40px; letter-spacing: -1px; font-weight: 700; color: #6d4ce8; }
.trial-metrics strong span { font-size: 13px; margin-left: 6px; letter-spacing: 0; }
.trial-tags { display: flex; flex-wrap: wrap; gap: 12px; color: #847097; font-size: 11px; }
.register-benefits .brand-bottom { margin-top: auto; }
.registration-steps { display: flex; list-style: none; padding: 0; margin: 0 0 28px; gap: 20px; }
.registration-steps li { display: flex; align-items: center; gap: 8px; font-size: 11px; color: #a09aac; }
.registration-steps li:first-child, .registration-steps li.active { color: #6d4ce8; }
.registration-steps li > span { width: 23px; height: 23px; display: grid; place-items: center; border-radius: 50%; background: #f0edf6; color: #a39caf; font-size: 10px; }
.registration-steps li:first-child > span, .registration-steps li.active > span { background: #eee8ff; color: #6d4ce8; }
.registration-steps li.complete > span { background: #e5f6ee; color: #359b75; }
.field-note, .delivery-note, .resend-row, .spam-note { color: #9890a7; font-size: 11px; line-height: 1.8; }
.field-note { margin: -8px 0 24px; }
.delivery-note { display: flex; justify-content: space-between; gap: 10px; margin: -8px 0 24px; }
.delivery-note .text-button { flex-shrink: 0; }
.verification-field :deep(.el-input__inner) { font-size: 27px; letter-spacing: .45em; text-align: center; font-variant-numeric: tabular-nums; font-weight: 600; padding-left: .45em; height: 60px; }
.verification-field :deep(.el-input__inner::placeholder) { color: #d6d0e4; }
.resend-row { display: flex; justify-content: space-between; gap: 8px; margin: -7px 0 25px; }
.resend-row .text-button { white-space: normal; text-align: right; }
.spam-note { text-align: center; margin: 18px 0 0; }
.register-page button:disabled { cursor: not-allowed; opacity: .55; }
.register-page .login-submit.is-disabled { color: white; background: #a996e8; opacity: 1; box-shadow: none; }
@media (max-width: 680px) {
    .register-benefits { display: flex; padding: 22px 26px; }
    .register-benefits > :is(.eyebrow, h1, .brand-description, .brand-bottom) { display: none; }
    .trial-card { margin: 0; padding: 0; background: transparent; border: 0; box-shadow: none; }
    .trial-icon { display: none; }
    .trial-card h2 { font-size: 14px; margin-bottom: 12px; }
    .trial-metrics { display: none; }
    .trial-tags { gap: 6px 15px; }
    .registration-steps { gap: 18px; }
}
</style>

<style lang="scss">
.el-dialog.register-success-dialog {
    --el-color-primary: #6d4ce8;
    width: min(420px, calc(100vw - 32px));
    padding: 28px;
    border-radius: 20px;
    .el-dialog__title { color: #4e4267; font-size: 16px; }
    .register-success { text-align: center; padding: 16px 0 0; }
    .success-icon { height: 64px; width: 64px; border-radius: 50%; background: #e9f8ef; color: #36a16f; font-size: 30px; display: grid; place-items: center; margin: 0 auto 22px; }
    h2 { color: #332941; font-size: 20px; line-height: 1.6; margin: 0 0 24px; }
    .el-button { width: 100%; height: 46px; border-radius: 10px; }
    p { color: #93889f; font-size: 12px; line-height: 1.7; margin: 18px 0 0; }
}
</style>
