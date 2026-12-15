import Layout from '@/views/layout'
import { createRouter, createWebHashHistory } from 'vue-router'

export const constantRoutes = [
    {
        path: '/login',
        component: () => import('@/views/login/login'),
        hidden: true
    },
    {
        path: '/register',
        component: () => import('@/views/login/register'),
        hidden: true
    },
    {
        path: '/reset-password',
        component: () => import('@/views/login/reset-password'),
        hidden: true
    },
    {
        path: '/',
        alias: '/free',
        component: () => import('@/views/user/free'),
        hidden: true
    },
    {
        path: '/pay',
        redirect: '/',
        hidden: true
    },
    {
        path: '/pay/:emailB64',
        component: () => import('@/views/user/pay'),
        hidden: true
    },
    {
        path: '/404',
        component: () => import('@/views/errorPage/404'),
        hidden: true
    },
    {
        path: '/dashboard',
        component: Layout,
        children: [
            {
                path: '',
                name: 'Dashboard',
                component: () => import('@/views/dashboard/index'),
                meta: { title: 'dashboard', icon: 'dashboard', isAdmin: true }
            }
        ]
    },
    {
        path: '/trojan',
        component: Layout,
        children: [
            {
                path: '',
                name: 'trojan',
                component: () => import('@/views/trojan/index'),
                meta: { title: 'trojan', icon: 'documentation', isAdmin: true }
            }
        ]
    },
    {
        path: '/user',
        component: Layout,
        children: [
            {
                path: '',
                name: 'user',
                component: () => import('@/views/user/index'),
                meta: { title: 'user', icon: 'users', isAdmin: true }
            },
            {
                path: 'info',
                name: 'userInfo',
                component: () => import('@/views/user/info'),
                hidden: false,
                meta: { title: 'user', icon: 'user', isAdmin: false }
            }
        ]
    },
    {
        path: '/plans',
        hidden: true,
        component: Layout,
        children: [
            {
                path: '',
                name: 'plans',
                component: () => import('@/views/user/plans'),
                meta: { title: 'plans', icon: 'credit-card' }
            }
        ]
    },
    {
        path: '/analytics',
        component: Layout,
        children: [
            {
                path: '',
                name: 'analytics',
                component: () => import('@/views/analytics/index'),
                meta: { title: 'analytics', icon: 'chart', isAdmin: true }
            }
        ]
    },
    { path: '/:pathMatch(.*)*', redirect: '/404', hidden: true }
]

const router = createRouter({
    history: createWebHashHistory(),
    scrollBehavior: () => ({ top: 0 }),
    routes: constantRoutes
})

export default router
