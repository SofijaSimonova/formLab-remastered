import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from 'react'

import {
    login as loginApi,
    logout as logoutApi,
    refreshAccessToken,
} from './authApi'
import {
    getToken,
    removeToken,
    setToken,
} from './authStorage'

import { queryClient } from '../../lib/queryClient'

interface AuthContextValue {
    token: string | null
    isAuthenticated: boolean
    authReady: boolean
    login: (email: string, password: string) => Promise<void>
    logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(
    undefined
)

interface AuthProviderProps {
    children: ReactNode
}

export function AuthProvider({
                                 children,
                             }: AuthProviderProps) {
    const [token, setTokenState] = useState<string | null>(
        getToken()
    )
    const [authReady, setAuthReady] = useState(false)

    const isAuthenticated = token !== null

    // On load there's no access token in memory yet (it's never persisted),
    // so we try a silent refresh against the HTTP-only refresh-token cookie.
    // If a valid cookie exists, the session resumes transparently; if not,
    // the user is simply treated as logged out.
    useEffect(() => {
        let cancelled = false

        refreshAccessToken()
            .then((response) => {
                if (cancelled) return
                setToken(response.token)
                setTokenState(response.token)
            })
            .catch(() => {
                if (cancelled) return
                removeToken()
                setTokenState(null)
            })
            .finally(() => {
                if (cancelled) return
                setAuthReady(true)
            })

        return () => {
            cancelled = true
        }
    }, [])

    async function login(
        email: string,
        password: string
    ): Promise<void> {
        const response = await loginApi({
            email,
            password,
        })

        setToken(response.token)
        setTokenState(response.token)
    }

    function logout(): void {
        logoutApi().catch(() => {
            // best-effort server-side revoke of the refresh-token family;
            // the local session is cleared below regardless of the outcome
        })

        queryClient.clear()
        removeToken()
        setTokenState(null)
    }

    return (
        <AuthContext.Provider
            value={{
                token,
                isAuthenticated,
                authReady,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext)

    if (!context) {
        throw new Error(
            'useAuth must be used within an AuthProvider'
        )
    }

    return context
}
