<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '../services/api'

const router = useRouter()

const email = ref('')
const password = ref('')

const emailInput = ref(null)
const emailError = ref('')

const error = ref('')
const loading = ref(false)

const login = async () => {
    emailError.value = ''
    error.value = ''

    if (!emailInput.value.checkValidity()) {
        emailError.value = 'Please enter a valid email address'
        return
    }

    if (!password.value) {
        error.value = 'Password is required'
        return
    }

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

        <div class="auth-left">
            <div class="brand">
                <i class="pi pi-check-circle"></i>
                <span>ManageBug</span>
            </div>
        </div>

        <div class="auth-right">

            <div class="top-link">
                Don't have an account?
                <RouterLink to="/signup">Sign Up</RouterLink>
            </div>

            <div class="auth-card">

                <h1>Welcome Back</h1>

                <p class="subtitle">
                    Login to your Bug Tracker account
                </p>

                <form @submit.prevent="login" novalidate>

                    <div class="form-group">
                        <label>Email</label>

                        <input
                            ref="emailInput"
                            v-model="email"
                            type="email"
                            placeholder="Enter your email"
                            required
                        >

                        <p v-if="emailError" class="error-message">
                            {{ emailError }}
                        </p>
                    </div>

                    <div class="form-group">
                        <label>Password</label>

                        <input
                            v-model="password"
                            type="password"
                            placeholder="Enter your password"
                            required
                        >
                    </div>

                    <p v-if="error" class="error-message">
                        {{ error }}
                    </p>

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

    </div>
</template>

<style scoped>
.auth-container {
    display: flex;
    min-height: 100vh;
    background: #fff;
}


.auth-left {
    width: 40%;
    background: linear-gradient(145deg, #073b74, #1685d5);
    color: white;
    padding: 35px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
}

.brand {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 22px;
    font-weight: 700;
}

.brand i {
    font-size: 28px;
}

.left-content {
    margin-bottom: 100px;
}

.left-content h1 {
    font-size: 36px;
    line-height: 1.4;
    margin-bottom: 18px;
}

.left-content p {
    font-size: 15px;
    line-height: 1.8;
    opacity: 0.85;
    max-width: 350px;
}


.auth-right {
    width: 60%;
    padding: 30px 50px;
    position: relative;
    display: flex;
    justify-content: center;
    align-items: center;
}

.top-link {
    position: absolute;
    top: 30px;
    right: 35px;
    font-size: 13px;
    color: #777;
}

.top-link a,
.switch-page a {
    color: #1685d5;
    text-decoration: none;
    font-weight: 600;
}

.auth-card {
    width: 100%;
    max-width: 430px;
}

.auth-card h1 {
    font-size: 26px;
    color: #252b45;
    margin-bottom: 10px;
}

.subtitle {
    font-size: 13px;
    color: #888;
    line-height: 1.6;
    margin-bottom: 28px;
}


.form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 20px;
}

.form-group label {
    font-size: 13px;
    color: #444;
    font-weight: 500;
}

.form-group input {
    padding: 13px;
    border: 1px solid #ddd;
    border-radius: 5px;
    outline: none;
    font-size: 13px;
    width: 100%;
}

.form-group input:focus {
    border-color: #1685d5;
}

button {
    width: 100%;
    padding: 14px;
    background: #1685d5;
    color: white;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 600;
}

button:hover {
    background: #0873bd;
}

button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.error-message {
    color: #dc3545;
    font-size: 13px;
    margin-bottom: 15px;
}

.switch-page {
    text-align: center;
    font-size: 13px;
    color: #777;
    margin-top: 25px;
}

</style>