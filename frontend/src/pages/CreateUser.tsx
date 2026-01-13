import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { registerAsync, clearError } from '../store/slices/authSlice'
import '../styles/main.css'
import './CreateUser.css'

const CreateUser: React.FC = () => {
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [success, setSuccess] = useState(false)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { error, loading, isAuthenticated } = useAppSelector((state) => state.auth)

  useEffect(() => {
    dispatch(clearError())
  }, [dispatch])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSuccess(false)
    dispatch(clearError())

    // Validation
    if (password !== confirmPassword) {
      return
    }

    if (password.length < 6) {
      return
    }

    if (!email || !username) {
      return
    }

    const result = await dispatch(registerAsync({
      email,
      username,
      password,
      firstName: firstName || undefined,
      lastName: lastName || undefined,
    }))

    // Show success message and clear form if registration successful
    if (registerAsync.fulfilled.match(result)) {
      setSuccess(true)
      setEmail('')
      setUsername('')
      setPassword('')
      setConfirmPassword('')
      setFirstName('')
      setLastName('')
    }
  }

  return (
    <div className="create-user-page">
      <section className="hero-section create-user-hero">
        <div className="text-block">
          <div className="container">
            <div className="row justify-content-center">
              <div className="col-lg-6 col-md-8">
                <div className="create-user-form-container">
                  <div className="create-user-header">
                    <h2 className="wow fadeInUp" data-wow-delay=".2s">Create New User</h2>
                    <p className="wow fadeInUp" data-wow-delay=".4s">Add a new user to the system</p>
                  </div>
                  <form onSubmit={handleSubmit} className="create-user-form wow fadeInUp" data-wow-delay=".6s">
                    {error && (
                      <div className="alert alert-danger" role="alert">
                        {error}
                      </div>
                    )}
                    {success && (
                      <div className="alert alert-success" role="alert">
                        User created successfully! You can create another user or go back to home.
                      </div>
                    )}
                    {password !== confirmPassword && confirmPassword && (
                      <div className="alert alert-danger" role="alert">
                        Passwords do not match
                      </div>
                    )}
                    <div className="form-group">
                      <label htmlFor="email">Email *</label>
                      <input
                        type="email"
                        id="email"
                        className="form-control"
                        placeholder="Enter email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        autoFocus
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="username">Username *</label>
                      <input
                        type="text"
                        id="username"
                        className="form-control"
                        placeholder="Enter username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="firstName">First Name</label>
                      <input
                        type="text"
                        id="firstName"
                        className="form-control"
                        placeholder="Enter first name (optional)"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="lastName">Last Name</label>
                      <input
                        type="text"
                        id="lastName"
                        className="form-control"
                        placeholder="Enter last name (optional)"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="password">Password *</label>
                      <input
                        type="password"
                        id="password"
                        className="form-control"
                        placeholder="Enter password (min 6 characters)"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={6}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="confirmPassword">Confirm Password *</label>
                      <input
                        type="password"
                        id="confirmPassword"
                        className="form-control"
                        placeholder="Confirm password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        minLength={6}
                      />
                    </div>
                    <button
                      type="submit"
                      className="btn btn-main bg-btn3 w-100"
                      disabled={loading || (password !== confirmPassword && confirmPassword !== '')}
                    >
                      {loading ? 'Creating User...' : 'Create User'} <span className="circle"></span>
                    </button>
                    <div className="create-user-footer mt20">
                      <button
                        type="button"
                        className="btn btn-secondary w-100"
                        onClick={() => navigate('/')}
                      >
                        Back to Home
                      </button>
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

export default CreateUser

