import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

interface RequireAuthProps {
  children: ReactNode
  admin?: boolean
}

export function RequireAuth({ children, admin = false }: RequireAuthProps) {
  const { isAuthenticated, isAdmin } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (admin && !isAdmin) {
    return <Navigate to="/events" replace />
  }

  return <>{children}</>
}
