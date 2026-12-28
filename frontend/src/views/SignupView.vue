<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import api from '../services/api'

const router = useRouter()

const selectedRole = ref('')
const showForm = ref(false)
const error = ref('')
const loading = ref(false)

const form = reactive({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
})

const fieldErrors = reactive({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
})

const passwordVisibility = reactive({
    password: false,
    confirmPassword: false
})

const roles = [
    {
        value: 'manager',
        title: 'Manager',
        description: 'Sign up as a manager to manage tasks and bugs.',
        icon: 'pi pi-user'
    },
    {
        value: 'dev',
        title: 'Developer',
        description: 'Sign up as a developer to work on assigned tasks.',
        icon: 'pi pi-briefcase'
    },
    {
        value: 'qa',
        title: 'QA',
        description: 'Sign up as QA to create bugs and report issues.',
        icon: 'pi pi-users'
    }
]

const fields = [
    {
        name: 'name',
        label: 'Full Name',
        type: 'text',
        icon: 'pi pi-user',
        autocomplete: 'name'
    },
    {
        name: 'email',
        label: 'E-mail',
        type: 'email',
        icon: 'pi pi-envelope',
        autocomplete: 'email'
    },
    {
        name: 'password',
        label: 'Password',
        type: 'password',
        icon: 'pi pi-lock',
        autocomplete: 'new-password'
    },
    {
        name: 'confirmPassword',
        label: 'Confirm Password',
        type: 'password',
        icon: 'pi pi-lock',
        autocomplete: 'new-password'
    }
]

const selectedRoleTitle = computed(() => {
    return roles.find(role => role.value === selectedRole.value)?.title || ''
})

const clearErrors = () => {
    error.value = ''

    Object.keys(fieldErrors).forEach(key => {
        fieldErrors[key] = ''
    })
}

const clearFieldError = (field) => {
    fieldErrors[field] = ''
    error.value = ''

    if (field === 'password') {
        fieldErrors.confirmPassword = ''
    }
}

const selectRole = (role) => {
    selectedRole.value = role
    showForm.value = true
    clearErrors()
}

const goBack = () => {
    if (loading.value) return

    showForm.value = false
    passwordVisibility.password = false
    passwordVisibility.confirmPassword = false

    clearErrors()
}

const getInputType = (field) => {
    if (field.type === 'password') {
        return passwordVisibility[field.name] ? 'text' : 'password'
    }

    return field.type
}

const togglePassword = (field) => {
    passwordVisibility[field] = !passwordVisibility[field]
}

const validateForm = () => {
    clearErrors()

    if (!form.name.trim()) {
        fieldErrors.name = 'Full name is required'
    }

    if (!form.email.trim()) {
        fieldErrors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        fieldErrors.email = 'Please enter a valid email address'
    }

    if (!form.password.trim()) {
        fieldErrors.password = 'Password is required'
    }

    if (!form.confirmPassword.trim()) {
        fieldErrors.confirmPassword = 'Please confirm your password'
    } else if (form.password !== form.confirmPassword) {
        fieldErrors.confirmPassword = 'Passwords do not match'
    }

    return Object.values(fieldErrors).every(message => !message)
}

const signup = async () => {
    if (loading.value || !selectedRole.value) return
    if (!validateForm()) return

    loading.value = true

    try {
        await api.post('/auth/register', {
            name: form.name.trim(),
            email: form.email.trim(),
            password: form.password,
            user_type: selectedRole.value
        })

        router.push('/login')
    } catch (err) {
        error.value = !err.response
            ? 'Unable to connect to the server. Please try again.'
            : err.response.data?.message || 'Registration failed'
    } finally {
        loading.value = false
    }
}
</script>

<template>
    <div class="signup-container">

        <aside class="signup-left">
            <div class="brand">
                <i class="pi pi-check-circle"></i>

                <span class="brand-name">
                    <strong>Manage</strong>Bug
                </span>
            </div>
        </aside>

        <main class="signup-right">
            <div class="signup-content">

                <template v-if="!showForm">

                    <div class="signup-heading">
                        <h1>Join Us!</h1>

                        <p class="subtitle">
                            To begin this journey, tell us what type of
                            account you'd be opening.
                        </p>
                    </div>

                    <div class="role-list">
                        <button
                            v-for="role in roles"
                            :key="role.value"
                            type="button"
                            class="role-card"
                            @click="selectRole(role.value)"
                        >
                            <span class="role-icon">
                                <i :class="role.icon"></i>
                            </span>

                            <span class="role-info">
                                <span class="role-title">
                                    {{ role.title }}
                                </span>

                                <span class="role-description">
                                    {{ role.description }}
                                </span>
                            </span>

                            <i class="pi pi-angle-right arrow-icon"></i>
                        </button>
                    </div>

                </template>

                <template v-else>

                    <button
                        type="button"
                        class="back-button"
                        :disabled="loading"
                        @click="goBack"
                    >
                        <i class="pi pi-arrow-left"></i>
                        Back to account types
                    </button>

                    <div class="signup-heading">
                        <h1>Sign Up</h1>

                        <p class="subtitle">
                            Please fill your information below to
                            register as a {{ selectedRoleTitle }}.
                        </p>
                    </div>

                    <form @submit.prevent="signup" novalidate>

                        <div
                            v-for="field in fields"
                            :key="field.name"
                            class="form-group"
                        >
                            <div
                                class="input-wrapper"
                                :class="{
                                    'has-value': form[field.name],
                                    'input-error': fieldErrors[field.name]
                                }"
                            >
                                <i
                                    :class="[field.icon, 'input-icon']"
                                    aria-hidden="true"
                                ></i>

                                <input
                                    :id="field.name"
                                    v-model="form[field.name]"
                                    :type="getInputType(field)"
                                    :autocomplete="field.autocomplete"
                                    :aria-invalid="!!fieldErrors[field.name]"
                                    :aria-describedby="
                                        fieldErrors[field.name]
                                            ? `${field.name}-error`
                                            : undefined
                                    "
                                    :disabled="loading"
                                    @input="clearFieldError(field.name)"
                                    required
                                >

                                <label
                                    :for="field.name"
                                    class="floating-label"
                                >
                                    {{ field.label }}
                                </label>

                                <button
                                    v-if="field.type === 'password'"
                                    type="button"
                                    class="password-toggle"
                                    :aria-label="
                                        passwordVisibility[field.name]
                                            ? `Hide ${field.label}`
                                            : `Show ${field.label}`
                                    "
                                    @click="togglePassword(field.name)"
                                >
                                    <i
                                        :class="
                                            passwordVisibility[field.name]
                                                ? 'pi pi-eye-slash'
                                                : 'pi pi-eye'
                                        "
                                    ></i>
                                </button>
                            </div>

                            <span
                                v-if="fieldErrors[field.name]"
                                :id="`${field.name}-error`"
                                class="field-error"
                            >
                                {{ fieldErrors[field.name] }}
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
                            class="signup-button"
                            :disabled="loading"
                        >
                            <span>
                                {{ loading ? 'Signing up...' : 'Sign Up' }}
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

                </template>

                <div class="login-link">
                    <span>Already have an account?</span>

                    <RouterLink to="/login">
                        Login to your account
                    </RouterLink>
                </div>

            </div>
        </main>

    </div>
</template>

<style scoped>

.signup-container {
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

.signup-container,
.signup-container * {
    box-sizing: border-box;
}

.signup-container button,
.signup-container input {
    font-family: inherit;
}

.signup-left {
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

.signup-right {
    flex: 1;
    min-width: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 60px;
    background: #ffffff;
}

.signup-content {
    width: 100%;
    max-width: 400px;
}

.signup-heading {
    margin-bottom: 28px;
}

.signup-heading h1 {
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

.role-list {
    display: flex;
    flex-direction: column;
    gap: 18px;
}

.role-card {
    display: flex;
    align-items: center;
    gap: 14px;
    width: 100%;
    padding: 16px 18px;
    border: 1px solid #eeeef2;
    border-radius: 7px;
    background: var(--input-background);
    cursor: pointer;
    text-align: left;
    transition:
        background 0.2s ease,
        border-color 0.2s ease,
        transform 0.2s ease;
}

.role-card:hover {
    background: #f3f9ff;
    border-color: var(--primary-color);
    transform: translateY(-2px);
}

.role-card:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 3px;
}

.role-icon {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 38px;
    height: 38px;
    flex-shrink: 0;
    border: 1px solid #c4dffc;
    border-radius: 50%;
    background: #ffffff;
    color: var(--primary-color);
    font-size: 16px;
    transition:
        background 0.2s ease,
        color 0.2s ease;
}

.role-card:hover .role-icon {
    background: var(--primary-color);
    color: #ffffff;
    border-color: var(--primary-color);
}

.role-info {
    display: flex;
    flex-direction: column;
    gap: 5px;
    flex: 1;
}

.role-title {
    color: var(--heading-color);
    font-size: 14px;
    font-weight: 600;
}

.role-description {
    color: var(--text-color);
    font-size: 12px;
    line-height: 1.6;
}

.arrow-icon {
    color: var(--primary-color);
    font-size: 16px;
}

.back-button {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 0;
    margin-bottom: 24px;
    border: none;
    background: transparent;
    color: var(--primary-color);
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    transition: color 0.2s ease;
}

.back-button i {
    font-size: 12px;
}

.back-button:hover {
    color: var(--primary-hover);
}

.back-button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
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

.signup-button {
    display: inline-flex;
    align-items: center;
    justify-content: space-between;
    gap: 28px;
    min-width: 165px;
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

.signup-button i {
    font-size: 18px;
}

.signup-button:hover:not(:disabled) {
    background: var(--primary-hover);
}

.signup-button:disabled {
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

.login-link {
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

.login-link a {
    color: var(--primary-color);
    font-weight: 600;
    text-decoration: none;
}

.login-link a:hover {
    text-decoration: underline;
}


.back-button:focus-visible,
.signup-button:focus-visible,
.password-toggle:focus-visible,
.login-link a:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 4px;
}

</style>