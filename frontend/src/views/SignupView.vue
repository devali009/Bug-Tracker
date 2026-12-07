<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '../services/api'

const router = useRouter()

const name = ref('')
const email = ref('')
const password = ref('')
const user_type = ref('')

const error = ref('')
const success = ref('')
const loading = ref(false)

const signup = async () => {
    error.value = ''
    success.value = ''

    loading.value = true

    try {
        await api.post('/auth/register', {
            name: name.value,
            email: email.value,
            password: password.value,
            user_type: user_type.value
        })

        success.value = 'Account created successfully!'

        setTimeout(() => {
            router.push('/login')
        }, 1000)

    } catch (err) {
        error.value = err.response?.data?.message || 'Registration failed'
    } finally {
        loading.value = false
    }
}
</script>

<template>
    <div class="auth-container">
        <div class="auth-card">
            <h1>Create Account</h1>
            <p class="subtitle">Join Bug Tracker</p>

            <form @submit.prevent="signup">

                <div class="form-group">
                    <label>Name</label>
                    <input v-model="name" type="text" placeholder="Enter your name" required>
                </div>

                <div class="form-group">
                    <label>Email</label>
                    <input v-model="email" type="email" placeholder="Enter your email" required>
                </div>

                <div class="form-group">
                    <label>Password</label>
                    <input v-model="password" type="password" placeholder="At least 8 characters" minlength="8" required>
                </div>

                <div class="form-group">
                    <label>Role</label>
                    <select v-model="user_type" required>
                        <option value="" disabled>Select your role</option>
                        <option value="manager">Manager</option>
                        <option value="dev">Developer</option>
                        <option value="qa">QA</option>
                    </select>
                </div>

                <p v-if="error" class="error-message">{{ error }}</p>
                <p v-if="success" class="success-message">{{ success }}</p>

                <button type="submit" :disabled="loading">
                    {{ loading ? 'Creating account...' : 'Sign Up' }}
                </button>

            </form>

            <p class="switch-page">
                Already have an account?
                <RouterLink to="/login">Login</RouterLink>
            </p>
        </div>
    </div>
</template>