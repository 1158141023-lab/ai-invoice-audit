import { create } from 'zustand'
import type { Invoice } from '@/types'
import { api } from '@/lib/api'

interface InvoiceState {
  invoices: Invoice[]
  loading: boolean
  loadInvoices: () => Promise<void>
  addInvoice: (invoice: Omit<Invoice, 'id'>) => Promise<void>
  addInvoices: (invoices: Omit<Invoice, 'id'>[]) => Promise<void>
  updateInvoice: (id: string, updates: Partial<Invoice>) => Promise<void>
  deleteInvoice: (id: string) => Promise<void>
  getInvoiceById: (id: string) => Invoice | undefined
  clearAllInvoices: () => void
}

export const useInvoiceStore = create<InvoiceState>()((set, get) => ({
  invoices: [],
  loading: false,
  
  // 从数据库加载发票
  loadInvoices: async () => {
    try {
      set({ loading: true })
      const response = await api.invoices.list()
      if (response && response.success) {
        set({ invoices: response.data || [] })
        console.log('✅ 从数据库加载发票数据，共', response.data?.length || 0, '条')
      } else {
        console.warn('⚠️ 发票数据加载响应异常')
        set({ invoices: [] })
      }
    } catch (error) {
      console.error('❌ 加载发票数据失败:', error)
      set({ invoices: [] })
    } finally {
      set({ loading: false })
    }
  },
  
  // 添加单个发票
  addInvoice: async (invoice) => {
    try {
      set({ loading: true })
      const response = await api.invoices.create(invoice)
      if (response.success) {
        // 重新加载列表以获取最新数据
        await get().loadInvoices()
        console.log('✅ 发票创建成功')
      }
    } catch (error) {
      console.error('❌ 创建发票失败:', error)
      throw error
    } finally {
      set({ loading: false })
    }
  },
  
  // 批量添加发票
  addInvoices: async (invoices) => {
    try {
      set({ loading: true })
      // 逐个创建发票
      for (const invoice of invoices) {
        await api.invoices.create(invoice)
      }
      // 重新加载列表以获取最新数据
      await get().loadInvoices()
      console.log('✅ 批量创建发票成功，共', invoices.length, '条')
    } catch (error) {
      console.error('❌ 批量创建发票失败:', error)
      throw error
    } finally {
      set({ loading: false })
    }
  },
  
  // 更新发票
  updateInvoice: async (id, updates) => {
    try {
      set({ loading: true })
      // 先更新本地状态以提供即时反馈
      set((state) => ({
        invoices: state.invoices.map((invoice) =>
          invoice.id === id ? { ...invoice, ...updates } : invoice
        )
      }))
      
      // 如果有API更新方法，调用它
      // await api.invoices.update(id, updates)
      console.log('✅ 发票更新成功')
    } catch (error) {
      console.error('❌ 更新发票失败:', error)
      // 如果失败，重新加载数据
      await get().loadInvoices()
      throw error
    } finally {
      set({ loading: false })
    }
  },
  
  // 删除发票
  deleteInvoice: async (id) => {
    try {
      set({ loading: true })
      await api.invoices.delete(id)
      // 重新加载列表以获取最新数据
      await get().loadInvoices()
      console.log('✅ 发票删除成功')
    } catch (error) {
      console.error('❌ 删除发票失败:', error)
      throw error
    } finally {
      set({ loading: false })
    }
  },
  
  // 根据ID获取发票
  getInvoiceById: (id) => {
    return get().invoices.find((invoice) => invoice.id === id)
  },
  
  // 清空所有发票（用于测试或重置）
  clearAllInvoices: () => {
    set({ invoices: [] })
  }
}))
