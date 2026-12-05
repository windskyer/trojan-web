<template>
    <div class="navbar">
        <hamburger :is-active="sidebar.opened" class="hamburger-container" @toggleClick="toggleSideBar" />

        <breadcrumb class="breadcrumb-container" />

        <div class="right-menu">
            <div>
                <el-dropdown trigger="click" popper-class="workspace-menu">
                    <el-button class="settings-trigger" :aria-label="$t('navbar.setting')" :icon="ArrowDown" link />
                    <template #dropdown>
                        <el-dropdown-menu>
                            <el-dropdown-item @click.stop="openVersion">{{ $t('navbar.version') }}</el-dropdown-item>
                            <template v-if="isAdmin">
                                <el-dropdown-item disabled divided class="settings-menu-heading">{{ $t('navbar.setting') }}</el-dropdown-item>
                                        <el-dropdown-item @click="getTitle(); loginVisible = true">{{ $t('navbar.title')
                                        }}</el-dropdown-item>
                                        <el-dropdown-item @click="dialogVisible = true">{{ $t('navbar.password')
                                        }}</el-dropdown-item>
                                        <el-dropdown-item @click="getRules(); rulesVisible = true">{{
                                            $t('navbar.clashRules') }}</el-dropdown-item>
                                        <el-dropdown-item @click="importExportVisible = true">{{
                                            $t('navbar.importExport')
                                            }}</el-dropdown-item>
                                        <el-dropdown-item @click="getResetDay(); resetDayVisible = true">{{
                                            $t('navbar.resetDay') }}</el-dropdown-item>
                            </template>
                            <el-dropdown-item @click="handleSetLanguage('zh')" divided>中文</el-dropdown-item>
                            <el-dropdown-item @click="handleSetLanguage('en')">English</el-dropdown-item>
                        </el-dropdown-menu>
                    </template>
                </el-dropdown>
                <el-dialog class="workspace-dialog" append-to-body align-center :title="$t('navbar.changeTitle')" v-model="loginVisible" width="460px">
                    <p class="settings-description">{{ $t('settingsUi.titleHint') }}</p>
                    <label class="settings-label" for="workspace-title">{{ $t('navbar.title') }}</label>
                    <el-input id="workspace-title" type="text" v-model="title" :placeholder="$t('navbar.inputTitle')"
                        @keyup.enter="handleLoginInfo" />
                    <template #footer>
                        <span class="dialog-footer">
                            <el-button @click="loginVisible = false">{{ $t('cancel') }}</el-button>
                            <el-button type="primary" @click="handleLoginInfo()">{{ $t('ok') }}</el-button>
                        </span>
                    </template>
                </el-dialog>
                <el-dialog class="workspace-dialog workspace-rules-dialog" append-to-body align-center :title="$t('navbar.changeRules')"
                    v-model="rulesVisible" width="760px" >
                    <p class="settings-description">{{ $t('settingsUi.rulesHint') }}</p>
                    <el-input class="rules-editor" type="textarea" v-model="rules" :rows="14" :aria-label="$t('navbar.clashRules')" />
                    <template #footer>
                        <span class="dialog-footer">
                            <el-button @click="rulesVisible = false">{{ $t('cancel') }}</el-button>
                            <el-button @click="resetClashRules()">{{ $t('reset') }}</el-button>
                            <el-button type="primary" @click="handleClashRules()">{{ $t('ok') }}</el-button>
                        </span>
                    </template>
                </el-dialog>
                <el-dialog class="workspace-dialog" append-to-body align-center :title="$t('navbar.versionTitle')" v-model="versionVisible"
                    width="460px">
                    <p class="settings-description">{{ $t('settingsUi.versionHint') }}</p>
                    <dl class="version-details">
                        <div v-for="(value, key) in versionList" :key="key"><dt>{{ key }}</dt><dd>{{ key === 'gitVersion' ? String(value || '').slice(0, 7) || '—' : value || '—' }}</dd></div>
                    </dl>
                    <template #footer>
                        <span class="dialog-footer">
                            <el-button type="primary" @click="versionVisible = false">{{ $t('ok') }}</el-button>
                        </span>
                    </template>
                </el-dialog>
                <el-dialog class="workspace-dialog" append-to-body align-center :title="$t('navbar.resetTitle')" v-model="resetDayVisible"
                    width="460px">
                    <p class="settings-description">{{ $t('navbar.meanClose') }}</p>
                    <label class="settings-label">{{ $t('navbar.resetDay') }}</label>
                    <el-tooltip effect="dark" :content="$t('navbar.meanClose')" placement="top">
                        <el-input-number size="large" v-model="resetDay" :min=0 :max=31></el-input-number>
                    </el-tooltip>
                    <template #footer>
                        <span class="dialog-footer">
                            <el-button @click="resetDayVisible = false">{{ $t('cancel') }}</el-button>
                            <el-button type="primary" @click="handleResetDay()">{{ $t('ok') }}</el-button>
                        </span>
                    </template>
                </el-dialog>
                <el-dialog class="workspace-dialog" append-to-body align-center :title="$t('navbar.importExport')" v-model="importExportVisible"
                    width="460px">
                    <p class="settings-description">{{ $t('settingsUi.transferHint') }}</p>
                    <div class="transfer-actions">
                    <el-tooltip effect="dark" :content="$t('navbar.exportTip')" placement="top">
                        <el-button type="primary" @click="downloadCsv(); importExportVisible = false">{{
                            $t('navbar.exportCsv')
                        }}</el-button>
                    </el-tooltip>
                    <el-tooltip effect="dark" :content="$t('navbar.importTip')" placement="top">
                        <el-upload accept=".csv" :action="uploadUrl" :on-success="uploadSuccess">
                            <el-button type="primary">{{ $t('navbar.importCsv') }}</el-button>
                        </el-upload>
                    </el-tooltip>
                    </div>
                </el-dialog>
                <el-dialog class="workspace-dialog" append-to-body align-center :title="$t('navbar.passwordTitle')" v-model="dialogVisible"
                    width="460px">
                    <p class="settings-description">{{ $t('settingsUi.passwordHint') }}</p>
                    <el-form :model="form" :rules="registerRules" ref="form" label-position="top">
                        <el-form-item prop="password1" :label="$t('inputPass')">
                            <el-input name="password1" :type="pwdType" v-model="form.password1"
                                :placeholder="$t('inputPass')" show-password />
                        </el-form-item>
                        <el-form-item prop="password2" :label="$t('inputPassAgain')">
                            <el-input name="password2" :type="pwdType" v-model="form.password2"
                                :placeholder="$t('inputPassAgain')" show-password />
                        </el-form-item>
                    </el-form>
                    <template #footer>
                        <span class="dialog-footer">
                            <el-button @click="dialogVisible = false">{{ $t('cancel') }}</el-button>
                            <el-button type="primary" @click="changePass()">{{ $t('ok')
                            }}</el-button>
                        </span>
                    </template>
                </el-dialog>
            </div>
            <div @click="logout">
                <span class="iconfont icon-quit"></span>
            </div>
        </div>
    </div>
</template>

<script>
import { ElMessage } from "element-plus"
import { ArrowDown } from '@element-plus/icons-vue'
import Breadcrumb from '@/components/Breadcrumb'
import Hamburger from '@/components/Hamburger'
import CryptoJS from 'crypto-js'
import { sleep } from '@/utils/common'
import { resetPass, check } from '@/api/permission'
import { version, setLoginInfo, getClashRules, setClashRules, resetClashRules } from '@/api/common'
import { getResetDay, updateResetDay } from '@/api/data'
import { useAppStore } from '@/store/app'
import { useUserStore } from "@/store/user"
import { useSettingsStore } from "@/store/settings"

export default {
    name: 'NavBar',
    setup() {

        const appStore = useAppStore()
        const userStore = useUserStore()
        const settingsStore = useSettingsStore()

        return {
            ArrowDown,
            appStore,
            userStore,
            settingsStore
        }
    },
    data() {
        const validatePass = (rule, value, callback) => {
            if (value.length < 5) {
                callback(new Error(this.$t('passLessError')))
            } else {
                callback()
            }
        }
        return {
            versionList: {
                version: '',
                buildDate: '',
                gitVersion: '',
                goVersion: ''
            },
            pwdType: 'password',
            dialogVisible: false,
            versionVisible: false,
            resetDayVisible: false,
            importExportVisible: false,
            loginVisible: false,
            rulesVisible: false,
            title: '',
            rules: '',
            resetDay: 1,
            form: {
                password1: '',
                password2: ''
            },
            registerRules: {
                password1: [
                    { required: true, trigger: 'blur', validator: validatePass }
                ],
                password2: [
                    { required: true, trigger: 'blur', validator: validatePass }
                ]
            }
        }
    },
    components: {
        Breadcrumb,
        Hamburger
    },
    created() {
        document.title = this.docTitle
    },
    computed: {
        docTitle() {
            return this.settingsStore.docTitle
        },
        isAdmin() {
            return this.userStore.isAdmin
        },
        dialogWidth() {
            return this.settingsStore.dialogWidth
        },
        sidebar() {
            return this.appStore.sidebar
        },

        clashDialogWidth: () => {
            const clientWidth = document.body.clientWidth
            let clashWidth = '42%'
            if (clientWidth < 600) {
                clashWidth = '95%'
            } else if (clientWidth >= 600 && clientWidth < 1000) {
                clashWidth = '80%'
            }
            return clashWidth
        },
        uploadUrl: () => {
            return `${process.env.NODE_ENV === 'production' ? `${location.origin}` : 'api'}/trojan/import`
        }
    },
    methods: {
        handleSetLanguage(lang) {
            this.$i18n.locale = lang
            this.appStore.setLanguage(lang)
            ElMessage({
                message: lang === 'zh' ? '切换语言成功' : 'Switch Language Success',
                type: 'success'
            })
        },
        toggleSideBar() {
            this.appStore.toggleSideBar()
        },
        downloadCsv() {
            const prefix = process.env.NODE_ENV === 'production' ? `${location.origin}` : 'api'
            const downloadUrl = `${prefix}/trojan/export?token=${this.userStore.token}`
            window.open(downloadUrl)
        },
        uploadSuccess(res) {
            if (res.message === 'success') {
                ElMessage({
                    message: this.$t('navbar.importSuccess'),
                    type: 'success'
                })
            } else {
                ElMessage.error(res.message)
            }
        },
        async getTitle() {
            const result = await check()
            this.title = result.data.title
        },
        async getResetDay() {
            const result = await getResetDay()
            this.resetDay = result.data.resetDay
        },
        async handleResetDay() {
            const formData = new FormData()
            formData.set('day', this.resetDay)
            const result = await updateResetDay(formData)
            if (result.message === 'success') {
                if (this.resetDay === 0) {
                    ElMessage({
                        message: this.$t('navbar.closeResetSuccess'),
                        type: 'success'
                    })
                } else {
                    ElMessage({
                        message: this.$t('navbar.changeDaySuccess'),
                        type: 'success'
                    })
                }
            } else {
                ElMessage.error(result.message)
            }
            this.resetDayVisible = false
        },
        async handleLoginInfo() {
            const formData = new FormData()
            formData.set('title', this.title)
            const result = await setLoginInfo(formData)
            if (result.message === 'success') {
                ElMessage({
                    message: this.$t('navbar.changeTitleSuccess'),
                    type: 'success'
                })
                document.title = this.title
                this.settingsStore.setDocTitle(this.title)
            } else {
                ElMessage.error(result.message)
            }
            this.loginVisible = false
        },
        async getRules() {
            const result = await getClashRules()
            this.rules = result.data
        },
        async resetClashRules() {
            const result = await resetClashRules()
            if (result.message === 'success') {
                ElMessage({
                    message: this.$t('navbar.resetRulesSuccess'),
                    type: 'success'
                })
                this.rules = result.data
            } else {
                ElMessage.error(result.message)
            }
        },
        async handleClashRules() {
            const formData = new FormData()
            formData.set('rules', this.rules)
            const result = await setClashRules(formData)
            if (result.message === 'success') {
                ElMessage({
                    message: this.$t('navbar.changeRulesSuccess'),
                    type: 'success'
                })
            } else {
                ElMessage.error(result.message)
            }
            this.rulesVisible = false
        },
        async openVersion() {
            console.log('openVersion 被调用')
            try {
                await this.systemVersion()
                console.log('systemVersion 完成，版本数据：', this.versionList)
                this.versionVisible = true
                console.log('versionVisible 设为 true')
            } catch (error) {
                console.error('openVersion 出错：', error)
            }
        },
        async systemVersion() {
            const result = await version()
            this.versionList = result.data
        },
        async changePass() {
            if (!await this.$refs.form.validate().catch(() => false)) return
            const formData = new FormData()
            if (this.form.password1 !== this.form.password2) {
                ElMessage.error(this.$t('passDifferentError'))
                return
            } else {
                formData.set('password', CryptoJS.SHA224(this.form.password1).toString())
            }
            try {
                await resetPass(formData)
                ElMessage({
                    message: this.$t('navbar.resetSuccess'),
                    type: 'success'
                })
                this.dialogVisible = false
                await sleep(1000 * 2)
                this.userStore.logout()
                this.$router.replace('/login').catch()
            } catch (e) {
                console.log(e)
            }
        },
        logout() {
            this.userStore.logout()
            this.$router.replace('/login').catch(() => { })
        }
    }
}
</script>

<style lang="scss" scoped>
@font-face {
    font-family: "iconfont";
    src: url('data:application/x-font-woff;charset=utf-8;base64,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') format('woff');
}

.iconfont {
    font-family: "iconfont" !important;
    font-size: 16px;
    font-style: normal;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
}

.icon-quit:before {
    content: "\e67d";
}

.navbar {
    border-bottom: 1px solid var(--el-border-color-light);
    background: var(--el-bg-color);
    height: 50px;
    line-height: 50px;
    position: relative;
    transition: left 0.25s;

    .hamburger-container {
        line-height: 46px;
        height: 100%;
        float: left;
        cursor: pointer;
        transition: background .3s;
        -webkit-tap-highlight-color: transparent;

        &:hover {
            background: rgba(0, 0, 0, .025)
        }
    }

    .breadcrumb-container {
        float: left;
    }

    .right-menu {
        height: 100%;
        float: right;
        position: absolute;
        right: 10px;
        top: -1px;
        bottom: 0px;

        >div {
            position: relative;
            display: inline-block;
            text-align: center;
            vertical-align: middle;
            margin-left: 10px;
            padding: 0 15px;
            cursor: pointer;

            &:hover::after {
                transform-origin: 0 0;
                transform: scaleX(1);
            }

            &:first-child:before {
                border: none;
            }

            &::after {
                content: '';
                position: absolute;
                left: 0;
                bottom: 0;
                width: 100%;
                height: 2px;
                background: var(--el-color-primary);
                transform: scaleX(0);
                transform-origin: right 0;
                transition: transform 0.5s;
            }

            &::before {
                content: '';
                position: absolute;
                height: 20px;
                top: 50%;
                left: -8px;
                margin-top: -10px;
                border-left: 1px solid var(--el-border-color-light);
            }

            .iconfont {
                position: relative;
                font-size: 24px;
                color: var(--el-text-color-secondary);
            }
        }
    }
}
</style>
