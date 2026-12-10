<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '../services/api'

const router = useRouter()

const selectedRole = ref('')
const showForm = ref(false)

const name = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')

const error = ref('')
const loading = ref(false)

const roles = [
    {
        value: 'manager',
        title: 'Manager',
        description: 'Sign up as a manager to manage the tasks and bugs.',
        icon: 'pi pi-user'
    },
    {
        value: 'dev',
        title: 'Developer',
        description: 'Sign up as a Developer to work on assigned tasks.',
        icon: 'pi pi-briefcase'
    },
    {
        value: 'qa',
        title: 'QA',
        description: 'Sign up as QA to create bugs and report issues.',
        icon: 'pi pi-users'
    }
]

const selectRole = (role) => {
    selectedRole.value = role
    showForm.value = true
    error.value = ''
}

const goBack = () => {
    showForm.value = false
    error.value = ''
}

const signup = async () => {
    error.value = ''

    if (password.value !== confirmPassword.value) {
        error.value = 'Passwords do not match'
        return
    }

    loading.value = true

    try {
        await api.post('/auth/register', {
            name: name.value,
            email: email.value,
            password: password.value,
            user_type: selectedRole.value
        })

        router.push('/login')

    } catch (err) {
        error.value = err.response?.data?.message || 'Registration failed'
    } finally {
        loading.value = false
    }
}
</script>

<template>
    <div class="signup-container">

        <div class="signup-left">
            <div class="brand">
                <i class="pi pi-check-circle"></i>
                <span>ManageBug</span>
            </div>
        </div>

        <div class="signup-right">

            <div class="top-link">
                Already have an account?
                <RouterLink to="/login">Sign In</RouterLink>
            </div>

            <div class="signup-content">

                <template v-if="!showForm">

                    <h2>Join Us!</h2>
                    <p class="subtitle">
                        To begin this journey, tell us what type of
                        account you'd be opening.
                    </p>

                    <div class="role-list">

                        <button
                            v-for="role in roles"
                            :key="role.value"
                            type="button"
                            class="role-card"
                            @click="selectRole(role.value)"
                        >
                            <div class="role-icon">
                                <i :class="role.icon"></i>
                            </div>

                            <div class="role-info">
                                <h3>{{ role.title }}</h3>
                                <p>{{ role.description }}</p>
                            </div>

                            <i class="pi pi-arrow-right arrow-icon"></i>
                        </button>

                    </div>
                </template>

                <template v-else>

                    <button class="back-button" @click="goBack">
                        <i class="pi pi-arrow-left"></i>
                        Back to account types
                    </button>

                    <h2>Create Account</h2>

                    <p class="subtitle">
                        Register as a {{ selectedRole.toUpperCase() }}.
                    </p>

                    <form @submit.prevent="signup">

                        <div class="form-group">
                            <label>Full Name</label>
                            <input
                                v-model="name"
                                type="text"
                                placeholder="Enter your full name"
                                required
                            >
                        </div>

                        <div class="form-group">
                            <label>Email</label>
                            <input
                                v-model="email"
                                type="email"
                                placeholder="Enter your email"
                                required
                            >
                        </div>

                        <div class="form-group">
                            <label>Password</label>
                            <input
                                v-model="password"
                                type="password"
                                placeholder="Create a password"
                                required
                            >
                        </div>

                        <div class="form-group">
                            <label>Confirm Password</label>
                            <input
                                v-model="confirmPassword"
                                type="password"
                                placeholder="Confirm your password"
                                required
                            >
                        </div>

                        <p v-if="error" class="error-message">
                            {{ error }}
                        </p>

                        <button
                            type="submit"
                            class="signup-button"
                            :disabled="loading"
                        >
                            {{ loading ? 'Creating Account...' : 'Create Account' }}
                        </button>

                    </form>

                </template>

            </div>
        </div>

    </div>
</template>

<style scoped>
.signup-container {
    display: flex;
    min-height: 100vh;
    background: #fff;
}


.signup-left {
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


.signup-right {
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

.top-link a {
    color: #1685d5;
    text-decoration: none;
    font-weight: 600;
}

.signup-content {
    width: 100%;
    max-width: 430px;
}

.signup-content h2 {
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


.role-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.role-card {
    display: flex;
    align-items: center;
    gap: 18px;
    width: 100%;
    padding: 18px;
    border: 1px solid #eee;
    border-radius: 7px;
    background: white;
    cursor: pointer;
    text-align: left;
    transition: 0.2s;
}

.role-card:hover {
    border-color: #1685d5;
    background: #f8fbff;
    transform: translateY(-2px);
}

.role-icon {
    width: 42px;
    height: 42px;
    min-width: 42px;
    border-radius: 50%;
    border: 1px solid #1685d5;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #1685d5;
    font-size: 18px;
}

.role-info {
    flex: 1;
}

.role-info h3 {
    font-size: 14px;
    color: #252b45;
    margin-bottom: 5px;
}

.role-info p {
    font-size: 11px;
    color: #999;
    line-height: 1.5;
}

.arrow-icon {
    color: #1685d5;
    font-size: 14px;
}


.back-button {
    border: none;
    background: none;
    color: #1685d5;
    cursor: pointer;
    font-size: 13px;
    margin-bottom: 25px;
}

.back-button i {
    margin-right: 6px;
}

.form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 18px;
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

.signup-button {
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

.signup-button:hover {
    background: #0873bd;
}

.signup-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.error-message {
    color: #dc3545;
    font-size: 13px;
    margin-bottom: 15px;
}

</style>