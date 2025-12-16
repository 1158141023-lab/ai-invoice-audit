import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Invoice } from '@/types'
import { mockInvoices } from '@/data/mockData'

interface InvoiceState {
  invoices: Invoice[]
  addInvoice: (invoice: Omit<Invoice, 'id'>) => void
  addInvoices: (invoices: Omit<Invoice, 'id'>[]) => void
  updateInvoice: (id: string, updates: Partial<Invoice>) => void
  deleteInvoice: (id: string) => void
  getInvoiceById: (id: string) => Invoice | undefined
  clearAllInvoices: () => void
}

export const useInvoiceStore = create<InvoiceState>()(
  persist(
    (set, get) => ({
      // 如果localStorage中没有数据，则导入测试数据
      invoices: [],
      
      // 添加单个发票
      addInvoice: (invoice) => {
        const newInvoice: Invoice = {
          ...invoice,
          id: `INV-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        }
        set((state) => ({
          invoices: [newInvoice, ...state.invoices]
        }))
      },
      
      // 批量添加发票
      addInvoices: (invoices) => {
        const newInvoices: Invoice[] = invoices.map((invoice, index) => ({
          ...invoice,
          id: `INV-${Date.now()}-${index}-${Math.random().toString(36).substr(2, 9)}`,
        }))
        set((state) => ({
          invoices: [...newInvoices, ...state.invoices]
        }))
      },
      
      // 更新发票
      updateInvoice: (id, updates) => {
        set((state) => ({
          invoices: state.invoices.map((invoice) =>
            invoice.id === id ? { ...invoice, ...updates } : invoice
          )
        }))
      },
      
      // 删除发票
      deleteInvoice: (id) => {
        set((state) => ({
          invoices: state.invoices.filter((invoice) => invoice.id !== id)
        }))
      },
      
      // 根据ID获取发票
      getInvoiceById: (id) => {
        return get().invoices.find((invoice) => invoice.id === id)
      },
      
      // 清空所有发票（用于测试或重置）
      clearAllInvoices: () => {
        set({ invoices: [] })
      }
    }),
    {
      name: 'invoice-storage',
      onRehydrateStorage: () => (state) => {
        // 如果localStorage中没有发票数据，则导入测试数据
        if (state && state.invoices.length === 0) {
          console.log('📦 导入测试发票数据（15条）...')
          state.invoices = mockInvoices
        }
      }
    }
  )
)
