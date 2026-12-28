<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '../services/api'

const router = useRouter()

const email = ref('')
const password = ref('')

const emailInput = ref(null)
const showPassword = ref(false)

const emailError = ref('')
const passwordError = ref('')
const error = ref('')
const loading = ref(false)

const clearErrors = () => {
    emailError.value = ''
    passwordError.value = ''
    error.value = ''
}

const validateForm = () => {
    clearErrors()

    if (!email.value.trim()) {
        emailError.value = 'Email is required'
    } else if (!emailInput.value?.checkValidity()) {
        emailError.value = 'Please enter a valid email address'
    }

    if (!password.value) {
        passwordError.value = 'Password is required'
    }

    return !emailError.value && !passwordError.value
}

const login = async () => {
    if (loading.value) return
    if (!validateForm()) return

    loading.value = true

    try {
        const response = await api.post('/auth/login', {
            email: email.value.trim(),
            password: password.value
        })

        const data = response.data.data

        localStorage.setItem('token', data.token)
        localStorage.setItem('user', JSON.stringify(data.user))

        router.push('/dashboard')
    } catch (err) {
        error.value = !err.response
            ? 'Unable to connect to the server. Please try again.'
            : err.response.data?.message || 'Login failed'
    } finally {
        loading.value = false
    }
}
</script>

<template>
    <div class="auth-container">

        <aside class="auth-left">
            <div class="brand">
                <i class="pi pi-check-circle"></i>

                <span class="brand-name">
                    <strong>Manage</strong>Bug
                </span>
            </div>
        </aside>

        <main class="auth-right">

            <div class="auth-card">

                <div class="auth-heading">
                    <h1>Login</h1>

                    <p class="subtitle">
                        Please enter your login details
                    </p>
                </div>

                <form @submit.prevent="login" novalidate>

                    <div class="form-group">

                        <div
                            class="input-wrapper"
                            :class="{
                                'has-value': email,
                                'input-error': emailError
                            }"
                        >
                            <i
                                class="pi pi-envelope input-icon"
                                aria-hidden="true"
                            ></i>

                            <input
                                id="email"
                                ref="emailInput"
                                v-model.trim="email"
                                type="email"
                                autocomplete="email"
                                :disabled="loading"
                                :aria-invalid="!!emailError"
                                :aria-describedby="
                                    emailError ? 'email-error' : undefined
                                "
                                @input="emailError = ''; error = ''"
                                required
                            >

                            <label for="email" class="floating-label">
                                E-mail
                            </label>
                        </div>

                        <span
                            v-if="emailError"
                            id="email-error"
                            class="field-error"
                        >
                            {{ emailError }}
                        </span>

                    </div>

                    <div class="form-group">

                        <div
                            class="input-wrapper"
                            :class="{
                                'has-value': password,
                                'input-error': passwordError
                            }"
                        >
                            <i
                                class="pi pi-lock input-icon"
                                aria-hidden="true"
                            ></i>

                            <input
                                id="password"
                                v-model="password"
                                :type="showPassword ? 'text' : 'password'"
                                autocomplete="current-password"
                                :disabled="loading"
                                :aria-invalid="!!passwordError"
                                :aria-describedby="
                                    passwordError
                                        ? 'password-error'
                                        : undefined
                                "
                                @input="passwordError = ''; error = ''"
                                required
                            >

                            <label for="password" class="floating-label">
                                Password
                            </label>

                            <button
                                type="button"
                                class="password-toggle"
                                :aria-label="
                                    showPassword
                                        ? 'Hide password'
                                        : 'Show password'
                                "
                                @click="showPassword = !showPassword"
                            >
                                <i
                                    :class="
                                        showPassword
                                            ? 'pi pi-eye-slash'
                                            : 'pi pi-eye'
                                    "
                                ></i>
                            </button>
                        </div>

                        <span
                            v-if="passwordError"
                            id="password-error"
                            class="field-error"
                        >
                            {{ passwordError }}
                        </span>

                    </div>

                    <p
                        v-if="error"
                        class="error-message"
                        role="alert"
                    >
                        <i class="pi pi-exclamation-circle"></i>
                        {{ error }}
                    </p>

                    <button
                        type="submit"
                        class="login-button"
                        :disabled="loading"
                    >
                        <span>
                            {{ loading ? 'Logging in...' : 'Login' }}
                        </span>

                        <i
                            :class="
                                loading
                                    ? 'pi pi-spin pi-spinner'
                                    : 'pi pi-angle-right'
                            "
                        ></i>
                    </button>

                </form>

                <div class="signup-link">
                    <span>Don't have an account?</span>

                    <RouterLink to="/signup">
                        Create account
                    </RouterLink>
                </div>

            </div>

        </main>

    </div>
</template>

<style scoped>
.auth-container {
    --primary-color: #0785ed;
    --primary-hover: #0675d3;
    --heading-color: #30325c;
    --text-color: #85899b;
    --input-background: #f5f5f7;
    --focus-border: #83bdf4;
    --error-color: #dc3545;

    display: flex;
    min-height: 100vh;
    min-height: 100dvh;
    background: #ffffff;
    color-scheme: light;
    font-family: 'Poppins', sans-serif;
}

.auth-container,
.auth-container * {
    box-sizing: border-box;
}

.auth-container button,
.auth-container input {
    font-family: inherit;
}

.auth-left {
    flex: 0 0 41%;
    display: flex;
    align-items: flex-end;
    padding: 32px;

    background-image:
        linear-gradient(
            rgba(0, 0, 0, 0.30),
            rgba(0, 0, 0, 0.30)
        ),
        url('../assets/images/login.png');

    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
}

.brand {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #ffffff;
}

.brand i {
    font-size: 30px;
}

.brand-name {
    font-size: 22px;
    font-weight: 300;
    letter-spacing: -0.3px;
}

.brand-name strong {
    font-weight: 700;
}

.auth-right {
    flex: 1;
    min-width: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 60px;
    background: #ffffff;
}

.auth-card {
    width: 100%;
    max-width: 400px;
    margin-bottom: 50px;
}

.auth-heading {
    margin-bottom: 32px;
}

.auth-heading h1 {
    margin: 0 0 22px;
    color: var(--heading-color);
    font-size: 27px;
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: -0.4px;
}

.subtitle {
    margin: 0;
    color: var(--text-color);
    font-size: 13px;
    font-weight: 400;
    line-height: 1.8;
}

.form-group {
    margin-bottom: 24px;
}

.input-wrapper {
    position: relative;
    display: flex;
    align-items: center;
    min-height: 54px;
    border: 1.5px solid transparent;
    border-radius: 6px;
    background: var(--input-background);
    transition:
        border-color 0.2s ease,
        background 0.2s ease,
        box-shadow 0.2s ease;
}

.input-wrapper input {
    width: 100%;
    height: 51px;
    padding: 0 42px 0 44px;
    border: none;
    border-radius: inherit;
    outline: none;
    background: transparent;
    color: var(--heading-color);
    font-size: 13px;
    font-weight: 500;
}

.input-icon {
    position: absolute;
    left: 16px;
    color: var(--text-color);
    font-size: 15px;
    pointer-events: none;
}

.floating-label {
    position: absolute;
    top: 50%;
    left: 44px;
    transform: translateY(-50%);
    color: var(--text-color);
    font-size: 13px;
    font-weight: 400;
    pointer-events: none;
    transition: all 0.18s ease;
}

.input-wrapper:focus-within,
.input-wrapper.has-value {
    background: #ffffff;
    border-color: #d8dce5;
}

.input-wrapper:focus-within {
    border-color: var(--focus-border);
    box-shadow: 0 0 0 1px var(--focus-border);
}

.input-wrapper:focus-within .floating-label,
.input-wrapper.has-value .floating-label {
    top: 0;
    left: 12px;
    padding: 0 5px;
    background: #ffffff;
    color: var(--heading-color);
    font-size: 11px;
    font-weight: 500;
}

.input-wrapper:focus-within .input-icon,
.input-wrapper.has-value .input-icon {
    color: var(--heading-color);
}

.input-wrapper input:disabled {
    cursor: not-allowed;
    opacity: 0.7;
}

.input-wrapper input:-webkit-autofill {
    -webkit-box-shadow: 0 0 0 1000px #ffffff inset;
    -webkit-text-fill-color: var(--heading-color);
}

.input-wrapper:has(input:-webkit-autofill) {
    background: #ffffff;
    border-color: #d8dce5;
}

.input-wrapper input:-webkit-autofill + .floating-label {
    top: 0;
    left: 12px;
    padding: 0 5px;
    background: #ffffff;
    color: var(--heading-color);
    font-size: 11px;
}

.password-toggle {
    position: absolute;
    top: 50%;
    right: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    padding: 0;
    transform: translateY(-50%);
    border: none;
    background: transparent;
    color: var(--text-color);
    cursor: pointer;
    transition: color 0.2s ease;
}

.password-toggle i {
    font-size: 15px;
}

.password-toggle:hover {
    color: var(--heading-color);
}

.login-button {
    display: inline-flex;
    align-items: center;
    justify-content: space-between;
    gap: 28px;
    min-width: 150px;
    min-height: 52px;
    padding: 14px 18px;
    border: none;
    border-radius: 6px;
    background: var(--primary-color);
    color: #ffffff;
    cursor: pointer;
    font-size: 15px;
    font-weight: 600;
    transition: background 0.2s ease;
}

.login-button i {
    font-size: 18px;
}

.login-button:hover:not(:disabled) {
    background: var(--primary-hover);
}

.login-button:disabled {
    opacity: 0.65;
    cursor: not-allowed;
}

.field-error {
    display: block;
    margin-top: 6px;
    color: var(--error-color);
    font-size: 11px;
    line-height: 1.5;
}

.input-wrapper.input-error,
.input-wrapper.input-error:focus-within {
    border-color: var(--error-color);
    box-shadow: none;
}

.input-wrapper.input-error .floating-label,
.input-wrapper.input-error .input-icon {
    color: var(--error-color);
}

.error-message {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin: 0 0 20px;
    padding: 11px;
    border: 1px solid #f5c2c7;
    border-radius: 6px;
    background: #fff5f5;
    color: var(--error-color);
    font-size: 12px;
    line-height: 1.5;
}

.error-message i {
    margin-top: 2px;
}


.signup-link {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 26px;
    padding-top: 24px;
    border-top: 1px solid #e9e9ed;
    color: var(--text-color);
    font-size: 12px;
}

.signup-link a {
    color: var(--primary-color);
    font-weight: 600;
    text-decoration: none;
}

.signup-link a:hover {
    text-decoration: underline;
}


.login-button:focus-visible,
.password-toggle:focus-visible,
.signup-link a:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 4px;
}

</style>