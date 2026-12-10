import axios from 'axios'

const api = axios.create({
    baseURL: 'http://localhost:3000/api',
    withCredentials: true
})

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token')

    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }

    return config
})

let refreshPromise = null

api.interceptors.response.use(
    (response) => response,

    async (error) => {
        const originalRequest = error.config

        if (
            error.response?.status === 401 &&
            !originalRequest._retry &&
            !originalRequest.url.includes('/auth/login') &&
            !originalRequest.url.includes('/auth/refresh') &&
            !originalRequest.url.includes('/auth/logout')
        ) {
            originalRequest._retry = true

            try {
                if (!refreshPromise) {
                    refreshPromise = axios.post(
                        'http://localhost:3000/api/auth/refresh',
                        {},
                        { withCredentials: true }
                    ).finally(() => {
                        refreshPromise = null
                    })
                }

                const response = await refreshPromise

                const newToken = response.data.data.token

                localStorage.setItem('token', newToken)

                originalRequest.headers.Authorization =
                    `Bearer ${newToken}`

                return api(originalRequest)

            } catch (refreshError) {
                localStorage.removeItem('token')

                return Promise.reject(refreshError)
            }
        }

        return Promise.reject(error)
    }
)

export default api