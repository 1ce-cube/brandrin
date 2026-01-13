import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { loginAsync, clearError } from '../store/slices/authSlice'
import '../styles/main.css'
import './Login.css'

const Login: React.FC = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, error, loading } = useAppSelector((state) => state.auth)

  useEffect(() => {
    // Clear error on mount
    dispatch(clearError())
  }, [dispatch])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await dispatch(loginAsync({ username, password }))
  }

  // Redirect after successful login
  useEffect(() => {
    if (isAuthenticated) {
      const from = (location.state as any)?.from?.pathname || '/'
      navigate(from, { replace: true })
    }
  }, [isAuthenticated, navigate, location])

  return (
    <div className="login-page">
      <section className="hero-section login-hero">
        <div className="text-block">
          <div className="container">
            <div className="row">
              <div className="col-lg-5 col-md-7 offset-lg-7">
                <div className="login-form-container">
                  <div className="login-header">
                    <h2 className="wow fadeInUp" data-wow-delay=".2s">
                      <span className="welcome-text">Welcome</span>
                      <span className="back-text">Back</span>
                    </h2>
                    <p className="wow fadeInUp" data-wow-delay=".4s">
                      Please<br />
                      login<br />
                      to<br />
                      your<br />
                      account
                    </p>
                  </div>
                  <form onSubmit={handleSubmit} className="login-form wow fadeInUp" data-wow-delay=".6s">
                    {error && (
                      <div className="alert alert-danger" role="alert">
                        {error}
                      </div>
                    )}
                    <div className="form-group">
                      <label htmlFor="username">Username</label>
                      <input
                        type="text"
                        id="username"
                        className="form-control"
                        placeholder="Enter username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                        autoFocus
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="password">Password</label>
                      <input
                        type="password"
                        id="password"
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
          </div>
        </div>
      </section>
    </div>
  )
}

export default Login

