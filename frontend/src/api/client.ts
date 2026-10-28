import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'

import { getToken, removeToken, setToken } from '../features/auth/authStorage'

type RetryableRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean }

const AUTH_ENDPOINTS = ['/api/auth/login', '/api/auth/register', '/api/auth/refresh']

function isAuthEndpoint(url: string | undefined): boolean {
    if (!url) return false
    return AUTH_ENDPOINTS.some((path) => url.includes(path))
}

function redirectToLogin(): void {
    removeToken()

    const isLoginPage = window.location.pathname === '/login'

    if (!isLoginPage) {
        const currentPath =
            window.location.pathname + window.location.search + window.location.hash

        window.location.href = `/login?redirect=${encodeURIComponent(currentPath)}`
    }
}

// Deduplicates concurrent 401s: the first one to hit this triggers the actual
// /api/auth/refresh call, every other 401 arriving while it's in flight just
// awaits the same promise instead of firing its own refresh request.
let refreshPromise: Promise<string> | null = null

function getRefreshedToken(): Promise<string> {
    if (!refreshPromise) {
        refreshPromise = apiClient
            .post<{ token: string }>('/api/auth/refresh')
            .then((response) => {
                const token = response.data.token
                setToken(token)
                return token
            })
            .finally(() => {
                refreshPromise = null
            })
    }

    return refreshPromise
}

function attachAuthHeader(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
    const token = getToken()

    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }

    return config
}

async function handleUnauthorizedResponse(
    error: AxiosError,
    client: ReturnType<typeof axios.create>,
): Promise<unknown> {
    const originalRequest = error.config as RetryableRequestConfig | undefined

    if (
        error.response?.status !== 401 ||
        !originalRequest ||
        originalRequest._retry ||
        isAuthEndpoint(originalRequest.url)
    ) {
        return Promise.reject(error)
    }

    originalRequest._retry = true

    try {
        const newToken = await getRefreshedToken()

        originalRequest.headers = originalRequest.headers ?? {}
        originalRequest.headers.Authorization = `Bearer ${newToken}`

        return client(originalRequest)
    } catch (refreshError) {
        redirectToLogin()
        return Promise.reject(refreshError)
    }
}

export const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
    },
})

apiClient.interceptors.request.use(attachAuthHeader)

apiClient.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => handleUnauthorizedResponse(error, apiClient),
)

export const aiClient = axios.create({
    baseURL: import.meta.env.VITE_AI_API_BASE_URL,
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
    },
})

aiClient.interceptors.request.use(attachAuthHeader)

aiClient.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => handleUnauthorizedResponse(error, aiClient),
)
