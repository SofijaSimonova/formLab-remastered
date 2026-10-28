// The access token lives in memory only, never in localStorage/sessionStorage.
// It is short-lived (15 min) and re-established on page load via a silent
// call to /api/auth/refresh, which relies on the long-lived refresh token
// sitting in an HTTP-only cookie the browser sends automatically.
let accessToken: string | null = null

export function getToken(): string | null {
    return accessToken
}

export function setToken(token: string): void {
    accessToken = token
}

export function removeToken(): void {
    accessToken = null
}
