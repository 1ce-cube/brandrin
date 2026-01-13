import React, { useState, useEffect } from 'react'
import { authApi, UserDto, RegisterRequest } from '../services/authApi'
import './UserManagement.css'

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<UserDto[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [editingUserId, setEditingUserId] = useState<string | null>(null)
  const [editedUser, setEditedUser] = useState<Partial<UserDto>>({})
  const [showCreateForm, setShowCreateForm] = useState(false)

  // Create user form state
  const [createForm, setCreateForm] = useState<RegisterRequest & { confirmPassword: string }>({
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
  })

  // Fetch all users
  const fetchUsers = async () => {
    setLoading(true)
    setError(null)
    try {
      const allUsers = await authApi.getAllUsers()
      setUsers(allUsers)
    } catch (err: any) {
      setError(err.message || 'Failed to fetch users')
      console.error('Error fetching users:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  // Start editing a user
  const handleEdit = (user: UserDto) => {
    setEditingUserId(user.id)
    setEditedUser({
      email: user.email,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      isActive: user.isActive,
      isAdmin: user.isAdmin,
    })
    setError(null)
    setSuccess(null)
  }

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingUserId(null)
    setEditedUser({})
    setError(null)
  }

  // Save edited user
  const handleSaveEdit = async (userId: string) => {
    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const updatedUser = await authApi.updateUser(userId, editedUser)
      setUsers(users.map((u) => (u.id === userId ? updatedUser : u)))
      setEditingUserId(null)
      setEditedUser({})
      setSuccess('User updated successfully!')
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      setError(err.message || 'Failed to update user')
    } finally {
      setLoading(false)
    }
  }

  // Handle create user form submission
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    // Validation
    if (createForm.password !== createForm.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (createForm.password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    if (!createForm.email || !createForm.username) {
      setError('Email and username are required')
      return
    }

    setLoading(true)
    try {
      // Use createUserAsAdmin which doesn't change the current user's session
      await authApi.createUserAsAdmin({
        email: createForm.email,
        username: createForm.username,
        password: createForm.password,
        firstName: createForm.firstName || undefined,
        lastName: createForm.lastName || undefined,
      })

      setSuccess('User created successfully!')
      setCreateForm({
        email: '',
        username: '',
        password: '',
        confirmPassword: '',
        firstName: '',
        lastName: '',
      })
      setShowCreateForm(false)
      // Refresh users list
      await fetchUsers()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      setError(err.message || 'Failed to create user')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    } catch {
      return dateString
    }
  }

  return (
    <div className="user-management-page">
      <section className="hero-section user-management-hero">
        <div className="text-block">
          <div className="container">
            <div className="row justify-content-center">
              <div className="col-lg-12">
                <div className="user-management-container">
                  <div className="user-management-header">
                    <h2 className="wow fadeInUp" data-wow-delay=".2s">
                      User Management
                    </h2>
                    <p className="wow fadeInUp" data-wow-delay=".4s">
                      Manage all users in the system
                    </p>
                    <button
                      className="btn btn-main bg-btn3 create-user-btn wow fadeInUp"
                      data-wow-delay=".6s"
                      onClick={() => {
                        setShowCreateForm(!showCreateForm)
                        setError(null)
                        setSuccess(null)
                      }}
                    >
                      {showCreateForm ? 'Cancel' : 'Create User'} <span className="circle"></span>
                    </button>
                  </div>

                  {error && (
                    <div className="alert alert-danger" role="alert">
                      {error}
                    </div>
                  )}

                  {success && (
                    <div className="alert alert-success" role="alert">
                      {success}
                    </div>
                  )}

                  {/* Create User Form */}
                  {showCreateForm && (
                    <div className="create-user-form-section wow fadeInUp" data-wow-delay=".8s">
                      <h3>Create New User</h3>
                      <form onSubmit={handleCreateUser} className="create-user-form">
                        <div className="form-row">
                          <div className="form-group">
                            <label htmlFor="create-email">Email *</label>
                            <input
                              type="email"
                              id="create-email"
                              className="form-control"
                              placeholder="Enter email"
                              value={createForm.email}
                              onChange={(e) =>
                                setCreateForm({ ...createForm, email: e.target.value })
                              }
                              required
                            />
                          </div>
                          <div className="form-group">
                            <label htmlFor="create-username">Username *</label>
                            <input
                              type="text"
                              id="create-username"
                              className="form-control"
                              placeholder="Enter username"
                              value={createForm.username}
                              onChange={(e) =>
                                setCreateForm({ ...createForm, username: e.target.value })
                              }
                              required
                            />
                          </div>
                        </div>
                        <div className="form-row">
                          <div className="form-group">
                            <label htmlFor="create-firstName">First Name</label>
                            <input
                              type="text"
                              id="create-firstName"
                              className="form-control"
                              placeholder="Enter first name (optional)"
                              value={createForm.firstName}
                              onChange={(e) =>
                                setCreateForm({ ...createForm, firstName: e.target.value })
                              }
                            />
                          </div>
                          <div className="form-group">
                            <label htmlFor="create-lastName">Last Name</label>
                            <input
                              type="text"
                              id="create-lastName"
                              className="form-control"
                              placeholder="Enter last name (optional)"
                              value={createForm.lastName}
                              onChange={(e) =>
                                setCreateForm({ ...createForm, lastName: e.target.value })
                              }
                            />
                          </div>
                        </div>
                        <div className="form-row">
                          <div className="form-group">
                            <label htmlFor="create-password">Password *</label>
                            <input
                              type="password"
                              id="create-password"
                              className="form-control"
                              placeholder="Enter password (min 6 characters)"
                              value={createForm.password}
                              onChange={(e) =>
                                setCreateForm({ ...createForm, password: e.target.value })
                              }
                              required
                              minLength={6}
                            />
                          </div>
                          <div className="form-group">
                            <label htmlFor="create-confirmPassword">Confirm Password *</label>
                            <input
                              type="password"
                              id="create-confirmPassword"
                              className="form-control"
                              placeholder="Confirm password"
                              value={createForm.confirmPassword}
                              onChange={(e) =>
                                setCreateForm({ ...createForm, confirmPassword: e.target.value })
                              }
                              required
                              minLength={6}
                            />
                          </div>
                        </div>
                        <button
                          type="submit"
                          className="btn btn-main bg-btn3 w-100"
                          disabled={loading || createForm.password !== createForm.confirmPassword}
                        >
                          {loading ? 'Creating User...' : 'Create User'} <span className="circle"></span>
                        </button>
                      </form>
                    </div>
                  )}

                  {/* Users List */}
                  <div className="users-list-section wow fadeInUp" data-wow-delay="1s">
                    <h3>All Users ({users.length})</h3>
                    {loading && !users.length ? (
                      <div className="loading-message">Loading users...</div>
                    ) : users.length === 0 ? (
                      <div className="no-users-message">No users found.</div>
                    ) : (
                      <div className="users-table-container">
                        <table className="users-table">
                          <thead>
                            <tr>
                              <th>Email</th>
                              <th>Username</th>
                              <th>First Name</th>
                              <th>Last Name</th>
                              <th>Status</th>
                              <th>Is Admin</th>
                              <th>Created</th>
                              <th>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {users.map((user) => (
                              <tr key={user.id}>
                                {editingUserId === user.id ? (
                                  <>
                                    <td>
                                      <input
                                        type="email"
                                        className="form-control form-control-sm"
                                        value={editedUser.email || ''}
                                        onChange={(e) =>
                                          setEditedUser({ ...editedUser, email: e.target.value })
                                        }
                                      />
                                    </td>
                                    <td>
                                      <input
                                        type="text"
                                        className="form-control form-control-sm"
                                        value={editedUser.username || ''}
                                        onChange={(e) =>
                                          setEditedUser({ ...editedUser, username: e.target.value })
                                        }
                                      />
                                    </td>
                                    <td>
                                      <input
                                        type="text"
                                        className="form-control form-control-sm"
                                        value={editedUser.firstName || ''}
                                        onChange={(e) =>
                                          setEditedUser({ ...editedUser, firstName: e.target.value })
                                        }
                                      />
                                    </td>
                                    <td>
                                      <input
                                        type="text"
                                        className="form-control form-control-sm"
                                        value={editedUser.lastName || ''}
                                        onChange={(e) =>
                                          setEditedUser({ ...editedUser, lastName: e.target.value })
                                        }
                                      />
                                    </td>
                                    <td>
                                      <select
                                        className="form-control form-control-sm"
                                        value={editedUser.isActive ? 'true' : 'false'}
                                        onChange={(e) =>
                                          setEditedUser({
                                            ...editedUser,
                                            isActive: e.target.value === 'true',
                                          })
                                        }
                                      >
                                        <option value="true">Active</option>
                                        <option value="false">Inactive</option>
                                      </select>
                                    </td>
                                    <td>
                                      <select
                                        className="form-control form-control-sm"
                                        value={editedUser.isAdmin ? 'true' : 'false'}
                                        onChange={(e) =>
                                          setEditedUser({
                                            ...editedUser,
                                            isAdmin: e.target.value === 'true',
                                          })
                                        }
                                      >
                                        <option value="true">Yes</option>
                                        <option value="false">No</option>
                                      </select>
                                    </td>
                                    <td>{formatDate(user.createdAt)}</td>
                                    <td>
                                      <div className="action-buttons">
                                        <button
                                          className="btn btn-sm btn-success"
                                          onClick={() => handleSaveEdit(user.id)}
                                          disabled={loading}
                                        >
                                          Save
                                        </button>
                                        <button
                                          className="btn btn-sm btn-secondary"
                                          onClick={handleCancelEdit}
                                          disabled={loading}
                                        >
                                          Cancel
                                        </button>
                                      </div>
                                    </td>
                                  </>
                                ) : (
                                  <>
                                    <td>{user.email}</td>
                                    <td>{user.username}</td>
                                    <td>{user.firstName || '-'}</td>
                                    <td>{user.lastName || '-'}</td>
                                    <td>
                                      <span
                                        className={`status-badge ${user.isActive ? 'active' : 'inactive'}`}
                                      >
                                        {user.isActive ? 'Active' : 'Inactive'}
                                      </span>
                                    </td>
                                    <td>
                                      <span
                                        className={`status-badge ${user.isAdmin ? 'active' : 'inactive'}`}
                                      >
                                        {user.isAdmin ? 'Yes' : 'No'}
                                      </span>
                                    </td>
                                    <td>{formatDate(user.createdAt)}</td>
                                    <td>
                                      <button
                                        className="btn btn-sm btn-primary"
                                        onClick={() => handleEdit(user)}
                                      >
                                        Edit
                                      </button>
                                    </td>
                                  </>
                                )}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default UserManagement

