import { Navigate, Outlet, useLocation } from 'react-router-dom'

import { useAuth } from './AuthContext'
import { LoadingState } from '../../components/LoadingState'

export function ProtectedRoute() {
    const { isAuthenticated, authReady } = useAuth()
    const location = useLocation()

    if (!authReady) {
        return <LoadingState />
    }

    if (!isAuthenticated) {
        return (
            <Navigate
                to="/login"
                state={{ from: location }}
                replace
            />
        )
    }

    return <Outlet />
}
