import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAppSelector } from '../../store/hooks'

interface AdminProtectedRouteProps {
  children: React.ReactNode
  showMessage?: boolean
}

const AdminProtectedRoute: React.FC<AdminProtectedRouteProps> = ({ children, showMessage = false }) => {
  const { isAuthenticated, currentUser } = useAppSelector((state) => state.auth)
  const location = useLocation()

  // Check if user is authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // Check if user is admin using IsAdmin property
  if (!currentUser?.isAdmin) {
    // Redirect non-admin users to home page
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}

export default AdminProtectedRoute

