<template>
    <main class="free-page">
        <header class="free-header page-width">
            <router-link class="free-brand" to="/free"><brand-logo alt="" width="36" height="36" /><span>{{ settingsStore.docTitle || 'PP' }}</span></router-link>
            <nav :aria-label="$t('freePage.navigation')"><button type="button" class="language-button" @click="toggleLanguage">{{ $i18n.locale === 'zh' ? 'English' : '中文' }}</button><router-link to="/login">{{ $t('login') }}</router-link><router-link class="nav-register" to="/register">{{ $t('register') }} ↗</router-link></nav>
        </header>
        <div class="page-width free-content">
            <section class="free-hero">
                <div class="hero-copy"><span class="hero-eyebrow">EXPLORE WITH PP</span><h1>{{ $t('freePage.headline') }}<br /><span>{{ $t('freePage.headlineAccent') }}</span></h1><p>{{ $t('freePage.description') }}</p><div class="hero-actions"><a class="primary-link" href="#free-access" @click.prevent="scrollToSection('free-access')">{{ $t('freePage.start') }} <span aria-hidden="true">→</span></a><a class="secondary-link" href="#free-plans" @click.prevent="scrollToSection('free-plans')">{{ $t('freePage.viewPlans') }}</a></div><div class="hero-tags"><span>✓ {{ $t('freePage.noSignup') }}</span><span>✓ iOS / Windows / Android</span></div></div>
                <div class="hero-visual" aria-hidden="true"><div class="hero-orbit"></div><div class="hero-logo"><brand-logo alt="" /></div><div class="hero-badge"><svg-icon icon-class="free" /><div><strong>{{ $t('freePage.trialBadge') }}</strong><span>{{ $t('freePage.trialBadgeHint') }}</span></div></div></div>
            </section>
            <ol class="quick-steps"><li><span>01</span><div><strong>{{ $t('freePage.stepOne') }}</strong><p>{{ $t('freePage.stepOneHint') }}</p></div></li><li><span>02</span><div><strong>{{ $t('freePage.stepTwo') }}</strong><p>{{ $t('freePage.stepTwoHint') }}</p></div></li><li><span>03</span><div><strong>{{ $t('freePage.stepThree') }}</strong><p>{{ $t('freePage.stepThreeHint') }}</p></div></li></ol>
            <section id="free-access" class="access-section">
                <div class="section-heading"><div><span class="section-kicker">QUICK START</span><h2>{{ $t('freePage.accessTitle') }}</h2></div><span class="section-caption">{{ $t('freePage.accessHint') }}</span></div>
                <div v-if="freeLoading" class="load-state" role="status">{{ $t('freePage.loading') }}</div>
                <div v-else-if="freeError" class="load-state error-state" role="alert"><p>{{ $t('user.free.fetchFail') }}</p><el-button @click="getFreeUserInfo">{{ $t('freePage.retry') }}</el-button></div>
                <div v-else class="access-grid">
                    <div class="access-primary">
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
                    <div class="tutorial-platform-row">
                        <button type="button"
                            class="tutorial-platform-btn"
                            :aria-pressed="activeTutorial === 'ios'"
                            :class="{ active: activeTutorial === 'ios' }"
                            @click="
                                activeTutorial =
                                    activeTutorial === 'ios' ? null : 'ios'
                            "
                        >
                            {{ $t('user.free.tutorialTabIos') }}
                        </button>
                        <button type="button"
                            class="tutorial-platform-btn"
                            :aria-pressed="activeTutorial === 'windows'"
                            :class="{ active: activeTutorial === 'windows' }"
                            @click="
                                activeTutorial =
                                    activeTutorial === 'windows'
                                        ? null
                                        : 'windows'
                            "
                        >
                            {{ $t('user.free.tutorialTabWindows') }}
                        </button>
                        <button type="button"
                            class="tutorial-platform-btn"
                            :aria-pressed="activeTutorial === 'android'"
                            :class="{ active: activeTutorial === 'android' }"
                            @click="
                                activeTutorial =
                                    activeTutorial === 'android'
                                        ? null
                                        : 'android'
                            "
                        >
                            {{ $t('user.free.tutorialTabAndroid') }}
                        </button>
                    </div>
                    <p v-if="!activeTutorial" class="device-hint">{{ $t('freePage.chooseDevice') }}</p>
                    <div v-if="activeTutorial" class="tutorial-panel">
                        <template v-if="activeTutorial === 'ios'">
                            <div class="tutorial-download">
                                <p class="tutorial-download-label">
                                    {{ $t('user.free.clientDownloadTitle') }}
                                </p>
                                <a
                                    href="https://apps.apple.com/app/id932747118"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    >{{
                                        $t(
                                            'user.free.clientDownloadShadowrocket',
                                        )
                                    }}</a
                                >
                                <a
                                    href="https://apps.apple.com/app/id1596063299"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    >{{
                                        $t('user.free.clientDownloadStash')
                                    }}</a
                                >
                            </div>
                            <div class="tutorial-client">
                                <p class="tutorial-client-title">
                                    {{
                                        $t(
                                            'user.free.tutorialShadowrocketTitle',
                                        )
                                    }}
                                </p>
                                <ol class="tutorial-steps">
                                    <li>
                                        {{
                                            $t(
                                                'user.free.tutorialShadowrocketStep2',
                                            )
                                        }}
                                    </li>
                                    <li>
                                        {{
                                            $t(
                                                'user.free.tutorialShadowrocketStep3',
                                            )
                                        }}
                                    </li>
                                    <li>
                                        {{
                                            $t(
                                                'user.free.tutorialShadowrocketStep4',
                                            )
                                        }}
                                    </li>
                                    <li>
                                        {{
                                            $t(
                                                'user.free.tutorialShadowrocketStep5',
                                            )
                                        }}
                                    </li>
                                    <li>
                                        {{
                                            $t(
                                                'user.free.tutorialShadowrocketStep6',
                                            )
                                        }}
                                    </li>
                                </ol>
                                <div
                                    v-if="tutorialImages.shadowrocket.length"
                                    class="tutorial-images"
                                >
                                    <el-image loading="lazy"
                                        v-for="(
                                            src, i
                                        ) in tutorialImages.shadowrocket"
                                        :key="i"
                                        :src="src"
                                        :preview-src-list="
                                            tutorialImages.shadowrocket
                                        "
                                        :initial-index="i"
                                        class="tutorial-img"
                                        fit="contain"
                                    />
                                </div>
                            </div>
                            <div class="tutorial-client">
                                <p class="tutorial-client-title">
                                    {{ $t('user.free.tutorialStashTitle') }}
                                </p>
                                <ol class="tutorial-steps">
                                    <li>
                                        {{ $t('user.free.tutorialStashStep2') }}
                                    </li>
                                    <li>
                                        {{ $t('user.free.tutorialStashStep3') }}
                                    </li>
                                    <li>
                                        {{ $t('user.free.tutorialStashStep4') }}
                                    </li>
                                </ol>
                                <div
                                    v-if="tutorialImages.stash.length"
                                    class="tutorial-images"
                                >
                                    <el-image loading="lazy"
                                        v-for="(src, i) in tutorialImages.stash"
                                        :key="i"
                                        :src="src"
                                        :preview-src-list="tutorialImages.stash"
                                        :initial-index="i"
                                        class="tutorial-img"
                                        fit="contain"
                                    />
                                </div>
                            </div>
                        </template>
                        <template v-else-if="activeTutorial === 'windows'">
                            <div class="tutorial-download">
                                <p class="tutorial-download-label">
                                    {{ $t('user.free.clientDownloadTitle') }}
                                </p>
                                <a
                                    href="https://github.com/2dust/v2rayN/releases"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    >{{
                                        $t('user.free.clientDownloadV2rayn')
                                    }}</a
                                >
                                <a
                                    href="https://github.com/clash-verge-rev/clash-verge-rev/releases"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    >{{
                                        $t(
                                            'user.free.clientDownloadClashVergeRev',
                                        )
                                    }}</a
                                >
                            </div>
                            <div class="tutorial-client">
                                <p class="tutorial-client-title">
                                    {{ $t('user.free.tutorialV2raynTitle') }}
                                </p>
                                <ol class="tutorial-steps">
                                    <li>
                                        {{
                                            $t('user.free.tutorialV2raynStep2')
                                        }}
                                    </li>
                                    <li>
                                        {{
                                            $t('user.free.tutorialV2raynStep3')
                                        }}
                                    </li>
                                    <li>
                                        {{
                                            $t('user.free.tutorialV2raynStep4')
                                        }}
                                    </li>
                                    <li>
                                        {{
                                            $t('user.free.tutorialV2raynStep5')
                                        }}
                                    </li>
                                    <li>
                                        {{
                                            $t('user.free.tutorialV2raynStep6')
                                        }}
                                    </li>
                                </ol>
                                <div
                                    v-if="tutorialImages.v2rayn.length"
                                    class="tutorial-images"
                                >
                                    <el-image loading="lazy"
                                        v-for="(
                                            src, i
                                        ) in tutorialImages.v2rayn"
                                        :key="i"
                                        :src="src"
                                        :preview-src-list="
                                            tutorialImages.v2rayn
                                        "
                                        :initial-index="i"
                                        class="tutorial-img"
                                        fit="contain"
                                    />
                                </div>
                            </div>
                            <div class="tutorial-client">
                                <p class="tutorial-client-title">
                                    {{
                                        $t('user.free.tutorialClashVergeTitle')
                                    }}
                                </p>
                                <ol class="tutorial-steps">
                                    <li>
                                        {{
                                            $t(
                                                'user.free.tutorialClashVergeStep2',
                                            )
                                        }}
                                    </li>
                                    <li>
                                        {{
                                            $t(
                                                'user.free.tutorialClashVergeStep3',
                                            )
                                        }}
                                    </li>
                                    <li>
                                        {{
                                            $t(
                                                'user.free.tutorialClashVergeStep4',
                                            )
                                        }}
                                    </li>
                                    <li>
                                        {{
                                            $t(
                                                'user.free.tutorialClashVergeStep5',
                                            )
                                        }}
                                    </li>
                                    <li>
                                        {{
                                            $t(
                                                'user.free.tutorialClashVergeStep6',
                                            )
                                        }}
                                    </li>
                                </ol>
                                <div
                                    v-if="tutorialImages.clashVerge.length"
                                    class="tutorial-images"
                                >
                                    <el-image loading="lazy"
                                        v-for="(
                                            src, i
                                        ) in tutorialImages.clashVerge"
                                        :key="i"
                                        :src="src"
                                        :preview-src-list="
                                            tutorialImages.clashVerge
                                        "
                                        :initial-index="i"
                                        class="tutorial-img"
                                        fit="contain"
                                    />
                                </div>
                            </div>
                        </template>
                        <template v-else-if="activeTutorial === 'android'">
                            <div class="tutorial-download">
                                <p class="tutorial-download-label">
                                    {{ $t('user.free.clientDownloadTitle') }}
                                </p>
                                <a
                                    href="https://github.com/2dust/v2rayNG/releases"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    >{{
                                        $t('user.free.clientDownloadV2rayNG')
                                    }}</a
                                >
                                <a
                                    href="https://github.com/MetaCubeX/ClashMetaForAndroid/releases"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    >{{
                                        $t('user.free.clientDownloadClashMeta')
                                    }}</a
                                >
                            </div>
                            <div class="tutorial-client">
                                <p class="tutorial-client-title">
                                    {{ $t('user.free.tutorialV2rayNGTitle') }}
                                </p>
                                <ol class="tutorial-steps">
                                    <li>
                                        {{
                                            $t('user.free.tutorialV2rayNGStep2')
                                        }}
                                    </li>
                                    <li>
                                        {{
                                            $t('user.free.tutorialV2rayNGStep3')
                                        }}
                                    </li>
                                    <li>
                                        {{
                                            $t('user.free.tutorialV2rayNGStep4')
                                        }}
                                    </li>
                                </ol>
                                <div
                                    v-if="tutorialImages.v2rayng.length"
                                    class="tutorial-images"
                                >
                                    <el-image loading="lazy"
                                        v-for="(
                                            src, i
                                        ) in tutorialImages.v2rayng"
                                        :key="i"
                                        :src="src"
                                        :preview-src-list="
                                            tutorialImages.v2rayng
                                        "
                                        :initial-index="i"
                                        class="tutorial-img"
                                        fit="contain"
                                    />
                                </div>
                            </div>
                            <div class="tutorial-client">
                                <p class="tutorial-client-title">
                                    {{ $t('user.free.tutorialClashMetaTitle') }}
                                </p>
                                <ol class="tutorial-steps">
                                    <li>
                                        {{
                                            $t(
                                                'user.free.tutorialClashMetaStep2',
                                            )
                                        }}
                                    </li>
                                    <li>
                                        {{
                                            $t(
                                                'user.free.tutorialClashMetaStep3',
                                            )
                                        }}
                                    </li>
                                    <li>
                                        {{
                                            $t(
                                                'user.free.tutorialClashMetaStep4',
                                            )
                                        }}
                                    </li>
                                    <li>
                                        {{
                                            $t(
                                                'user.free.tutorialClashMetaStep5',
                                            )
                                        }}
                                    </li>
                                </ol>
                                <div
                                    v-if="tutorialImages.clashMeta.length"
                                    class="tutorial-images"
                                >
                                    <el-image loading="lazy"
                                        v-for="(
                                            src, i
                                        ) in tutorialImages.clashMeta"
                                        :key="i"
                                        :src="src"
                                        :preview-src-list="
                                            tutorialImages.clashMeta
                                        "
                                        :initial-index="i"
                                        class="tutorial-img"
                                        fit="contain"
                                    />
                                </div>
                            </div>
                        </template>
                    </div>
                </div>

                    </div>
                    <aside class="account-panel">
                        <div class="account-heading"><svg-icon icon-class="user" /><h3>{{ $t('user.free.accountInfo') }}</h3></div>
                        <dl class="account-metrics"><div><dt>{{ $t('user.free.traffic') }}</dt><dd>{{ account.used }} <span>/ {{ account.quota }}</span></dd></div><div><dt>{{ $t('user.free.expiryDate') }}</dt><dd>{{ account.expiryDate || '—' }}</dd></div><div><dt>{{ $t('user.free.password') }}</dt><dd><button class="password-copy" type="button" :disabled="!account.password" @click="copyText(account.password)">{{ account.password || '—' }} <span v-if="account.password">{{ $t('freePage.copy') }}</span></button></dd></div></dl>
                        <div class="account-note"><svg-icon icon-class="documentation" /><p>{{ $t('freePage.accountHint') }}</p></div>
                        <router-link class="account-register" to="/register">{{ $t('freePage.createAccount') }} ↗</router-link>
                    </aside>
                </div>
                <details v-if="!freeLoading && !freeError" class="nodes-details"><summary>{{ $t('user.free.nodeLinks') }} <span>{{ links.length }}</span></summary>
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
            </section>
            <section id="free-plans" class="plans-section"><div class="section-heading"><div><span class="section-kicker">FIND YOUR PLAN</span><h2>{{ $t('user.free.planListTitle') }}</h2></div><span class="section-caption">{{ $t('freePage.plansHint') }}</span></div>
                <div v-if="plansLoading" class="load-state" role="status">{{ $t('freePage.loading') }}</div>
                <div v-else-if="plansError" class="load-state error-state"><p>{{ $t('freePage.plansError') }}</p><el-button @click="getPlanList">{{ $t('freePage.retry') }}</el-button></div>
                <template v-else>
                <div v-if="paidPlans.length > 0" class="plan-grid">
                    <div
                        v-for="plan in paidPlans"
                        :key="plan.name"
                        class="plan-card"
                        role="button" tabindex="0"
                        @keydown.enter.prevent="openPlanDialog(plan)"
                        @keydown.space.prevent="openPlanDialog(plan)"
                        @click="openPlanDialog(plan)"
                    >
                        <p class="plan-label">{{ getPlanLabel(plan) }}</p>
                        <p v-if="getPlanDescription(plan)" class="plan-desc">
                            {{ getPlanDescription(plan) }}
                        </p>
                        <p class="plan-price">
                            ¥{{ formatPlanPrice(plan.price) }}
                        </p>
                        <p>
                            {{ $t('user.free.planDuration') }}:
                            {{ plan.duration_days }} {{ $t('user.days') }}
                        </p>
                        <p>
                            {{ $t('user.free.planTraffic') }}:
                            {{ plan.total_data_gb }}GB
                        </p>
                        <span class="plan-select" aria-hidden="true">{{ $t('freePage.choosePlan') }} →</span>
                    </div>
                </div>
                <p v-else class="empty-text">
                    {{ $t('user.free.emptyPlans') }}
                </p>

                </template>
            </section>
            <section class="help-banner"><div><h2>{{ $t('freePage.helpTitle') }}</h2><p>{{ $t('freePage.helpHint') }}</p></div><a :href="supportBotLink" target="_blank" rel="noopener noreferrer"><svg-icon icon-class="customer-service" /> {{ $t('sidebar.customerService') }} ↗</a></section>
            <footer class="free-footer"><span>{{ settingsStore.docTitle || 'PP' }} · {{ $t('loginPage.footer') }}</span><button type="button" @click="openTelegramChannel"><svg-icon icon-class="telegram" /> Telegram ↗</button></footer>
        </div>
        <el-dialog
            class="qrcode-dialog"
            title=""
            v-model="qrcodeVisible"
            width="280px"
            :show-close="false"
            :close-on-click-modal="true"
            @opened="renderQRCode"
            @close="closeQRCode"
        >
            <div ref="qrcode" class="qrcodeCenter"></div>
        </el-dialog>

        <el-dialog
            class="plan-dialog"
            :title="
                selectedPlan
                    ? getPlanLabel(selectedPlan)
                    : $t('user.free.planListTitle')
            "
            v-model="planDialogVisible"
            :width="planDialogWidth"
            :show-close="true"
            :close-on-click-modal="!planCodeSent && !planOrderCreated"
            :close-on-press-escape="!planCodeSent && !planOrderCreated"
        >
            <div v-if="!selectedPlan">
                <div v-if="paidPlans.length > 0" class="plan-grid">
                    <div
                        v-for="plan in paidPlans"
                        :key="`dialog-${plan.name}`"
                        class="plan-card"
                        role="button" tabindex="0"
                        @keydown.enter.prevent="openPlanDialog(plan)"
                        @keydown.space.prevent="openPlanDialog(plan)"
                        @click="openPlanDialog(plan)"
                    >
                        <p class="plan-label">{{ getPlanLabel(plan) }}</p>
                        <p v-if="getPlanDescription(plan)" class="plan-desc">
                            {{ getPlanDescription(plan) }}
                        </p>
                        <p class="plan-price">
                            ¥{{ formatPlanPrice(plan.price) }}
                        </p>
                        <p>
                            {{ $t('user.free.planDuration') }}:
                            {{ plan.duration_days }} {{ $t('user.days') }}
                        </p>
                        <p>
                            {{ $t('user.free.planTraffic') }}:
                            {{ plan.total_data_gb }}GB
                        </p>
                        <span class="plan-select" aria-hidden="true">{{ $t('freePage.choosePlan') }} →</span>
                    </div>
                </div>
                <p v-else class="empty-text">
                    {{ $t('user.free.emptyPlans') }}
                </p>
            </div>

            <div v-else class="plan-dialog-content">
                <el-button
                    type="info"
                    plain
                    size="small"
                    class="plan-back-btn"
                    :disabled="planCodeSent"
                    @click="backToPlanList"
                >
                    {{ $t('user.free.backToPlans') }}
                </el-button>

                <p class="plan-dialog-price">
                    ¥{{ formatPlanPrice(selectedPlan.price) }}
                </p>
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
                        <div
                            v-if="selectedPlanImage"
                            class="plan-dialog-qrcode"
                        >
                            <img
                                :src="selectedPlanImage"
                                :alt="getPlanLabel(selectedPlan)"
                                class="plan-dialog-image"
                            />
                        </div>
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
                            <p>{{ $t('user.free.paymentNote') }}</p>
                            <span
                                class="copy-value"
                                @click="copyText(orderName)"
                                >{{ orderName }}</span
                            >
                            <p>{{ $t('user.free.clickToCopyNote') }}</p>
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
import BrandLogo from '@/components/BrandLogo'
import { generateOrder, orderStatus, sendCode } from '@/api/email'
import { planList } from '@/api/plan'
import { freeUserInfo } from '@/api/user'
import { useSettingsStore } from '@/store/settings'
import { readableBytes } from '@/utils/common'
import { Grid, Link as LinkIcon } from '@element-plus/icons-vue'
import QRCode from 'easyqrcodejs'
import { ElMessage } from 'element-plus'

const BASE_URL = import.meta.env.BASE_URL || '/'
const SUPPORT_BOT_LINK = 'https://t.me/TrojanAccess_bot?start=help'
const mailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default {
    name: 'FreePage',
    setup() { return { settingsStore: useSettingsStore() } },
    components: {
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
            activeTutorial: null,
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
            // 教程截图配置：将截图放入 public/tutorial/ 目录后填写文件名
            tutorialImages: {
                shadowrocket: [
                    'https://raw.githubusercontent.com/shadowrocketHelp/help/master/ssrHelp/img/ios/ios4.png',
                    'https://raw.githubusercontent.com/shadowrocketHelp/help/master/ssrHelp/img/ios/ios5.png',
                ],
                stash: [
                    'https://raw.githubusercontent.com/Repcz/Repcz.github.io/main/docs/stash/Photo/s2.webp',
                    'https://raw.githubusercontent.com/Repcz/Repcz.github.io/main/docs/stash/Photo/s4.webp',
                ],
                v2rayn: [
                    'https://www.bwgss.org/wp-content/uploads/2025/07/v2rayn-paste-subscription.avif',
                    'https://www.bwgss.org/wp-content/uploads/2025/07/v2rayn-set-active-server.avif',
                ],
                clashVerge: [
                    'https://github.com/clashbk/clash/wiki/assets/1706242274-ClashVerge-Profiles-Import.jpg',
                    'https://github.com/clashbk/clash/wiki/assets/1706248489-ClashVerge-Enable-System-Proxy.jpg',
                ],
                v2rayng: [
                    'https://www.babeedu.net/wp-content/uploads/2026/03/zirulink-android-v2rayng-subscription-setup-tutorial-1024x741.png',
                ],
                clashMeta: [
                    'https://www.bwgss.org/wp-content/uploads/2025/10/cfa-paste-url-and-name.avif',
                    'https://www.bwgss.org/wp-content/uploads/2025/10/cfa-config-list-select.avif',
                ],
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
            handler(title) { if (this.$route.path === '/free') document.title = title },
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
            const value = Number(price)
            if (!Number.isFinite(value)) {
                return '0.00'
            }
            return value.toFixed(2)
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
        getCurrentLocale() {
            const locale = this.$i18n?.locale
            return typeof locale === 'string' ? locale : locale?.value || 'en'
        },
        isZhLocale() {
            return String(this.getCurrentLocale() || '')
                .toLowerCase()
                .startsWith('zh')
        },
        getPlanLabel(plan) {
            const zhLabel = plan?.label
            const enLabel = plan?.label_en
            const selected = this.isZhLocale() ? zhLabel : enLabel
            return selected || zhLabel || enLabel || ''
        },
        getPlanDescription(plan) {
            const zhDesc = plan?.description
            const enDesc = plan?.description_en
            const selected = this.isZhLocale() ? zhDesc : enDesc
            return selected || zhDesc || enDesc || ''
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
        openPlanListDialog() {
            this.stopOrderPolling()
            this.selectedPlan = null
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
        backToPlanList() {
            this.stopOrderPolling()
            this.selectedPlan = null
            this.planOrderCreated = false
            this.planCodeDigits = ['', '', '', '', '', '']
            this.planCodeRefs = []
            this.orderName = ''
            this.orderPollingState = 'idle'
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
        renderQRCode() {
            this.$nextTick(() => {
                if (!this.$refs.qrcode || !this.shareLink) {
                    return
                }
                this.$refs.qrcode.innerHTML = ''
                // eslint-disable-next-line no-new
                new QRCode(this.$refs.qrcode, {
                    width: 220,
                    height: 220,
                    text: this.shareLink,
                })
            })
        },
        closeQRCode() {
            if (this.$refs.qrcode) {
                this.$refs.qrcode.innerHTML = ''
            }
            this.shareLink = ''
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
:deep(.plan-dialog.el-dialog),
:deep(.plan-dialog .el-dialog) {
    max-width: calc(100vw - 32px);
    box-sizing: border-box;
}

.free-page {
    min-height: 100%;
    width: 100%;
    background-color: #f7f8fc;
    color: #302c46;
    --el-color-primary: #6d4ce8;
    --el-color-primary-light-3: #947aef;
    --el-color-primary-light-5: #b6a3f4;
    --el-color-primary-light-7: #d6caf9;
    --el-color-primary-light-8: #e3dbfb;
    --el-color-primary-light-9: #f1edfd;
    --el-color-primary-dark-2: #583ac7;
    overflow-x: hidden;
}

.info-page {
    max-width: 860px;
    margin: 20px auto;
    padding: 0 16px 32px;
    font-size: 14px;
}

.card {
    margin-bottom: 16px;
    padding: 20px;
    border-radius: 12px;
    background: var(--el-bg-color);
    border: 1px solid var(--el-border-color-lighter);
}

.card h2 {
    margin: 0 0 12px;
    font-size: 17px;
    font-weight: 700;
}

.card p {
    margin: 6px 0;
    line-height: 1.75;
    word-break: break-all;
}

.subtitle {
    display: block;
    margin: 0 0 10px;
    font-size: 14px;
    font-weight: 700;
}

.divider {
    height: 1px;
    margin: 18px 0;
    background: var(--el-border-color-lighter);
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
    background: var(--el-fill-color-extra-light);
}

.link-block + .link-block {
    margin-top: 8px;
}

.account-info {
    padding: 12px 14px;
    border-radius: 8px;
    border: 1px solid var(--el-border-color-lighter);
    background: var(--el-fill-color-extra-light);
}

.account-info p {
    margin: 4px 0;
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

.download-guide {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
}

.download-guide > .subtitle {
    grid-column: 1 / -1;
}

.download-item {
    padding: 12px 14px;
    border-radius: 8px;
    border: 1px solid var(--el-border-color-lighter);
    background: var(--el-fill-color-extra-light);
}

.download-platform {
    margin: 0 0 6px;
    font-weight: 600;
}

.download-item p {
    margin: 0;
    line-height: 1.9;
}

.download-item a {
    color: #0d6efd;
    text-decoration: underline;
}

.download-item a:hover {
    opacity: 0.8;
}

.tutorial-subscribe {
    margin-bottom: 12px;
}

.tutorial-download {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px 14px;
    padding: 10px 14px;
    margin-bottom: 12px;
    border-radius: 8px;
    border: 1px solid var(--el-border-color-lighter);
    background: var(--el-fill-color-extra-light);
}

.tutorial-download-label {
    margin: 0;
    font-size: 12px;
    font-weight: 600;
    color: var(--el-text-color-secondary);
    width: 100%;
}

.tutorial-download a {
    font-size: 13px;
    color: #0d6efd;
    text-decoration: underline;
}

.tutorial-download a:hover {
    opacity: 0.8;
}

.tutorial-card {
    padding: 16px;
    border-radius: 10px;
    border: 1px solid var(--el-border-color-lighter);
    background: var(--el-fill-color-extra-light);
}

.tutorial-card .subscribe-block {
    margin-bottom: 14px;
}

.tutorial-platform-row {
    display: flex;
    gap: 0;
    margin-top: 2px;
    border-bottom: 1px solid var(--el-border-color-lighter);
}

.tutorial-platform-btn {
    flex: 1;
    padding: 8px 0;
    font-size: 13px;
    font-weight: 600;
    text-align: center;
    color: var(--el-text-color-secondary);
    cursor: pointer;
    border-bottom: 2px solid transparent;
    border-right: 1px solid var(--el-border-color-lighter);
    margin-bottom: -1px;
    transition:
        color 0.2s,
        border-color 0.2s;
    user-select: none;
}

.tutorial-platform-btn:last-child {
    border-right: none;
}

.tutorial-platform-btn:hover {
    color: var(--el-color-primary);
}

.tutorial-platform-btn.active {
    color: var(--el-color-primary);
    border-bottom-color: var(--el-color-primary);
}

.tutorial-panel {
    margin-top: 12px;
}

.tutorial-client {
    padding: 12px 14px;
    border-radius: 8px;
    border: 1px solid var(--el-border-color-lighter);
    background: var(--el-fill-color-extra-light);
    margin-bottom: 10px;
}

.tutorial-client:last-child {
    margin-bottom: 0;
}

.tutorial-client-title {
    margin: 0 0 8px;
    font-size: 13px;
    font-weight: 700;
}

.tutorial-steps {
    margin: 0;
    padding-left: 18px;
    color: var(--el-text-color-regular);
    line-height: 1.9;
}

.tutorial-steps li {
    padding: 1px 0;
}

.tutorial-images {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
    margin-top: 12px;
}

.tutorial-img {
    width: 100%;
    height: 240px;
    border-radius: 8px;
    border: 1px solid var(--el-border-color-lighter);
    background-color: var(--el-fill-color-lighter);
    cursor: zoom-in;
}

:deep(.tutorial-img .el-image__inner) {
    border-radius: 8px;
}

@media (max-width: 600px) {
    .tutorial-images {
        grid-template-columns: 1fr;
    }

    .tutorial-img {
        height: 200px;
    }
}

.link-row {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: nowrap;
}

.link-actions {
    display: flex;
    gap: 2px;
    flex-wrap: nowrap;
    margin-top: 2px;
    margin-left: auto;
    opacity: 0;
    transform: translateY(-2px);
    pointer-events: none;
    transition:
        opacity 0.15s ease,
        transform 0.15s ease;
}

.trial-card {
    padding: 14px 16px;
    border-radius: 10px;
    border: 1px solid rgba(13, 110, 253, 0.2);
    background: rgba(13, 110, 253, 0.04);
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
    margin-left: 0;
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
    .card {
        padding: 14px;
    }

    .download-guide {
        grid-template-columns: 1fr;
    }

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

.node-title {
    margin-top: 4px;
    font-weight: 600;
}

.link-label {
    margin: 0;
    color: #0d6efd;
    text-decoration: underline;
}

.link-text {
    margin: 0;
    color: #0d6efd;
    cursor: pointer;
    text-decoration: underline;
    flex: 1 1 auto;
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.empty-text {
    color: var(--el-text-color-secondary);
}

.copy-value {
    color: #0d6efd;
    cursor: pointer;
    text-decoration: underline;
}

.plan-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 12px;
}

.plan-card {
    padding: 14px;
    border-radius: 10px;
    border: 1px solid var(--el-border-color-lighter);
    background: var(--el-fill-color-extra-light);
    cursor: pointer;
    transition:
        transform 0.15s ease,
        box-shadow 0.15s ease,
        border-color 0.15s ease;
}

.plan-card:hover {
    transform: translateY(-2px);
    border-color: var(--el-color-primary-light-5);
    box-shadow: 0 10px 24px rgba(13, 110, 253, 0.08);
}

.plan-label {
    margin: 0 0 6px;
    font-weight: 600;
}

.plan-desc {
    margin: 0 0 8px;
    color: var(--el-text-color-secondary);
    font-size: 12px;
    line-height: 1.6;
}

.plan-price {
    margin: 0 0 8px;
    font-size: 22px;
    font-weight: 700;
    color: #0d6efd;
}

.plan-dialog-content {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.plan-back-btn {
    align-self: flex-start;
}

.plan-dialog-price {
    margin: 0;
    font-size: 24px;
    font-weight: 700;
    color: #0d6efd;
    text-align: center;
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
    box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.15);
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

.plan-dialog-qrcode {
    display: flex;
    justify-content: center;
}

.plan-dialog-image {
    width: 220px;
    max-width: 100%;
    height: auto;
    border-radius: 12px;
    border: 1px solid var(--el-border-color-lighter);
}

.plan-order-status {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    color: #0d6efd;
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
    background: linear-gradient(135deg, #3b4b61, #1f2a38);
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
    color: #1f7afc;
    text-align: center;
}

.plan-success-desc {
    margin: 0;
    text-align: center;
    color: var(--el-text-color-regular);
}

.plan-success-desc strong {
    font-weight: 800;
    color: #0b558e;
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
    color: #00e0ff;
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
    border: 2px solid rgba(13, 110, 253, 0.2);
    border-top-color: #0d6efd;
    border-radius: 50%;
    animation: plan-spin 0.9s linear infinite;
}

.action-buttons {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    align-items: center;
}

.action-buttons :deep(.el-button) {
    text-transform: uppercase;
}

.join-group-btn {
    margin-left: auto;
}

.qrcodeCenter {
    text-align: center;
    word-break: break-all;
    margin: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
}

.qrcode-dialog :deep(.el-dialog__header) {
    padding: 8px 8px 0;
}

.qrcode-dialog :deep(.el-dialog__body) {
    padding: 8px;
    display: flex;
    justify-content: center;
}

@media (max-width: 768px) {
    .action-buttons {
        width: 100%;
        flex-direction: column;
        align-items: stretch;
    }

    .plan-grid {
        grid-template-columns: 1fr;
    }

    .action-buttons :deep(.el-button) {
        width: 100%;
        margin-left: 0;
    }

    .join-group-btn {
        margin-left: 0;
    }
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
.page-width { width: min(1120px, calc(100% - 64px)); margin: 0 auto; }
.free-header { padding: 26px 0; display: flex; align-items: center; justify-content: space-between; gap: 20px; }
.free-brand { display: flex; gap: 10px; align-items: center; font-size: 23px; font-weight: 750; letter-spacing: -.5px; }
.free-header nav { display: flex; align-items: center; gap: 25px; font-size: 13px; color: #6b637e; }
.language-button { font: inherit; font-size: 12px; background: transparent; color: #7d748e; border: 0; cursor: pointer; padding: 8px 0; }
.free-header .nav-register { background: #6d4ce8; padding: 11px 18px; border-radius: 9px; color: white; }
.free-hero { margin: 16px 0 30px; display: grid; grid-template-columns: 1.3fr 1fr; padding: 52px 54px; border: 1px solid #e8e0f8; border-radius: 26px; background: radial-gradient(ellipse at 80% 50%, #ddcffb99, transparent 70%), #f0ecfb; overflow: hidden; }
.hero-eyebrow, .section-kicker { font-size: 10px; font-weight: 700; letter-spacing: 2px; color: #9988ba; }
.hero-copy h1 { margin: 22px 0 18px; font-size: clamp(30px, 3.4vw, 45px); line-height: 1.45; letter-spacing: -1.5px; }
.hero-copy h1 span { color: #6d4ce8; }
.hero-copy > p { font-size: 14px; color: #81758f; line-height: 1.9; max-width: 410px; margin: 0; }
.hero-actions { display: flex; align-items: center; gap: 24px; margin: 28px 0 22px; font-size: 13px; }
.primary-link { display: inline-flex; align-items: center; gap: 24px; padding: 15px 20px; background: #6d4ce8; border-radius: 10px; color: white; box-shadow: 0 8px 20px #6d4ce820; }
.primary-link:hover { background: #5e3cd6; }
.secondary-link { color: #7c6b99; }
.hero-tags { display: flex; flex-wrap: wrap; gap: 10px 20px; color: #a091b2; font-size: 11px; }
.hero-visual { position: relative; display: grid; place-items: center; min-height: 270px; }
.hero-logo { width: 142px; height: 142px; padding: 14px; border: 1px solid #fff; border-radius: 36px; background: #ffffff88; transform: rotate(-12deg); z-index: 1; box-shadow: 0 24px 28px #6d4ce82b; }
.hero-logo > img { display: block; width: 100%; height: 100%; }
.hero-orbit { position: absolute; width: 290px; height: 290px; border-radius: 50%; border: 1px solid #c8b6e75c; box-shadow: 0 0 0 35px #ffffff18, 0 0 0 70px #ffffff12; }
.hero-badge { position: absolute; bottom: 12px; right: 8px; padding: 15px 20px; border-radius: 15px; background: #ffffffed; box-shadow: 0 8px 20px #60418c0b; z-index: 2; display: flex; gap: 14px; align-items: center; }
.hero-badge > .svg-icon { font-size: 25px; color: #8b66e6; }
.hero-badge div { display: flex; flex-direction: column; gap: 5px; }
.hero-badge strong { font-size: 17px; color: #5c447b; }
.hero-badge span { font-size: 11px; color: #a294b1; }
.quick-steps { display: grid; grid-template-columns: repeat(3, 1fr); list-style: none; padding: 0; margin: 32px 0 52px; gap: 24px; }
.quick-steps li { display: flex; gap: 15px; padding: 0 14px; }
.quick-steps li > span { color: #b6a6d1; font-size: 22px; font-weight: 650; line-height: 1.2; }
.quick-steps strong { font-size: 13px; font-weight: 600; color: #655875; }
.quick-steps p { font-size: 11px; line-height: 1.8; color: #a094ad; margin: 7px 0 0; }
.section-heading { display: flex; align-items: end; justify-content: space-between; gap: 24px; margin-bottom: 24px; }
.section-heading h2 { font-size: 24px; letter-spacing: -.5px; margin: 10px 0 0; }
.section-caption { font-size: 12px; color: #a397b0; line-height: 1.7; }
.access-section, .plans-section { scroll-margin-top: 24px; margin-bottom: 48px; }
.access-grid { display: grid; grid-template-columns: minmax(0, 1fr) 285px; gap: 22px; align-items: start; }
.access-primary { min-width: 0; }
.trial-card { padding: 25px; border-radius: 17px; background: #fff; border: 1px solid #e7dff5; margin-bottom: 20px; }
.trial-card .subtitle { font-size: 17px; color: #594370; }
.trial-description, .trial-note { line-height: 1.9; color: #95859f; }
.trial-row { margin: 18px 0; padding: 12px; border: 1px solid #ede7f5; background: #faf8fd; border-radius: 10px; flex-wrap: wrap; }
.trial-row .link-text { width: 100%; }
.trial-row .link-actions { margin-left: 0; }
.tutorial-card { padding: 25px; border-radius: 17px; background: white; border-color: #eae5f2; }
.tutorial-card > .subtitle { font-size: 17px; margin-bottom: 20px; }
.tutorial-platform-row { gap: 8px; border: 0; padding: 5px; border-radius: 10px; background: #f6f3fb; }
.tutorial-platform-btn { border: 0; background: transparent; border-radius: 7px; padding: 11px 4px; font-family: inherit; }
.tutorial-platform-btn.active { background: white; color: #6d4ce8; box-shadow: 0 2px 8px #4a325c0a; }
.tutorial-download, .tutorial-client { background: #fcfbfe; border-color: #eeebf5; }
.account-panel { border-radius: 17px; border: 1px solid #eae5f2; background: white; padding: 24px; }
.account-heading { display: flex; align-items: center; gap: 10px; color: #6d4ce8; }
.account-heading h3 { color: #655176; font-size: 15px; margin: 0; }
.account-metrics { margin: 24px 0; }
.account-metrics > div { padding-bottom: 18px; margin-bottom: 18px; border-bottom: 1px solid #f0ebf5; }
.account-metrics dt { font-size: 11px; color: #a191ae; margin-bottom: 9px; }
.account-metrics dd { margin: 0; font-size: 13px; font-weight: 600; overflow-wrap: anywhere; }
.account-metrics dd > span { color: #b0a3bb; font-weight: 400; }
.password-copy { background: transparent; border: 0; font: inherit; color: #76648f; cursor: pointer; padding: 0; text-align: left; word-break: break-all; }
.password-copy span { display: inline-block; color: #a899bb; font-size: 10px; margin-left: 8px; }
.account-note { display: flex; gap: 10px; color: #a295af; }
.account-note .svg-icon { flex-shrink: 0; margin-top: 3px; }
.account-note p { font-size: 11px; line-height: 1.9; margin: 0; }
.account-register { display: block; margin-top: 24px; padding: 12px; border: 1px solid #e8dff5; border-radius: 9px; color: #806299; text-align: center; font-size: 12px; }
.nodes-details { margin-top: 20px; padding: 20px 24px; border: 1px solid #eae5f2; background: white; border-radius: 15px; }
.nodes-details summary { cursor: pointer; color: #83708f; font-size: 13px; }
.nodes-details summary span { font-size: 11px; background: #f1ecf9; color: #a08bb7; padding: 3px 8px; border-radius: 5px; margin-left: 8px; }
.nodes-details .links { margin-top: 22px; }
.link-text { display: block; background: none; padding: 0; border: 0; font: inherit; font-size: 12px; text-align: left; line-height: 1.8; min-width: 0; flex: 1; overflow-wrap: anywhere; color: #82679f; }
.link-actions { opacity: 1; pointer-events: auto; transform: none; flex-shrink: 0; gap: 6px; }
.link-actions .el-button + .el-button { margin-left: 0; }
.link-actions .el-button { height: 30px; border-radius: 7px; }
.link-block { border-color: #ede7f4; background: #fbf9fe; }
.empty-text { font-size: 13px; padding: 14px; color: #a798b3; }
.load-state { background: white; padding: 45px 20px; text-align: center; border: 1px solid #eae5f2; border-radius: 17px; color: #a08dad; font-size: 13px; line-height: 1.8; }
.error-state p { margin: 0 0 15px; }
.plan-grid { grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 18px; }
.plan-card { padding: 25px; background: white; border: 1px solid #eae5f2; border-radius: 17px; color: #9988a6; font-size: 12px; }
.plan-card p { line-height: 1.8; margin: 8px 0; word-break: normal; overflow-wrap: anywhere; }
.plan-card .plan-label { color: #5e476e; font-size: 16px; font-weight: 650; margin-bottom: 12px; }
.plan-card .plan-price { font-size: 29px; color: #6d4ce8; margin: 20px 0; }
.plan-card .plan-desc { line-height: 1.9; min-height: 42px; }
.plan-card:hover { box-shadow: 0 10px 25px #7751970d; border-color: #b69bde; }
.help-banner { display: flex; justify-content: space-between; align-items: center; gap: 25px; padding: 30px 34px; background: #efebf8; border-radius: 18px; margin: 16px 0 32px; }
.help-banner h2 { font-size: 19px; margin: 0 0 10px; color: #685077; }
.help-banner p { font-size: 12px; color: #9c89aa; line-height: 1.8; margin: 0; }
.help-banner a { display: flex; align-items: center; gap: 9px; white-space: nowrap; font-size: 12px; color: #816394; padding: 12px 16px; border-radius: 9px; background: white; }
.free-footer { display: flex; justify-content: space-between; align-items: center; gap: 20px; padding: 0 0 24px; color: #a99ab3; font-size: 11px; }
.free-footer button { background: transparent; border: 0; font: inherit; color: #9985a8; cursor: pointer; padding: 8px 0; }
.free-page :is(button, a, summary, [role='button']):focus-visible { outline: 3px solid #b8a0ef; outline-offset: 4px; }
@media (max-width: 900px) { .free-hero { padding: 35px; } .hero-logo { width: 110px; height: 110px; padding: 11px; border-radius: 28px; } .hero-orbit { width: 210px; height: 210px; } .hero-badge { right: -15px; bottom: 5px; } .access-grid { grid-template-columns: minmax(0, 1fr) 245px; } .account-panel { padding: 20px; } }
@media (max-width: 700px) {
    .page-width { width: calc(100% - 32px); }
    .free-header { padding: 20px 0; }
    .free-header nav { gap: 14px; font-size: 12px; }
    .free-header .nav-register { padding: 10px 12px; }
    .free-hero { grid-template-columns: 1fr; padding: 30px 26px; margin-top: 8px; }
    .hero-visual { display: none; }
    .hero-copy h1 { font-size: 31px; }
    .hero-copy > p { font-size: 13px; }
    .hero-actions { gap: 20px; font-size: 12px; }
    .hero-tags { font-size: 10px; }
    .quick-steps { grid-template-columns: 1fr; gap: 22px; margin: 30px 0 40px; }
    .quick-steps li { padding: 0 8px; }
    .quick-steps p { margin: 4px 0 0; }
    .section-heading { flex-direction: column; align-items: start; gap: 12px; }
    .section-heading h2 { font-size: 22px; }
    .access-grid { grid-template-columns: 1fr; }
    .account-metrics { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 20px; }
    .account-metrics > div:last-child { grid-column: 1 / -1; }
    .trial-card, .tutorial-card { padding: 21px; }
    .trial-card .subtitle { line-height: 1.7; }
    .link-row { flex-wrap: wrap; }
    .link-text { flex-basis: 100%; white-space: normal; }
    .link-actions { margin-left: 0; margin-top: 8px; }
    .help-banner { flex-direction: column; align-items: start; padding: 25px; }
    .plan-grid { grid-template-columns: 1fr; }
    .access-section, .plans-section { margin-bottom: 36px; }
    :deep(.el-input__inner) { font-size: 16px; }
}
@media (prefers-reduced-motion: reduce) { .plan-card { transition: none; } .plan-card:hover { transform: none; } }

.device-hint { color: #a192b0; font-size: 12px; text-align: center; line-height: 1.8; padding: 12px 0 0; }
.plan-select { display: block; padding-top: 18px; margin-top: 18px; border-top: 1px solid #f0eaf6; font-size: 12px; color: #9775ba; }
</style>
