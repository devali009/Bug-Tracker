import { ref } from 'vue'
import {
    getProfile,
    updateProfile
} from '../services/profileService'

export const useProfile = () => {
    const profile = ref(null)
    const name = ref('')
    const picture = ref(null)

    const loading = ref(true)
    const saving = ref(false)
    const error = ref('')
    const saved = ref(false)

    const fetchProfile = async () => {
        loading.value = true
        error.value = ''

        try {
            profile.value = await getProfile()
            name.value = profile.value.name
        } catch (err) {
            error.value =
                err.response?.data?.message ||
                'Unable to load profile'
        } finally {
            loading.value = false
        }
    }

    const saveProfile = async () => {
        if (!name.value.trim() || saving.value) return false

        saving.value = true
        error.value = ''
        saved.value = false

        try {
            profile.value = await updateProfile(
                name.value,
                picture.value
            )

            name.value = profile.value.name

            localStorage.setItem(
                'user',
                JSON.stringify(profile.value)
            )

            picture.value = null
            saved.value = true

            return true
        } catch (err) {
            error.value =
                err.response?.data?.message ||
                'Unable to save profile'

            return false
        } finally {
            saving.value = false
        }
    }

    return {
        profile,
        name,
        picture,
        loading,
        saving,
        error,
        saved,
        fetchProfile,
        saveProfile
    }
}