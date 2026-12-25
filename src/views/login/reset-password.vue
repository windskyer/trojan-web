<template>
    <main class="login-page reset-page">
        <header class="login-header"><router-link class="brand" to="/login"><brand-logo alt="" width="36" height="36" /><span>{{ settingsStore.docTitle || 'PP' }}</span></router-link>
            <GiftStoreLink placement="home" class="header-gift" />
            <HeaderShare />
            <router-link class="back-link" to="/login">← {{ $t('recovery.backToLogin') }}</router-link></header>
        <section class="reset-card">
            <div class="reset-icon" aria-hidden="true"><svg-icon icon-class="password" /></div>
            <div class="form-heading"><span class="section-label">ACCOUNT RECOVERY</span><h1>{{ $t('resetPassword.title') }}</h1><p>{{ $t('resetPassword.subtitle') }}</p></div>
            <div v-if="tokenInvalid" class="reset-status" role="alert"><p>{{ $t('resetPassword.tokenInvalid') }}</p><router-link to="/login">{{ $t('recovery.backToLogin') }} →</router-link></div>
            <div v-else-if="completed" class="reset-status success" role="status"><p>{{ $t('resetPassword.success') }}</p><router-link to="/login">{{ $t('verify.goLogin') }} →</router-link></div>
            <el-form v-else class="login-form" label-position="top" @submit.prevent="handleSubmit">
                <el-form-item :label="$t('resetPassword.newPassword')" :error="passwordFormatError ? $t('passError') : undefined">
                    <el-input ref="password" v-model="form.password" :type="showPass ? 'text' : 'password'" :placeholder="$t('resetPassword.newPassword')" autocomplete="new-password" :disabled="loading"><template #prefix><svg-icon icon-class="password" /></template><template #suffix><button type="button" class="password-toggle" :aria-label="showPass ? $t('hidePassword') : $t('showPassword')" :aria-pressed="showPass" @click="showPass = !showPass"><svg-icon :icon-class="showPass ? 'eye-open' : 'eye'" /></button></template></el-input>
                </el-form-item>
                <p class="password-hint">{{ $t('resetPassword.passwordHint') }}</p>
                <el-form-item :label="$t('resetPassword.confirmPassword')" :error="passwordMismatch ? $t('passDifferentError') : undefined">
                    <el-input v-model="form.confirmPassword" :type="showConfirm ? 'text' : 'password'" :placeholder="$t('resetPassword.confirmPassword')" autocomplete="new-password" :disabled="loading"><template #prefix><svg-icon icon-class="password" /></template><template #suffix><button type="button" class="password-toggle" :aria-label="showConfirm ? $t('hidePassword') : $t('showPassword')" :aria-pressed="showConfirm" @click="showConfirm = !showConfirm"><svg-icon :icon-class="showConfirm ? 'eye-open' : 'eye'" /></button></template></el-input>
                </el-form-item>
                <el-button type="primary" class="login-submit" native-type="submit" :loading="loading" :disabled="!canSubmit">{{ $t('resetPassword.submit') }}</el-button>
            </el-form>
        </section>
        <footer class="login-footer"><span>{{ settingsStore.docTitle || 'PP' }} · {{ $t('loginPage.footer') }}</span></footer>
    </main>
</template>

<script>
import BrandLogo from '@/components/BrandLogo'
import { resetPasswordByToken } from '@/api/email'
import { useSettingsStore } from '@/store/settings'

export default {
    components: { BrandLogo },
    name: 'ResetPassword',

    setup() {
        const settingsStore = useSettingsStore()
        return { settingsStore }
    },

    data() {
        return {
            token: '',
            tokenInvalid: false,
            form: {
                password: '',
                confirmPassword: '',
            },
            showPass: false,
            showConfirm: false,
            loading: false,
            completed: false,
            redirectTimer: null,
        }
    },

    computed: {
        pageTitle() { return `${this.settingsStore.docTitle || 'PP'} · ${this.$t('resetPassword.title')}` },
        passwordFormatError() {
            if (!this.form.password) return false
            return !/^[a-zA-Z]\w{7,17}$/.test(this.form.password)
        },
        passwordMismatch() {
            return (
                this.form.confirmPassword.length > 0 &&
                this.form.confirmPassword !== this.form.password
            )
        },
        canSubmit() {
            return (
                !this.passwordFormatError &&
                this.form.password.length > 0 &&
                this.form.password === this.form.confirmPassword
            )
        },
    },

    created() {
        this.token = typeof this.$route.query.token === 'string' ? this.$route.query.token : ''
        if (!this.token) {
            this.tokenInvalid = true
        }
    },

    watch: {
        pageTitle: { immediate: true, handler(title) { if (this.$route.path === '/reset-password') document.title = title } },
    },
    beforeUnmount() { clearTimeout(this.redirectTimer) },
    mounted() {
        this.$refs.password?.focus()
    },

    methods: {
        async handleSubmit() {
            if (!this.canSubmit || this.loading || this.tokenInvalid || this.completed) return
            if (this.form.password !== this.form.confirmPassword) {
                this.$message.error(this.$t('passDifferentError'))
                return
            }
            this.loading = true
            try {
                const formData = new FormData()
                formData.set('token', this.token)
                formData.set('password', btoa(this.form.password))
                const result = await resetPasswordByToken(formData)
                if (result.message === 'success') {
                    this.$message.success(this.$t('resetPassword.success'))
                    this.completed = true
                    this.form.password = ''
                    this.form.confirmPassword = ''
                    this.redirectTimer = setTimeout(() => {
                        this.$router.replace('/login').catch()
                    }, 1500)
                } else {
                    this.$message.error(result.message || this.$t('resetPassword.failed'))
                }
            } catch {
                // error handled by request interceptor
            } finally {
                this.loading = false
            }
        },
    },
}
</script>

<style lang="scss" scoped>
@use '@/styles/auth.scss';
.reset-card { width: min(440px, 100%); padding: 36px; margin: auto; background: white; border: 1px solid #e9e3f3; border-radius: 22px; box-shadow: 0 20px 60px #40255c08; }
.reset-icon { width: 50px; height: 50px; display: grid; place-items: center; font-size: 24px; color: #7952d8; background: #f0eaff; border-radius: 15px; margin-bottom: 24px; }
.reset-card h1 { font-size: 27px; margin: 12px 0; letter-spacing: -.5px; }
.password-hint { font-size: 11px; line-height: 1.8; color: #a294b0; margin: 0 0 22px; }
.reset-card :deep(.el-form-item__error) { position: static; line-height: 1.7; padding-top: 7px; }
.reset-card :deep(.el-form-item__content) { flex-wrap: wrap; }
.reset-card .login-submit { margin-top: 12px; }
.back-link { color: #8d7ca1; font-size: 12px; }
.reset-status { color: #b07764; line-height: 1.9; font-size: 13px; }
.reset-status a { color: #7952d8; display: inline-block; margin-top: 12px; }
.reset-status.success { color: #3a9570; }
.reset-page .login-header { margin-bottom: 36px; }
.reset-page .login-footer { margin-top: 36px; }
@media (max-width: 600px) { .reset-card { padding: 28px 24px; } }
</style>
