<template>
    <main class="not-found-page">
        <section class="not-found-card">
            <header class="share-header">
                <GiftStoreLink placement="home" class="header-gift" />
                <HeaderShare />
            </header>
            <brand-logo alt="" width="64" height="64" />
            <p class="error-code" aria-hidden="true">404</p>
            <h1>{{ $t('errorPage.title') }}</h1>
            <p class="error-description">{{ $t('errorPage.description') }}</p>
            <router-link class="home-link" :to="homePath">{{ $t('errorPage.home') }} <span aria-hidden="true">→</span></router-link>
        </section>
    </main>
</template>

<script>
import BrandLogo from '@/components/BrandLogo'
import { useUserStore } from '@/store/user'

export default {
    name: 'Page404Index',
    components: { BrandLogo },
    setup() { return { userStore: useUserStore() } },
    computed: {
        homePath() { return this.userStore.token ? this.userStore.isAdmin ? '/dashboard' : '/user/info' : '/' },
    },
}
</script>

<style scoped>
.share-header { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
.not-found-page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 24px;
    background: radial-gradient(ellipse at 50% 25%, #eee8fa, transparent 65%), var(--el-bg-color-page);
}
.not-found-card {
    width: min(520px, 100%);
    padding: 48px 32px;
    border: 1px solid var(--el-border-color);
    border-radius: 24px;
    background: var(--el-bg-color);
    text-align: center;
    box-shadow: 0 20px 65px #49315c09;
}
.error-code { margin: 24px 0 12px; font-size: clamp(64px, 14vw, 96px); font-weight: 700; color: var(--el-color-primary); line-height: 1; letter-spacing: -4px; }
h1 { font-size: 24px; font-weight: 650; }
.error-description { margin: 16px 0 28px; color: var(--el-text-color-regular); font-size: 14px; line-height: 1.8; }
.home-link { display: inline-flex; align-items: center; gap: 20px; padding: 13px 22px; border-radius: 10px; color: #fff; background: var(--el-color-primary); font-size: 14px; }
.home-link:hover { background: var(--el-color-primary-dark-2); }
@media (max-width: 600px) { .not-found-card { padding: 36px 24px; } }
</style>
