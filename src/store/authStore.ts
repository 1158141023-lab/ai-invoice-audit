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
          console.log('🔐 尝试登录:', username)
          
          // 调用真实后端API登录
          const response = await api.auth.login(username, password);
          
          if (response && response.token) {
            console.log('✅ 登录成功:', response.user?.username)
            
            set({ 
              isAuthenticated: true, 
              user: response.user,
              token: response.token
            })
            return true
          } else {
             console.error('❌ 登录失败: 无效的响应')
             return false
          }
        } catch (error) {
          console.error('❌ 登录失败:', error)
          return false
        }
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
