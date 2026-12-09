<template>
    <div :class="classObj" class="app-wrapper">
        <div
            v-if="device === 'mobile' && sidebar.opened"
            class="drawer-bg"
            @click="handleClickOutside"
        />
        <sidebar class="sidebar-container" />
        <div class="main-container">
            <div :class="{ 'fixed-header': true }">
                <navbar />
            </div>
            <app-main />
        </div>
    </div>
</template>

<script>
import { useAppStore } from '@/store/app'
import { useSettingsStore } from '@/store/settings'
import { AppMain, Navbar, Sidebar } from './components'
import ResizeMixin from './mixin/ResizeHandler'

export default {
    name: 'IndexLayout',
    components: {
        Navbar,
        Sidebar,
        AppMain,
    },
    setup() {
        const settingsStore = useSettingsStore()
        const appStore = useAppStore()
        return {
            settingsStore,
            appStore,
        }
    },
    mixins: [ResizeMixin],
    computed: {
        sidebar() {
            return this.appStore.sidebar
        },
        device() {
            return this.appStore.device
        },
        classObj() {
            return {
                'dashboard-theme': true,
                hideSidebar: !this.sidebar.opened,
                openSidebar: this.sidebar.opened,
                withoutAnimation: this.sidebar.withoutAnimation,
                mobile: this.device === 'mobile',
            }
        },
    },
    mounted() {
        this.setDialogWidth()
        window.addEventListener('resize', this.setDialogWidth)
    },
    beforeUnmount() {
        window.removeEventListener('resize', this.setDialogWidth)
    },
    methods: {
        handleClickOutside() {
            this.appStore.closeSideBar(false)
        },
        setDialogWidth() {
            const clientWidth = document.body.clientWidth
            let dialogWidth
            if (clientWidth < 600) {
                dialogWidth = '80%'
            } else if (clientWidth >= 600 && clientWidth < 1000) {
                dialogWidth = '50%'
            } else {
                dialogWidth = '25%'
            }
            this.settingsStore.setDialogWidth(dialogWidth)
        },
    },
}
</script>

<style lang="scss" scoped>
@use '@/styles/variables.scss' as *;

.app-wrapper {
    position: relative;
    height: 100%;
    width: 100%;

    &.mobile.openSidebar {
        position: fixed;
        top: 0;
    }
}

.drawer-bg {
    background: #000;
    opacity: 0.3;
    width: 100%;
    top: 0;
    height: 100%;
    position: absolute;
    z-index: 999;
}

.fixed-header {
    position: fixed;
    top: 0;
    right: 0;
    z-index: 9;
    width: calc(100% - #{$sideBarWidth});
    transition: width 0.28s;
}

.hideSidebar .fixed-header {
    width: calc(100% - 54px);
}

.mobile .fixed-header {
    width: 100%;
}

.dashboard-theme {
    background: var(--el-bg-color-page);
    .main-container { background: var(--el-bg-color-page); }
}
</style>
