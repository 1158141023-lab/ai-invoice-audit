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
      isAuthenticated: true,
      user: {
        id: 'default-user',
        username: '系统用户',
        email: 'system@example.com',
        role: 'admin',
        createdAt: new Date().toISOString()
      },
      token: 'default-token',
      login: async (username: string, password: string) => {
        // 登录机制已取消，直接返回成功
        console.log('✅ 自动登录（无需验证）')
        return true
      },
      logout: () => {
        set({ isAuthenticated: false, user: null, token: null })
        console.log('👋 已退出登录')
      },
    }),
    {
      name: 'auth-storage',
    }
  )
)
