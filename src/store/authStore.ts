import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types'
import { api } from '@/lib/api'

interface AuthState {
  isAuthenticated: boolean
  user: User | null
  token: string | null
  login: (username: string, password: string) => Promise<boolean>
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      user: null,
      token: null,
      login: async (username: string, password: string) => {
        try {
          const response = await api.auth.login(username, password);
          const user: User = {
            id: response.user.id,
            username: response.user.username,
            email: response.user.email || '',
            role: response.user.role,
            status: response.user.status,
            createdAt: response.user.created_at,
          }
          set({ 
            isAuthenticated: true, 
            user,
            token: response.token 
          })
          return true
        } catch (error) {
          console.error('登录失败:', error);
          return false
        }
      },
      logout: () => {
        set({ isAuthenticated: false, user: null, token: null })
      },
    }),
    {
      name: 'auth-storage',
    }
  )
)
