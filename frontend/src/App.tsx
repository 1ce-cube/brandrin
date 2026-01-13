import React, { Suspense, lazy, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import Header from './components/common/Header'
import Footer from './components/common/Footer'
import LoadingSpinner from './components/common/LoadingSpinner'
import ProtectedRoute from './components/auth/ProtectedRoute'
import AdminProtectedRoute from './components/auth/AdminProtectedRoute'
import { useMouseCursor } from './hooks/useMouseCursor'
import { useBackgroundImage } from './hooks/useBackgroundImage'
import './App.css'

// Lazy load pages for code splitting
const Home = lazy(() => import('./pages/Home'))
const ServicePage = lazy(() => import('./pages/ServicePage'))
const GetQuote = lazy(() => import('./pages/GetQuote'))
const Login = lazy(() => import('./pages/Login'))
const CreateUser = lazy(() => import('./pages/CreateUser'))
const ServiceManagement = lazy(() => import('./pages/ServiceManagement'))
const ServiceHierarchy = lazy(() => import('./pages/ServiceHierarchy'))
const UserManagement = lazy(() => import('./pages/UserManagement'))

function App() {
  useMouseCursor()
  useBackgroundImage()

  useEffect(() => {
    // Add custom mouse cursor elements
    if (!document.querySelector('.cursor')) {
      const cursor = document.createElement('div')
      cursor.className = 'mouse-cursor cursor'
      document.body.appendChild(cursor)

      const cursorFollow = document.createElement('div')
      cursorFollow.className = 'mouse-cursor cursor-follow'
      document.body.appendChild(cursorFollow)
    }
  }, [])

  return (
    <div className="App">
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          {/* Public routes - standalone pages without Header/Footer */}
          <Route path="/login" element={<Login />} />
          
          {/* Public routes with Header/Footer */}
          <Route
            path="/"
            element={
              <>
                <Header />
                <Home />
                <Footer />
              </>
            }
          />
          <Route
            path="/service/:serviceSlug"
            element={
              <>
                <Header />
                <ServicePage />
                <Footer />
              </>
            }
          />
          <Route
            path="/get-quote"
            element={
              <>
                <Header />
                <GetQuote />
                <Footer />
              </>
            }
          />
          
          {/* Protected routes - exclusive features */}
          <Route
            path="/admin/users"
            element={
              <AdminProtectedRoute>
                <>
                  <Header />
                  <UserManagement />
                  <Footer />
                </>
              </AdminProtectedRoute>
            }
          />
          <Route
            path="/create-user"
            element={
              <AdminProtectedRoute>
                <CreateUser />
              </AdminProtectedRoute>
            }
          />
          <Route
            path="/admin/services"
            element={
              <ProtectedRoute>
                <>
                  <Header />
                  <ServiceManagement />
                  <Footer />
                </>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/services/hierarchy"
            element={
              <ProtectedRoute>
                <>
                  <Header />
                  <ServiceHierarchy />
                  <Footer />
                </>
              </ProtectedRoute>
            }
          />
        </Routes>
      </Suspense>
    </div>
  )
}

export default App

