import React, { useState, useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { loginAsync, clearError } from '../../store/slices/authSlice'
import './LoginModal.css'

interface LoginModalProps {
  isOpen: boolean
  onClose: () => void
}

const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const dispatch = useAppDispatch()
  const { isAuthenticated, error, loading } = useAppSelector((state) => state.auth)

  useEffect(() => {
    if (isOpen) {
      dispatch(clearError())
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen, dispatch])

  useEffect(() => {
    if (isAuthenticated && isOpen) {
      onClose()
      setUsername('')
      setPassword('')
    }
  }, [isAuthenticated, isOpen, onClose])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await dispatch(loginAsync({ username, password }))
  }

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  if (!isOpen) return null

  return (
    <div className="login-modal-overlay" onClick={handleOverlayClick}>
      <div className="login-modal-container">
        <button className="login-modal-close" onClick={onClose} aria-label="Close">
          <i className="fas fa-times"></i>
        </button>
        <div className="login-modal-content">
          <div className="login-header">
            <h2>
              <span className="welcome-text">Welcome</span>
              <span className="back-text">Back</span>
            </h2>
            <p>
              Please<br />
              login<br />
              to<br />
              your<br />
              account
            </p>
          </div>
          <form onSubmit={handleSubmit} className="login-form">
            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}
            <div className="form-group">
              <label htmlFor="modal-username">Username</label>
              <input
                type="text"
                id="modal-username"
                className="form-control"
                placeholder="Enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div className="form-group">
              <label htmlFor="modal-password">Password</label>
              <input
                type="password"
                id="modal-password"
                className="form-control"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button 
              type="submit" 
              className="btn btn-main bg-btn3 w-100"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
            <div className="login-footer mt20">
              <p>
                Use your registered<br />
                username and password<br />
                to login
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default LoginModal

