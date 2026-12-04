<template>
    <main class="login-page">
        <header class="login-header">
            <router-link to="/login" class="brand" :aria-label="title || 'PP'">
                <img src="/favicon.svg?v=10" alt="" width="36" height="36" />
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
                    <div class="art-logo"><img src="/favicon.svg?v=10" alt="" /></div>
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
                    <p class="register-prompt">{{ $t('loginPage.noAccount') }} <router-link to="/register">{{ $t('register') }} <span aria-hidden="true">↗</span></router-link></p>
                    <div class="form-divider"><span>{{ $t('loginPage.or') }}</span></div>
                    <router-link class="explore-link" to="/free"><svg-icon icon-class="free" /><span>{{ $t('user.free.entry') }}</span><span aria-hidden="true">→</span></router-link>
                </el-form>
            </div>
        </section>
        <footer class="login-footer"><span>{{ title || 'PP' }} · {{ $t('loginPage.footer') }}</span><button type="button" @click="handleTelegramClick('login')"><svg-icon icon-class="telegram" /> Telegram <span aria-hidden="true">↗</span></button></footer>

        <el-dialog v-model="forgotDialogVisible" :title="$t('forgotPassword')" width="420px" class="login-forgot-dialog" :close-on-click-modal="!forgotLoading" :close-on-press-escape="!forgotLoading" :show-close="!forgotLoading" @opened="$refs.forgotEmailInput?.focus()">
            <p class="forgot-hint">{{ $t('forgotPasswordHint') }}</p>
            <form @submit.prevent="handleForgotPassword">
                <el-input ref="forgotEmailInput" v-model="forgotEmail" :placeholder="$t('inputEmail')" :aria-label="$t('inputEmail')" type="email" autocomplete="email" :disabled="forgotLoading" />
                <el-button native-type="submit" type="primary" :loading="forgotLoading" :disabled="!isValidEmail" class="forgot-send-btn">{{ $t('send') }}</el-button>
            </form>
        </el-dialog>
    </main>
</template>

<script>
import { sendResetPasswordLink } from '@/api/email'
import { check, login } from '@/api/permission'
import { trackTelegramClick } from '@/api/track'
import { useSettingsStore } from '@/store/settings'
import { useUserStore } from '@/store/user'
import CryptoJS from 'crypto-js'

export default {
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
            if (!this.isValidEmail || this.forgotLoading) return
            this.forgotLoading = true
            try {
                const formData = new FormData()
                formData.set('email', this.forgotEmail.trim())
                const result = await sendResetPasswordLink(formData)
                if (result.message === 'success') {
                    this.$message.success(this.$t('forgotPasswordSent'))
                    this.forgotDialogVisible = false
                    this.forgotEmail = ''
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
.login-page {
    --accent: #6d4ce8;
    min-height: 100vh;
    min-height: 100dvh;
    padding: 30px 6vw 22px;
    background: #f7f8fc;
    color: #202039;
    display: flex;
    flex-direction: column;
}
.login-header, .login-footer { display: flex; align-items: center; justify-content: space-between; gap: 20px; }
.brand { display: inline-flex; align-items: center; gap: 11px; font-size: 23px; font-weight: 750; letter-spacing: -.6px; }
.brand img { border-radius: 10px; }
.language-button, .login-footer button, .text-button, .password-toggle { border: 0; background: transparent; cursor: pointer; font: inherit; }
.language-button { padding: 9px 14px; color: #606078; border: 1px solid #e0e1ec; border-radius: 9px; font-size: 13px; }
.login-layout { width: min(1060px, 100%); margin: 38px auto; display: grid; grid-template-columns: 1fr 1fr; background: white; border: 1px solid #e9e8f2; border-radius: 24px; overflow: hidden; box-shadow: 0 20px 65px #29234c09; flex: 1; min-height: 600px; }
.brand-panel { padding: 48px 42px 30px; position: relative; display: flex; flex-direction: column; overflow: hidden; background: radial-gradient(ellipse at 80% 65%, #9b83f930, transparent 65%), #eeebfb; }
.eyebrow, .section-label { font-size: 10px; font-weight: 700; letter-spacing: 2px; color: #7565a4; }
.brand-panel h1 { font-size: clamp(30px, 3.2vw, 43px); line-height: 1.45; letter-spacing: -1.5px; margin: 23px 0 15px; font-weight: 750; }
.brand-panel h1 span { color: var(--accent); }
.brand-description { color: #73708c; font-size: 14px; line-height: 1.9; max-width: 330px; margin: 0; }
.brand-art { position: relative; height: 260px; width: 100%; margin: auto 0; }
.orbit { position: absolute; border: 1px solid #b9a8e65c; border-radius: 50%; left: 50%; top: 50%; transform: translate(-50%, -50%) rotate(-25deg); }
.orbit-outer { width: 330px; height: 220px; }
.orbit-inner { width: 245px; height: 165px; transform: translate(-50%, -50%) rotate(30deg); }
.art-logo { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%) rotate(-10deg); padding: 12px; width: 126px; height: 126px; border-radius: 32px; background: #ffffff8c; box-shadow: 0 25px 40px #6d4ce82b, inset 0 0 0 1px #fff; }
.art-logo img { width: 100%; height: 100%; }
.orbit-dot { position: absolute; border-radius: 50%; box-shadow: 0 4px 15px #6d4ce824; }
.dot-one { width: 16px; height: 16px; background: #a78bfa; left: 8%; top: 57%; }
.dot-two { width: 10px; height: 10px; background: #fff; right: 15%; top: 19%; }
.art-chip { display: flex; align-items: center; gap: 9px; position: absolute; bottom: 26px; right: 0; padding: 12px 15px; background: #ffffffee; border: 1px solid white; border-radius: 12px; box-shadow: 0 8px 25px #5b427b0a; color: #74648d; font-size: 12px; }
.art-chip .svg-icon { color: var(--accent); font-size: 17px; }
.brand-bottom { display: flex; align-items: center; gap: 8px; color: #8b81a4; font-size: 11px; margin-top: 12px; }
.status-dot { height: 6px; width: 6px; background: #9481c4; border-radius: 50%; }
.form-panel { padding: 54px 55px; display: flex; align-items: center; }
.login-form { width: 100%; min-width: 0; }
.form-heading { margin-bottom: 31px; }
.section-label { color: #9993ad; font-size: 9px; }
.form-heading h2 { font-size: 29px; letter-spacing: -.8px; margin: 12px 0 10px; }
.form-heading p { color: #9290a4; font-size: 13px; line-height: 1.7; margin: 0; }
.login-form :deep(.el-form-item) { margin-bottom: 20px; }
.login-form :deep(.el-form-item__label) { color: #555368; font-size: 12px; font-weight: 600; line-height: 20px; margin-bottom: 8px; }
.login-form :deep(.el-input__wrapper) { min-height: 50px; border-radius: 10px; padding: 0 15px; background: #fafafd; box-shadow: 0 0 0 1px #e8e7ef inset; transition: box-shadow .2s; }
.login-form :deep(.el-input__wrapper.is-focus) { box-shadow: 0 0 0 1px var(--accent) inset, 0 0 0 3px #6d4ce811; }
.login-form :deep(.el-input__inner) { font-size: 13px; color: #302c46; height: 50px; }
.login-form :deep(.el-input__inner::placeholder) { color: #aaa6bb; }
.login-form :deep(.el-input__inner:-webkit-autofill) { -webkit-text-fill-color: #302c46; box-shadow: 0 0 0 1000px #fafafd inset; }
.login-form :deep(.el-input__prefix) { color: #a19ab7; margin-right: 11px; font-size: 17px; }
.password-toggle { display: inline-flex; align-items: center; justify-content: center; padding: 8px; margin-right: -8px; color: #9992ad; font-size: 18px; border-radius: 6px; }
.form-options { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin: -4px 0 24px; min-height: 20px; }
.caps-lock-tip { color: #a66a13; font-size: 11px; line-height: 1.5; }
.text-button { white-space: nowrap; font-size: 12px; color: var(--accent); padding: 0; line-height: 20px; }
.login-submit.el-button { height: 49px; width: 100%; border: 0; border-radius: 10px; background: var(--accent); font-size: 14px; font-weight: 600; box-shadow: 0 7px 16px #6d4ce822; }
.login-submit.el-button:hover { background: #5d3bd5; }
.login-submit :deep(span) { gap: 12px; }
.register-prompt { text-align: center; font-size: 12px; color: #9993a9; margin: 22px 0 27px; line-height: 1.7; }
.register-prompt a { color: var(--accent); font-weight: 600; margin-left: 5px; }
.form-divider { display: flex; align-items: center; gap: 15px; color: #b1abba; font-size: 11px; margin-bottom: 22px; }
.form-divider::before, .form-divider::after { content: ''; height: 1px; background: #eeeaf3; flex: 1; }
.explore-link { display: flex; align-items: center; gap: 10px; border: 1px solid #e9e4f4; border-radius: 10px; padding: 14px 16px; font-size: 12px; color: #706780; transition: background .2s; }
.explore-link:hover { background: #f8f5ff; }
.explore-link .svg-icon { color: var(--accent); font-size: 17px; }
.explore-link span:last-child { margin-left: auto; }
.login-footer { margin-top: auto; font-size: 11px; color: #a09aaf; }
.login-footer button { color: #7b748e; display: inline-flex; gap: 7px; align-items: center; padding: 8px 0; font-size: 11px; }
.login-page :is(button, a):focus-visible { outline: 3px solid #a78bfa; outline-offset: 4px; }
@media (min-width: 1440px) { .login-layout { flex: 0 1 auto; margin-top: auto; margin-bottom: auto; } .login-header { margin-bottom: 36px; } .login-footer { margin-top: 36px; } }
@media (max-width: 900px) { .login-page { padding: 24px; } .brand-panel { padding: 40px 28px 28px; } .form-panel { padding: 42px 32px; } .orbit-outer { width: 270px; height: 200px; } }
@media (max-width: 680px) {
    .login-page { padding: 20px; }
    .login-layout { grid-template-columns: 1fr; max-width: 440px; min-height: auto; margin: 30px auto; border-radius: 20px; flex: 0 1 auto; }
    .brand-panel { display: none; }
    .form-panel { padding: 36px 26px; }
    .login-footer { font-size: 10px; gap: 12px; }
    .form-heading h2 { font-size: 27px; }
    .login-form :deep(.el-input__inner) { font-size: 16px; }
}
@media (max-width: 360px) { .login-page { padding: 16px 12px; } .form-panel { padding: 30px 20px; } }
</style>

<style lang="scss">
.el-dialog.login-forgot-dialog {
    --el-color-primary: #6d4ce8;
    width: min(420px, calc(100vw - 32px));
    border-radius: 18px;
    padding: 26px;
    .el-dialog__title { font-size: 20px; font-weight: 650; color: #302c46; }
    .forgot-hint { color: #8b849c; font-size: 13px; line-height: 1.8; margin: 10px 0 24px; }
    .el-input__wrapper { min-height: 48px; border-radius: 9px; }
    .forgot-send-btn { width: 100%; height: 46px; margin: 18px 0 0; border-radius: 9px; }
}
</style>
