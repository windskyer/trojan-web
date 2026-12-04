import { loginUser as apiLoginUser } from '@/api/permission'; // 引入 API
import { defineStore } from 'pinia';
import { ref } from 'vue';

// 辅助函数：将数据持久化到 localStorage
const persistToLocalStorage = (key, value) => {
    if (value === undefined || value === null || value === '') {
        localStorage.removeItem(key)
    } else {
        localStorage.setItem(key, value)
    }
}

export const useUserStore = defineStore('user', () => {
    const token = ref(localStorage.getItem('token') || '')
    const authenticated = ref(false)
    let loginPromise = null
    const isAdmin = ref(false) // 初始状态为非管理员

    /**
     * 设置用户 token 并持久化
     * @param {string} newToken - 新的 token 值
     */
    function setToken(newToken) {
        if (token.value !== newToken) {
            authenticated.value = false
            isAdmin.value = false
            loginPromise = null
        }
        token.value = newToken
        persistToLocalStorage('token', newToken)
    }

    /**
     * 设置管理员状态
     * @param {boolean} bool - 是否为管理员
     */
    function setIsAdmin(bool) {
        isAdmin.value = !!bool
    }

    /**
     * 执行用户登录操作
     */
    function login() {
        if (loginPromise) return loginPromise
        const currentToken = token.value
        const pending = (async () => {
            const res = await apiLoginUser()
            if (token.value !== currentToken) throw new Error('Session changed')
            if (res.code !== 200 || !res.data?.username) {
                logout()
                throw new Error('Invalid session')
            }
            setIsAdmin(res.data.username === 'admin')
            authenticated.value = true
            return res
        })()
        loginPromise = pending
        pending.finally(() => {
            if (loginPromise === pending) loginPromise = null
        }).catch(() => {})
        return pending
    }

    /**
     * 执行用户登出操作
     */
    function logout() {
        setToken('') // 清除 token
        authenticated.value = false
        setIsAdmin(false) // 清除管理员状态
    }


    return {
        token,
        authenticated,
        isAdmin,
        setToken,
        setIsAdmin,
        login,
        logout
    }
})
