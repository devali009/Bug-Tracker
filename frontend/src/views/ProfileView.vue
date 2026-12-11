<script setup>
import { onMounted, ref } from 'vue'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import AppHeader from '../components/common/AppHeader.vue'
import api, { uploadUrl } from '../services/api'

const profile = ref(null)
const name = ref('')
const pictureInput = ref(null)
const picture = ref(null)
const loading = ref(true)
const saving = ref(false)
const error = ref('')
const saved = ref(false)

onMounted(async () => {
    try {
        const { data } = await api.get('/auth/me')
        profile.value = data.user
        name.value = data.user.name
    } catch (err) {
        error.value = err.response?.data?.message || 'Unable to load profile'
    } finally {
        loading.value = false
    }
})

const saveProfile = async () => {
    saving.value = true
    error.value = ''
    saved.value = false

    const form = new FormData()
    form.append('name', name.value.trim())

    if (picture.value) form.append('image', picture.value)

    try {
        const { data } = await api.patch('/auth/me', form)
        profile.value = data.user
        name.value = data.user.name
        localStorage.setItem('user', JSON.stringify(data.user))
        picture.value = null
        pictureInput.value.value = ''
        saved.value = true
    } catch (err) {
        error.value = err.response?.data?.message || 'Unable to save profile'
    } finally {
        saving.value = false
    }
}

const roles = { manager: 'Manager', dev: 'Developer', qa: 'QA' }

const formatDate = (date) => new Date(date).toLocaleString()
</script>

<template>
    <div class="profile-page">
        <AppHeader :user="profile" />

        <main class="profile-content">
            <h1>Profile Settings</h1>

            <p v-if="error" class="error-message" role="alert">{{ error }}</p>
            <p v-if="loading">Loading profile...</p>

            <form v-if="profile" class="profile-form" @submit.prevent="saveProfile">
                <div class="profile-identity">
                    <img v-if="profile.image" :src="uploadUrl(profile.image)" alt="Profile picture" class="profile-avatar" />
                    <div v-else class="profile-avatar" aria-hidden="true">
                        {{ profile.name.charAt(0).toUpperCase() }}
                    </div>

                    <h2>{{ profile.name }}</h2>
                    <p>{{ roles[profile.user_type] }}</p>

                    <Button
                        type="button"
                        label="Change picture"
                        icon="pi pi-camera"
                        text
                        :disabled="saving"
                        @click="pictureInput.click()"
                    />
                    <input
                        ref="pictureInput"
                        type="file"
                        accept="image/png,image/gif,image/jpeg"
                        hidden
                        :disabled="saving"
                        @change="picture = $event.target.files[0] || null"
                    />
                    <p v-if="picture" role="status">{{ picture.name }}</p>
                </div>

                <label for="profileName" class="profile-label">Name</label>
                <div class="profile-field">
                    <i class="pi pi-user" aria-hidden="true"></i>
                    <InputText id="profileName" v-model="name" maxlength="255" required :disabled="saving" />
                </div>

                <dl class="profile-details">
                    <dt>Email</dt>
                    <dd class="profile-field">
                        <i class="pi pi-envelope" aria-hidden="true"></i>
                        <span>{{ profile.email }}</span>
                    </dd>

                    <dt>User ID</dt>
                    <dd class="profile-field">
                        <i class="pi pi-id-card" aria-hidden="true"></i>
                        <span>{{ profile.id }}</span>
                    </dd>

                    <dt>Created</dt>
                    <dd class="profile-field">
                        <i class="pi pi-calendar" aria-hidden="true"></i>
                        <span>{{ formatDate(profile.createdAt) }}</span>
                    </dd>

                    <dt>Last updated</dt>
                    <dd class="profile-field">
                        <i class="pi pi-clock" aria-hidden="true"></i>
                        <span>{{ formatDate(profile.updatedAt) }}</span>
                    </dd>
                </dl>

                <p v-if="saved" class="success-message" role="status">Profile saved.</p>

                <div class="profile-actions">
                    <RouterLink to="/dashboard" class="p-button p-button-outlined cancel-button">Cancel</RouterLink>
                    <Button type="submit" class="confirm-button" label="Confirm" :loading="saving" :disabled="!name.trim()" />
                </div>
            </form>
        </main>
    </div>
</template>

<style scoped>
.profile-page {
    min-height: 100vh;
    background: #fff;
}

.profile-content {
    width: 90%;
    max-width: 1072px;
    margin: auto;
    padding: 36px 0 48px;
}

.profile-content h1 {
    font-size: clamp(24px, 4vw, 32px);
    color: #242b33;
}

.profile-form {
    max-width: 420px;
    margin: 0 auto;
}

.profile-identity {
    margin: 8px 0 20px;
    text-align: center;
}

.profile-avatar {
    display: grid;
    place-items: center;
    width: 124px;
    height: 124px;
    margin: 0 auto 16px;
    border-radius: 50%;
    object-fit: cover;
    background: #eef4fc;
    color: #365d87;
    font-size: 42px;
}

.profile-identity p {
    margin-top: 4px;
    color: #45698b;
    overflow-wrap: anywhere;
}

.profile-label,
.profile-details dt {
    display: block;
    margin: 12px 0 5px;
    color: #454c68;
    font-size: 13px;
    font-weight: 600;
}

.profile-field {
    display: flex;
    align-items: center;
    gap: 14px;
    min-height: 46px;
    padding: 0 14px;
    border: 1px solid transparent;
    border-radius: 6px;
    background: #f3f3f6;
    color: #454c68;
    overflow-wrap: anywhere;
}

.profile-field i {
    color: #656d88;
}

.profile-field:focus-within {
    border-color: #0785ed;
    background: #fff;
}

.profile-field .p-inputtext {
    width: 100%;
    padding: 10px 0;
    border: 0;
    background: transparent;
    box-shadow: none;
    color: inherit;
}

.profile-actions {
    display: flex;
    gap: 14px;
    margin-top: 24px;
}

.profile-actions > * {
    flex: 1;
    min-height: 46px;
    justify-content: center;
}

.cancel-button {
    border-color: #0785ed;
    color: #0674d2;
    text-decoration: none;
}

.confirm-button {
    border-color: #0785ed;
    background: #0785ed;
    color: #fff;
}

.confirm-button:hover {
    border-color: #0675d2;
    background: #0675d2;
}

.success-message {
    margin-top: 16px;
}
</style>
