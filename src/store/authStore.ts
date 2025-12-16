import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types'
import { mockUsers } from '@/data/mockData'

interface AuthState {
  isAuthenticated: boolean
  user: User | null
  token: string | null
  login: (username: string, password: string) => Promise<boolean>
  logout: () => void
}

// 模拟用户账号密码
const MOCK_CREDENTIALS = {
  'admin': 'admin123',
  'auditor1': 'auditor123',
  'operator1': 'operator123',
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      user: null,
      token: null,
      login: async (username: string, password: string) => {
        try {
          // 模拟登录验证
          console.log('🔐 尝试登录:', username)
          
          // 检查用户名和密码
          if (MOCK_CREDENTIALS[username as keyof typeof MOCK_CREDENTIALS] === password) {
            // 从 mockUsers 中查找用户
            const user = mockUsers.find(u => u.username === username)
            
            if (!user) {
              console.error('❌ 用户不存在')
              return false
            }
            
            console.log('✅ 登录成功:', user.username, `(${user.role})`)
            
            // 生成模拟 token
            const token = `mock_token_${Date.now()}_${username}`
            
            set({ 
              isAuthenticated: true, 
              user,
              token 
            })
            return true
          } else {
            console.error('❌ 用户名或密码错误')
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
