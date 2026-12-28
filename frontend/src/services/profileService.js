import api from './api'

export const getProfile = async () => {
    const { data } = await api.get('/auth/me')
    return data.user
}

export const updateProfile = async (name, picture) => {
    const form = new FormData()

    form.append('name', name.trim())

    if (picture) {
        form.append('image', picture)
    }

    const { data } = await api.patch('/auth/me', form)

    return data.user
}