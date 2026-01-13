import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit'
import { authApi, UserDto, LoginRequest, RegisterRequest } from '../../services/authApi'

interface User {
  id: string
  email: string
  username: string
  firstName: string
  lastName: string
  isActive: boolean
  isAdmin: boolean
  createdAt: string
}

interface AuthState {
  isAuthenticated: boolean
  currentUser: User | null
  token: string | null
  error: string | null
  loading: boolean
}

// Load authentication state from localStorage
const loadAuthState = (): { isAuthenticated: boolean; currentUser: User | null; token: string | null } => {
  try {
    const stored = localStorage.getItem('auth')
    if (stored) {
      const auth = JSON.parse(stored)
      // Check if token is still valid (not expired)
      if (auth.token && auth.expiresAt) {
        const expiresAt = new Date(auth.expiresAt)
        if (expiresAt > new Date()) {
          return {
            isAuthenticated: true,
            currentUser: auth.user || null,
            token: auth.token,
          }
        } else {
          // Token expired, clear auth
          localStorage.removeItem('auth')
        }
      }
    }
  } catch (error) {
    console.error('Error loading auth state:', error)
  }
  return { isAuthenticated: false, currentUser: null, token: null }
}

const initialState: AuthState = {
  ...loadAuthState(),
  error: null,
  loading: false,
}

// Async thunks for API calls
export const loginAsync = createAsyncThunk(
  'auth/login',
  async (credentials: { username: string; password: string }, { rejectWithValue }) => {
    try {
      const request: LoginRequest = {
        username: credentials.username,
        password: credentials.password,
      }
      const response = await authApi.login(request)
      
      // Save to localStorage
      const authData = {
        token: response.token,
        refreshToken: response.refreshToken,
        expiresAt: response.expiresAt,
        user: response.user,
      }
      localStorage.setItem('auth', JSON.stringify(authData))
      
      return response
    } catch (error: any) {
      return rejectWithValue(error.message || 'Login failed')
    }
  }
)

export const registerAsync = createAsyncThunk(
  'auth/register',
  async (userData: RegisterRequest, { rejectWithValue }) => {
    try {
      const response = await authApi.register(userData)
      
      // Save to localStorage
      const authData = {
        token: response.token,
        refreshToken: response.refreshToken,
        expiresAt: response.expiresAt,
        user: response.user,
      }
      localStorage.setItem('auth', JSON.stringify(authData))
      
      return response
    } catch (error: any) {
      return rejectWithValue(error.message || 'Registration failed')
    }
  }
)

export const getCurrentUserAsync = createAsyncThunk(
  'auth/getCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const user = await authApi.getCurrentUser()
      return user
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to get user')
    }
  }
)

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.isAuthenticated = false
      state.currentUser = null
      state.token = null
      state.error = null

      // Clear localStorage
      try {
        localStorage.removeItem('auth')
      } catch (error) {
        console.error('Error clearing auth state:', error)
      }
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    // Login
    builder
      .addCase(loginAsync.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(loginAsync.fulfilled, (state, action) => {
        state.loading = false
        state.isAuthenticated = true
        state.currentUser = action.payload.user
        state.token = action.payload.token
        state.error = null
      })
      .addCase(loginAsync.rejected, (state, action) => {
        state.loading = false
        state.isAuthenticated = false
        state.currentUser = null
        state.token = null
        state.error = action.payload as string || 'Login failed'
      })

    // Register
    builder
      .addCase(registerAsync.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(registerAsync.fulfilled, (state, action) => {
        state.loading = false
        state.isAuthenticated = true
        state.currentUser = action.payload.user
        state.token = action.payload.token
        state.error = null
      })
      .addCase(registerAsync.rejected, (state, action) => {
        state.loading = false
        state.isAuthenticated = false
        state.currentUser = null
        state.token = null
        state.error = action.payload as string || 'Registration failed'
      })

    // Get current user
    builder
      .addCase(getCurrentUserAsync.pending, (state) => {
        state.loading = true
      })
      .addCase(getCurrentUserAsync.fulfilled, (state, action) => {
        state.loading = false
        state.currentUser = action.payload
        state.isAuthenticated = true
      })
      .addCase(getCurrentUserAsync.rejected, (state, action) => {
        state.loading = false
        state.isAuthenticated = false
        state.currentUser = null
        state.token = null
        // Clear invalid auth data
        localStorage.removeItem('auth')
      })
  },
})

export const { logout, clearError } = authSlice.actions
export default authSlice.reducer

