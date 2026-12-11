import { createRouter, createWebHistory } from 'vue-router'

import LoginView from '../views/LoginView.vue'
import SignupView from '../views/SignupView.vue'
import ProfileView from '../views/ProfileView.vue'
import DashboardView from '../views/DashboardView.vue'
import ProjectDetailsView from '../views/ProjectDetailsView.vue'
import TicketDetailsView from '../views/TicketDetailsView.vue'

const routes = [
    {
        path: '/',
        redirect: '/dashboard'
    },
    {
        path: '/login',
        component: LoginView
    },
    {
        path: '/signup',
        component: SignupView
    },
    {
        path: '/profile',
        component: ProfileView,
        meta: { requiresAuth: true }
    },
    {
        path: '/dashboard',
        component: DashboardView,
        meta: { requiresAuth: true }
    },
    {
        path: '/projects/:projectId',
        component: ProjectDetailsView,
        meta: { requiresAuth: true }
    },
    {
        path: '/projects/:projectId/tickets/:ticketId',
        component: TicketDetailsView,
        meta: { requiresAuth: true }
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

router.beforeEach((to, from, next) => {
    const token = localStorage.getItem('token')

    if (to.meta.requiresAuth && !token) {
        next('/login')
    } else if ((to.path === '/login' || to.path === '/signup') && token) {
        next('/dashboard')
    } else {
        next()
    }
})

export default router