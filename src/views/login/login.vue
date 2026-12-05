<template>
    <main class="login-page">
        <header class="login-header">
            <router-link to="/login" class="brand" :aria-label="title || 'PP'">
                <brand-logo alt="" width="36" height="36" />
                <span>{{ title || 'PP' }}</span>
            </router-link>
            <button class="language-button" type="button" @click="toggleLanguage">
                {{ $i18n.locale === 'zh' ? 'English' : '中文' }}
            </button>
        </header>

        <section class="login-layout">
            <aside class="brand-panel">
                <span class="eyebrow">{{ $t('loginPage.eyebrow') }}</span>
                <h1>{{ $t('loginPage.headline') }}<br /><span>{{ $t('loginPage.headlineAccent') }}</span></h1>
                <p class="brand-description">{{ $t('loginPage.description') }}</p>
                <div class="brand-art" aria-hidden="true">
                    <div class="orbit orbit-outer"></div>
                    <div class="orbit orbit-inner"></div>
                    <div class="art-logo"><brand-logo alt="" /></div>
                    <span class="orbit-dot dot-one"></span><span class="orbit-dot dot-two"></span>
                    <div class="art-chip"><svg-icon icon-class="chart" /> {{ $t('loginPage.artLabel') }}</div>
                </div>
                <div class="brand-bottom"><span class="status-dot"></span>{{ $t('loginPage.brandNote') }}</div>
            </aside>

            <div class="form-panel">
                <el-form ref="loginForm" :model="loginForm" class="login-form" label-position="top" autocomplete="on" @submit.prevent="handleLogin">
                    <div class="form-heading">
                        <span class="section-label">{{ $t('loginPage.sectionLabel') }}</span>
                        <h2>{{ $t('loginPage.welcome') }}</h2>
                        <p>{{ $t('loginPage.subtitle') }}</p>
                    </div>
                    <el-form-item prop="username" :label="$t('loginPage.account')">
                        <el-input ref="username" v-model="loginForm.username" :placeholder="$t('loginAccountOrEmail')" name="username" autocomplete="username" :aria-label="$t('loginPage.account')" :disabled="loading" spellcheck="false" autocapitalize="none">
                            <template #prefix><svg-icon icon-class="user" /></template>
                        </el-input>
                    </el-form-item>
                    <el-form-item prop="password" :label="$t('password')">
                        <el-input ref="password" v-model="loginForm.password" :type="passwordType" :placeholder="$t('inputPass')" name="password" autocomplete="current-password" :aria-label="$t('password')" :disabled="loading" @keydown="checkCapslock" @keyup="checkCapslock" @blur="capsTooltip = false">
                            <template #prefix><svg-icon icon-class="password" /></template>
                            <template #suffix>
                                <button type="button" class="password-toggle" :aria-label="passwordType === 'password' ? $t('showPassword') : $t('hidePassword')" :aria-pressed="passwordType === 'text'" @click="showPwd">
                                    <svg-icon :icon-class="passwordType === 'password' ? 'eye' : 'eye-open'" />
                                </button>
                            </template>
                        </el-input>
                    </el-form-item>
                    <div class="form-options">
                        <span class="caps-lock-tip" role="status">{{ capsTooltip ? $t('capsLockOn') : '' }}</span>
                        <button type="button" class="text-button" @click="forgotDialogVisible = true">{{ $t('forgotPassword') }}</button>
                    </div>
                    <el-button :loading="loading" type="primary" native-type="submit" class="login-submit">{{ $t('login') }}<span v-if="!loading" aria-hidden="true">→</span></el-button>
                    <p class="register-prompt">{{ $t('loginPage.noAccount') }} <router-link to="/register">{{ $t('register') }} <svg-icon icon-class="arrow-up-right" /></router-link></p>
                    <div class="form-divider"><span>{{ $t('loginPage.or') }}</span></div>
                    <router-link class="explore-link" to="/free"><svg-icon icon-class="free" /><span>{{ $t('user.free.entry') }}</span><span aria-hidden="true">→</span></router-link>
                </el-form>
            </div>
        </section>
        <footer class="login-footer"><span>{{ title || 'PP' }} · {{ $t('loginPage.footer') }}</span><button type="button" @click="handleTelegramClick('login')"><svg-icon icon-class="telegram" /> Telegram <svg-icon icon-class="arrow-up-right" /></button></footer>

        <el-dialog v-model="forgotDialogVisible" :title="forgotSent ? $t('recovery.sentTitle') : $t('forgotPassword')" width="440px" class="login-forgot-dialog" align-center :close-on-click-modal="!forgotLoading" :close-on-press-escape="!forgotLoading" :show-close="!forgotLoading" @opened="$refs.forgotEmailInput?.focus()" @closed="resetForgotDialog">
            <div class="recovery-icon" :class="{ sent: forgotSent }" aria-hidden="true"><svg-icon :icon-class="forgotSent ? 'email' : 'password'" /></div>
            <template v-if="!forgotSent">
                <p class="forgot-hint">{{ $t('forgotPasswordHint') }}</p>
                <form @submit.prevent="handleForgotPassword">
                    <label class="recovery-label" for="recovery-email">{{ $t('registerPage.emailLabel') }}</label>
                    <el-input id="recovery-email" ref="forgotEmailInput" v-model="forgotEmail" :placeholder="$t('registerPage.emailPlaceholder')" type="email" name="email" autocomplete="email" autocapitalize="none" spellcheck="false" :disabled="forgotLoading"><template #prefix><svg-icon icon-class="email" /></template></el-input>
                    <el-button native-type="submit" type="primary" :loading="forgotLoading" :disabled="!isValidEmail" class="forgot-send-btn">{{ $t('recovery.sendLink') }} <span v-if="!forgotLoading" aria-hidden="true">→</span></el-button>
                </form>
                <p class="recovery-note">{{ $t('recovery.note') }}</p>
            </template>
            <div v-else class="recovery-success" role="status">
                <p>{{ $t('recovery.sentTo') }}</p><strong>{{ forgotEmail.trim() }}</strong>
                <p class="forgot-hint">{{ $t('recovery.checkInbox') }}</p>
                <el-button type="primary" class="forgot-send-btn" @click="forgotDialogVisible = false">{{ $t('recovery.backToLogin') }}</el-button>
            </div>
        </el-dialog>
    </main>
</template>

<script>
import BrandLogo from '@/components/BrandLogo'
import { sendResetPasswordLink } from '@/api/email'
import { check, login } from '@/api/permission'
import { trackTelegramClick } from '@/api/track'
import { useSettingsStore } from '@/store/settings'
import { useUserStore } from '@/store/user'
import CryptoJS from 'crypto-js'

export default {
    components: { BrandLogo },
    name: 'IndexLogin',

    setup() {
        const settingsStore = useSettingsStore()
        const userStore = useUserStore()
        return {
            settingsStore,
            userStore,
        }
    },

    data() {
        return {
            loginForm: {
                username: '',
                password: '',
            },
            capsTooltip: false,
            loading: false,
            passwordType: 'password',
            title: '',
            forgotDialogVisible: false,
            forgotEmail: '',
            forgotLoading: false,
            forgotSent: false,
        }
    },
    created() {
        this.title = this.settingsStore.docTitle || 'PP'
        check().then((res) => {
            if (res.code === 201) {
                this.$router.replace('/register').catch()
            } else {
                this.title = res.data?.title || this.title
                this.settingsStore.setDocTitle(this.title)
            }
        }).catch(() => { /* Keep the local title when the service is unavailable. */ })
    },
    computed: {
        pageTitle() {
            return `${this.title || 'PP'} · ${this.$t('login')}`
        },
        isValidEmail() {
            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.forgotEmail.trim())
        },
    },
    watch: {
        pageTitle: {
            immediate: true,
            handler(title) {
                if (this.$route.path === '/login') document.title = title
            },
        },
    },
    mounted() {
        this.$refs.username.focus()
    },
    methods: {
        resetForgotDialog() {
            this.forgotEmail = ''
            this.forgotSent = false
        },
        toggleLanguage() {
            const language = this.$i18n.locale === 'zh' ? 'en' : 'zh'
            this.$i18n.locale = language
            localStorage.setItem('language', language)
        },
        showPwd() {
            if (this.passwordType === 'password') {
                this.passwordType = 'text'
            } else {
                this.passwordType = 'password'
            }
            this.$nextTick(() => {
                this.$refs.password.focus()
            })
        },
        checkCapslock(e) {
            this.capsTooltip = Boolean(e.getModifierState?.('CapsLock'))
        },
        async handleLogin() {
            if (this.loading) return
            if (
                this.loginForm.username.trim() === '' ||
                this.loginForm.password === ''
            ) {
                this.$message.error(this.$t('loginInputNotNull'))
                return
            }
            this.loading = true
            const loginInfo = { ...this.loginForm, username: this.loginForm.username.trim() }
            loginInfo.password = CryptoJS.SHA224(
                this.loginForm.password,
            ).toString()
            try {
                const data = await login(loginInfo)
                const token = data.token
                this.userStore.setToken(token)
                await this.userStore.login()
                this.$router.replace(this.userStore.isAdmin ? '/dashboard' : '/user/info').catch()

            } catch (error) {
                const status = error?.status ?? error?.response?.status
                if (status === 401) {
                    this.$message.error(this.$t('loginFailed'))
                } else if (status === 403) {
                    // 邮箱未验证
                    this.$alert(this.$t('emailNotVerified'), this.$t('Tip'), {
                        confirmButtonText: this.$t('Sure'),
                        type: 'warning',
                    })
                }
            } finally {
                this.loading = false
            }
        },
        async handleForgotPassword() {
            if (!this.isValidEmail || this.forgotLoading || this.forgotSent) return
            this.forgotLoading = true
            try {
                const formData = new FormData()
                formData.set('email', this.forgotEmail.trim())
                const result = await sendResetPasswordLink(formData)
                if (result.message === 'success') {
                    this.$message.success(this.$t('forgotPasswordSent'))
                    this.forgotSent = true
                } else if (result.code === 204) {
                    this.$message.warning(this.$t('emailNotRegistered'))
                } else {
                    this.$message.error(
                        result.message || this.$t('requestFailed'),
                    )
                }
            } catch {
                // error handled by request interceptor
            } finally {
                this.forgotLoading = false
            }
        },
        /* ===========================
      Telegram 统计 + 跳转
      =========================== */
        async handleTelegramClick(source) {
            const formData = new FormData()
            formData.set('channel', 'trojan100')
            formData.set('source', source)
            formData.set('lang', this.$i18n.locale)
            formData.set('user_agent', navigator.userAgent)
            trackTelegramClick(formData).catch(() => {})
            // 注意不要带 @
            window.open('https://t.me/trojan100', '_blank', 'noopener,noreferrer')
        },
    },
}
</script>

<style lang="scss" scoped>
@use '@/styles/auth.scss';

// Keep the card and footer in view on shorter desktop windows.
@media (min-width: 681px) and (max-height: 900px) {
    .login-page { padding-top: 20px; padding-bottom: 16px; }
    .login-header, .login-footer { flex-shrink: 0; }
    .login-layout { flex: 0 0 auto; min-height: 0; margin: 20px auto; }
    .brand-panel { padding: 30px 36px 24px; }
    .brand-panel h1 { margin: 16px 0 12px; }
    .brand-art { height: 200px; min-height: 200px; }
    .form-panel { padding: 30px 42px; }
    .form-heading { margin-bottom: 22px; }
    .form-heading h2 { margin: 8px 0; }
    .login-form :deep(.el-form-item) { margin-bottom: 16px; }
    .form-options { margin-bottom: 18px; }
    .register-prompt { margin: 16px 0; }
    .form-divider { margin-bottom: 16px; }
    .login-footer { margin-top: auto; }
}

</style>

<style lang="scss">
.el-dialog.login-forgot-dialog {
    --el-color-primary: #6d4ce8;
    --el-color-primary-light-3: #9274ed;
    --el-color-primary-light-5: #b4a1f2;
    --el-color-primary-light-9: #f2edff;
    --el-color-primary-dark-2: #5838c9;
    --el-dialog-bg-color: #fff;
    width: min(440px, calc(100vw - 32px)) !important;
    max-height: calc(100dvh - 32px);
    overflow-y: auto;
    background: #fff !important;
    border: 1px solid #ece7f5;
    border-radius: 22px;
    padding: 30px;
    box-shadow: 0 24px 80px #24143e26;
    .el-dialog__header { display: block !important; padding: 0 28px 20px 0; margin: 0; }
    .el-dialog__title { font-size: 22px; font-weight: 650; color: #302c46; line-height: 1.4; }
    .el-dialog__headerbtn { top: 18px; right: 16px; width: 36px; height: 36px; border-radius: 8px; }
    .el-dialog__body { background: transparent !important; padding: 0 !important; color: #71667f; }
    .recovery-icon { width: 48px; height: 48px; display: grid; place-items: center; background: #f0eaff; color: #7b55db; border-radius: 14px; font-size: 23px; margin: 4px 0 18px; }
    .recovery-icon.sent { background: #e9f7ef; color: #37986e; }
    .forgot-hint { color: #897b99; font-size: 13px; line-height: 1.9; margin: 0 0 24px; }
    .recovery-label { display: block; font-size: 12px; font-weight: 600; color: #655473; margin-bottom: 10px; }
    .el-input__wrapper { min-height: 50px; padding: 0 14px; background: #faf8fe; border-radius: 10px; box-shadow: 0 0 0 1px #e6ddf0 inset; }
    .el-input__wrapper.is-focus { box-shadow: 0 0 0 1px #8a63e2 inset, 0 0 0 3px #8a63e211; }
    .el-input__prefix { color: #a28cb8; margin-right: 9px; }
    .el-input__inner { color: #44314f; font-size: 14px; }
    .forgot-send-btn { width: 100%; height: 48px; margin: 20px 0 0; border-radius: 10px; }
    .forgot-send-btn > span { gap: 12px; }
    .recovery-note { color: #aa9bb7; font-size: 11px; line-height: 1.8; text-align: center; margin: 18px 0 0; }
    .recovery-success p { font-size: 13px; line-height: 1.8; }
    .recovery-success strong { display: block; color: #6d4ce8; overflow-wrap: anywhere; margin: 10px 0 18px; font-size: 15px; }
    button:focus-visible { outline: 3px solid #c1acef; outline-offset: 3px; }
    @media (max-width: 600px) { padding: 26px 22px; .el-input__inner { font-size: 16px; } }
}
</style>
