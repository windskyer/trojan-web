import i18n from '@/lang'
import pinia from '@/store'
import { useSettingsStore } from '@/store/settings'
import { useUserStore } from '@/store/user'
import axios from 'axios'
import { ElMessage } from 'element-plus'
import NProgress from 'nprogress'

NProgress.configure({ showSpinner: false })

const userStore = useUserStore(pinia)
const settingsStore = useSettingsStore(pinia)
const instance = axios.create({
  timeout: 10000,
  baseURL: import.meta.env.PROD ? '/' : '/api'
})

const progressWhiteList = ['/auth/loginUser']
const authEndpoints = ['/auth/login', '/auth/register']
let pendingRequests = 0
let authRedirectPending = false

function finishProgress(config) {
  if (!config?._showProgress) return
  config._showProgress = false
  pendingRequests = Math.max(0, pendingRequests - 1)
  if (pendingRequests === 0) NProgress.done()
}

instance.interceptors.request.use(config => {
  config._showProgress = !config.silent && settingsStore.nprogress &&
    !progressWhiteList.includes(config.url)
  if (config._showProgress && pendingRequests++ === 0) NProgress.start()
  if (userStore.token) config.headers.Authorization = `Bearer ${userStore.token}`
  return config
})

instance.interceptors.response.use(
  response => {
    finishProgress(response.config)
    return response.data
  },
  error => {
    finishProgress(error.config)
    if (error.config?.silent || axios.isCancel(error)) {
      return Promise.reject(error.response || error)
    }

    const { t } = i18n.global
    const status = error.response?.status
    if (status === 401) {
      const url = error.config?.url || ''
      // Ignore expired responses from an earlier session and public requests.
      const sentToken = error.config?.headers?.Authorization
      if (!authEndpoints.includes(url) && userStore.token &&
          sentToken === `Bearer ${userStore.token}` && !authRedirectPending) {
        authRedirectPending = true
        ElMessage.warning(t('request.authFail'))
        userStore.logout()
        setTimeout(() => window.location.reload(), 1000)
      }
    } else if (status === 400) {
      ElMessage.error(t('request.requestError'))
    } else if (status === 403) {
      ElMessage.warning(t('request.accessDenied'))
    } else if (status === 404) {
      ElMessage.warning(t('request.notFound'))
    } else if (status >= 500 && !settingsStore.noerror) {
      ElMessage.warning(t('request.serverError'))
    } else if (!error.response && !settingsStore.noerror) {
      ElMessage.error(t('request.connectError'))
    }
    return Promise.reject(error.response || error)
  }
)

export default instance
