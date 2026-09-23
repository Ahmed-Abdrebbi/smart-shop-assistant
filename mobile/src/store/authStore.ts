import { create } from 'zustand'
import { secureStorage } from '../services/secureStorage'
import api from '../services/api'

type User = { id: string; email: string; role: string }

type AuthState = {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, fullName?: string) => Promise<void>
  logout: () => Promise<void>
  hydrate: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,

  hydrate: async () => {
    const token = await secureStorage.getItem('accessToken')
    if (!token) return set({ isLoading: false })
    try {
      const { data } = await api.get('/api/auth/me')
      set({ user: data, isLoading: false })
    } catch {
      set({ user: null, isLoading: false })
    }
  },

  login: async (email, password) => {
    const { data } = await api.post('/api/auth/login', { email, password })
    await secureStorage.setItem('accessToken', data.accessToken)
    await secureStorage.setItem('refreshToken', data.refreshToken)
    set({ user: data.user })
  },

  register: async (email, password, fullName) => {
    const { data } = await api.post('/api/auth/register', { email, password, fullName })
    await secureStorage.setItem('accessToken', data.accessToken)
    await secureStorage.setItem('refreshToken', data.refreshToken)
    set({ user: data.user })
  },

  logout: async () => {
    const refreshToken = await secureStorage.getItem('refreshToken')
    try { await api.post('/api/auth/logout', { refreshToken }) } catch {}
    await secureStorage.deleteItem('accessToken')
    await secureStorage.deleteItem('refreshToken')
    set({ user: null })
  },
}))
