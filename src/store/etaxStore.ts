import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface ETaxLoginInfo {
  province: string
  taxId: string
  username: string
  loginMode: 'enterprise' | 'agent'
  loginTime: string
}

interface ETaxState {
  isLoggedIn: boolean
  loginInfo: ETaxLoginInfo | null
  
  // 登录
  login: (info: Omit<ETaxLoginInfo, 'loginTime'>) => void
  
  // 登出
  logout: () => void
  
  // 查询登录状态
  checkLoginStatus: () => Promise<boolean>
  
  // 更新登录状态
  updateLoginStatus: (isLoggedIn: boolean) => void
}

export const useETaxStore = create<ETaxState>()(
  persist(
    (set, get) => ({
      isLoggedIn: false,
      loginInfo: null,

      login: (info) => {
        const loginInfo: ETaxLoginInfo = {
          ...info,
          loginTime: new Date().toISOString(),
        }
        set({ 
          isLoggedIn: true, 
          loginInfo,
        })
        console.log('电子税务局登录成功:', loginInfo)
      },

      logout: () => {
        set({ 
          isLoggedIn: false, 
          loginInfo: null,
        })
        console.log('电子税务局已登出')
      },

      checkLoginStatus: async () => {
        try {
          // TODO: 调用后端API检查登录状态
          // const response = await fetch('/api/etax/check-status')
          // const result = await response.json()
          
          // 模拟API调用
          await new Promise(resolve => setTimeout(resolve, 500))
          
          const currentState = get()
          
          // 如果本地状态显示已登录，检查是否超时（假设2小时超时）
          if (currentState.isLoggedIn && currentState.loginInfo) {
            const loginTime = new Date(currentState.loginInfo.loginTime).getTime()
            const now = new Date().getTime()
            const twoHours = 2 * 60 * 60 * 1000
            
            if (now - loginTime > twoHours) {
              // 超时，自动登出
              set({ isLoggedIn: false, loginInfo: null })
              console.log('电子税务局登录已超时')
              return false
            }
          }
          
          return currentState.isLoggedIn
        } catch (error) {
          console.error('检查登录状态失败:', error)
          return false
        }
      },

      updateLoginStatus: (isLoggedIn) => {
        if (!isLoggedIn) {
          set({ isLoggedIn: false, loginInfo: null })
        } else {
          set({ isLoggedIn })
        }
      },
    }),
    {
      name: 'etax-storage',
    }
  )
)
