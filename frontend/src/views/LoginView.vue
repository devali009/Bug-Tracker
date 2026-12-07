<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '../services/api'

const router = useRouter()

const email = ref('')
const password = ref('')

const error = ref('')
const loading = ref(false)

const login = async () => {
    error.value = ''
    loading.value = true

    try {
        const response = await api.post('/auth/login', {
            email: email.value,
            password: password.value
        })

        const data = response.data.data

        localStorage.setItem('token', data.token)
        localStorage.setItem('user', JSON.stringify(data.user))

        router.push('/dashboard')

    } catch (err) {
        error.value = err.response?.data?.message || 'Login failed'
    } finally {
        loading.value = false
    }
}
</script>

<template>
    <div class="auth-container">
        <div class="auth-card">
            <h1>Welcome Back</h1>
            <p class="subtitle">Login to your Bug Tracker account</p>

            <form @submit.prevent="login">

                <div class="form-group">
                    <label>Email</label>
                    <input v-model="email" type="email" placeholder="Enter your email" required>
                </div>

                <div class="form-group">
                    <label>Password</label>
                    <input v-model="password" type="password" placeholder="Enter your password" required>
                </div>

                <p v-if="error" class="error-message">{{ error }}</p>

                <button type="submit" :disabled="loading">
                    {{ loading ? 'Logging in...' : 'Login' }}
                </button>

            </form>

            <p class="switch-page">
                Don't have an account?
                <RouterLink to="/signup">Sign Up</RouterLink>
            </p>
        </div>
    </div>
</template>