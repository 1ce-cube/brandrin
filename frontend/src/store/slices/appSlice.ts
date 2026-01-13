import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface AppState {
  isLoading: boolean
  isMenuOpen: boolean
  isQuoteFormOpen: boolean
  currentPage: string
}

const initialState: AppState = {
  isLoading: false,
  isMenuOpen: false,
  isQuoteFormOpen: false,
  currentPage: '/',
}

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload
    },
    toggleMenu: (state) => {
      state.isMenuOpen = !state.isMenuOpen
    },
    closeMenu: (state) => {
      state.isMenuOpen = false
    },
    toggleQuoteForm: (state) => {
      state.isQuoteFormOpen = !state.isQuoteFormOpen
    },
    closeQuoteForm: (state) => {
      state.isQuoteFormOpen = false
    },
    setCurrentPage: (state, action: PayloadAction<string>) => {
      state.currentPage = action.payload
    },
  },
})

export const {
  setLoading,
  toggleMenu,
  closeMenu,
  toggleQuoteForm,
  closeQuoteForm,
  setCurrentPage,
} = appSlice.actions

export default appSlice.reducer

