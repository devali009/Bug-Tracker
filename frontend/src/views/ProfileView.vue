<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'

import AppHeader from '../components/common/AppHeader.vue'
import { useProfile } from '../composables/useProfile'
import { uploadUrl } from '../services/api'

const pictureInput = ref(null)
const picturePreview = ref(null)

const {
    profile,
    name,
    picture,
    loading,
    saving,
    error,
    saved,
    fetchProfile,
    saveProfile
} = useProfile()

const roles = {
    manager: 'Manager',
    dev: 'Developer',
    qa: 'QA'
}

const avatarUrl = computed(() => {
    if (picturePreview.value) {
        return picturePreview.value
    }

    return profile.value?.image
        ? uploadUrl(profile.value.image)
        : null
})

const profileInitial = computed(() => {
    return profile.value?.name?.charAt(0).toUpperCase() || '?'
})

watch(picture, (file) => {
    if (picturePreview.value) {
        URL.revokeObjectURL(picturePreview.value)
    }

    picturePreview.value = file
        ? URL.createObjectURL(file)
        : null
})

const selectPicture = () => {
    pictureInput.value?.click()
}

const handlePictureChange = (event) => {
    picture.value = event.target.files[0] || null
}

const handleSave = async () => {
    const success = await saveProfile()

    if (success) {
        picture.value = null

        if (pictureInput.value) {
            pictureInput.value.value = ''
        }
    }
}

onMounted(fetchProfile)

onUnmounted(() => {
    if (picturePreview.value) {
        URL.revokeObjectURL(picturePreview.value)
    }
})
</script>

<template>
    <div class="profile-page">
        <AppHeader :user="profile" />

        <main class="profile-content">
            <h1 class="profile-title">Profile Settings</h1>

            <div v-if="loading" class="profile-loading">
                <i class="pi pi-spin pi-spinner"></i>
                <span>Loading profile...</span>
            </div>

            <form
                v-else-if="profile"
                class="profile-form"
                @submit.prevent="handleSave"
            >
                <div class="profile-identity">
                    <div class="avatar-wrapper">
                        <img
                            v-if="avatarUrl"
                            :src="avatarUrl"
                            alt="Profile picture"
                            class="profile-avatar"
                        />

                        <div
                            v-else
                            class="profile-avatar avatar-placeholder"
                            aria-hidden="true"
                        >
                            {{ profileInitial }}
                        </div>

                        <button
                            type="button"
                            class="avatar-edit-button"
                            aria-label="Change profile picture"
                            title="Change profile picture"
                            :disabled="saving"
                            @click="selectPicture"
                        >
                            <i class="pi pi-camera"></i>
                        </button>

                        <input
                            ref="pictureInput"
                            type="file"
                            accept="image/png,image/gif,image/jpeg"
                            hidden
                            :disabled="saving"
                            @change="handlePictureChange"
                        />
                    </div>

                    <h2 class="profile-name">
                        {{ profile.name }}
                    </h2>

                    <p class="profile-role">
                        {{ roles[profile.user_type] || profile.user_type }}
                    </p>
                </div>

                <div class="profile-fields">
                    <div class="profile-field editable-field">
                        <label for="profileName" class="field-label">
                            Full name
                        </label>

                        <i class="pi pi-user field-icon"></i>

                        <InputText
                            id="profileName"
                            v-model="name"
                            placeholder="Full name"
                            maxlength="255"
                            required
                            :disabled="saving"
                        />
                    </div>

                    <div class="profile-field readonly-field">
                        <i class="pi pi-envelope field-icon"></i>

                        <InputText
                            :model-value="profile.email"
                            aria-label="Email address"
                            readonly
                        />
                    </div>

                    <div class="profile-field readonly-field">
                        <i class="pi pi-id-card field-icon"></i>

                        <InputText
                            :model-value="roles[profile.user_type] || profile.user_type"
                            aria-label="User role"
                            readonly
                        />
                    </div>
                </div>

                <p
                    v-if="picture"
                    class="picture-message"
                    role="status"
                >
                    <i class="pi pi-image"></i>
                    {{ picture.name }}
                </p>

                <p
                    v-if="error"
                    class="profile-error"
                    role="alert"
                >
                    <i class="pi pi-exclamation-circle"></i>
                    {{ error }}
                </p>

                <p
                    v-if="saved"
                    class="profile-success"
                    role="status"
                >
                    <i class="pi pi-check-circle"></i>
                    Profile updated successfully.
                </p>

                <div class="profile-actions">
                    <RouterLink
                        to="/dashboard"
                        class="cancel-button"
                    >
                        Cancel
                    </RouterLink>

                    <Button
                        type="submit"
                        label="Confirm"
                        class="confirm-button"
                        :loading="saving"
                        :disabled="!name.trim()"
                    />
                </div>
            </form>

            <p v-else-if="error" class="profile-error" role="alert">
                {{ error }}
            </p>
        </main>
    </div>
</template>

<style scoped>

.profile-page {
    min-height: 100vh;
    background: #ffffff;
}

.profile-content {
    width: 90%;
    max-width: 1072px;
    margin: 0 auto;
    padding: 28px 0 60px;
}

.profile-title {
    margin: 0;
    font-size: 28px;
    font-weight: 700;
    letter-spacing: -0.6px;
    line-height: 1.3;
    color: #252b2e;
}


.profile-form {
    width: 100%;
    max-width: 360px;
    margin: 0 auto;
}


.profile-identity {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: 32px;
    text-align: center;
}

.avatar-wrapper {
    position: relative;
    width: 116px;
    height: 116px;
    margin-bottom: 14px;
}

.profile-avatar {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    object-fit: cover;
    background: #f3f4f6;
}

.avatar-placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    background: #e8f3ff;
    color: #0085ff;
    font-size: 38px;
    font-weight: 600;
}


.avatar-edit-button {
    position: absolute;
    right: 0;
    bottom: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    padding: 0;
    border: 3px solid #ffffff;
    border-radius: 50%;
    background: #0085ff;
    color: #ffffff;
    cursor: pointer;
    transition: background 0.2s ease;
}

.avatar-edit-button:hover {
    background: #0072dc;
}

.avatar-edit-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.avatar-edit-button i {
    font-size: 12px;
}

.profile-name {
    margin: 0;
    color: #151b20;
    font-size: 22px;
    font-weight: 700;
    line-height: 1.4;
    overflow-wrap: anywhere;
}

.profile-role {
    margin: 2px 0 0;
    color: #52728f;
    font-size: 15px;
    font-weight: 400;
}


.profile-fields {
    display: flex;
    flex-direction: column;
    gap: 22px;
}

.profile-field {
    position: relative;
    display: flex;
    align-items: center;
    gap: 16px;
    width: 100%;
    min-height: 50px;
    padding: 0 15px;
    border: 1px solid transparent;
    border-radius: 6px;
    background: #f4f4f6;
    box-sizing: border-box;
    transition:
        border-color 0.2s ease,
        background 0.2s ease,
        box-shadow 0.2s ease;
}

.field-icon {
    flex-shrink: 0;
    color: #898da5;
    font-size: 15px;
}


.profile-field :deep(.p-inputtext) {
    width: 100%;
    min-width: 0;
    padding: 12px 0;
    border: none;
    outline: none;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
    color: #35365c;
    font-family: inherit;
    font-size: 14px;
    font-weight: 500;
}

.profile-field :deep(.p-inputtext:focus) {
    border: none;
    outline: none;
    box-shadow: none;
}

.profile-field :deep(.p-inputtext::placeholder) {
    color: #898da5;
}


.field-label {
    position: absolute;
    top: -8px;
    left: 12px;
    padding: 0 5px;
    background: #ffffff;
    color: #35365c;
    font-size: 11px;
    font-weight: 500;
}


.editable-field {
    border-color: #b8d8f8;
    background: #ffffff;
}

.editable-field:focus-within {
    border-color: #80bfff;
    box-shadow: 0 0 0 1px #80bfff;
}

.editable-field .field-icon {
    color: #35365c;
}


.readonly-field :deep(.p-inputtext) {
    color: #898da5;
    cursor: default;
}


.profile-actions {
    display: flex;
    gap: 16px;
    margin-top: 24px;
}

.cancel-button,
.confirm-button {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;
    min-height: 50px;
    padding: 10px 16px;
    border: 1px solid #0085ff;
    border-radius: 6px;
    box-sizing: border-box;
    font-family: inherit;
    font-size: 16px;
    font-weight: 600;
    text-decoration: none;
    cursor: pointer;
    transition:
        background 0.2s ease,
        border-color 0.2s ease;
}

.cancel-button {
    background: #ffffff;
    color: #0085ff;
}

.cancel-button:hover {
    background: #f0f7ff;
}

.confirm-button {
    background: #0085ff;
    color: #ffffff;
}

.confirm-button:not(:disabled):hover {
    border-color: #0072dc;
    background: #0072dc;
}

.confirm-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}


.profile-error,
.profile-success,
.picture-message {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 12px 0 0;
    font-size: 12px;
    line-height: 1.5;
    overflow-wrap: anywhere;
}

.profile-error {
    color: #dc2626;
}

.profile-success {
    color: #16a34a;
}

.picture-message {
    color: #52728f;
}

.profile-loading {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 60px 0;
    color: #898da5;
    font-size: 14px;
}

</style>