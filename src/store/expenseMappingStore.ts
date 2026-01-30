import { create } from 'zustand';
import { api } from '@/lib/api';

export interface ExpenseMapping {
  id: string;
  invoiceContent: string;
  taxCode: string;
  expenseCategory: string;
  financeType: string;
  accountSubject: string;
  industry: string;
  remark: string;
  isActive: boolean;
  createdBy: string;
  createdAt: string;
}

interface ExpenseMappingStore {
  mappings: ExpenseMapping[];
  loading: boolean;
  addMapping: (mapping: Omit<ExpenseMapping, 'id' | 'createdAt'>) => Promise<void>;
  updateMapping: (id: string, mapping: Partial<ExpenseMapping>) => Promise<void>;
  deleteMapping: (id: string) => Promise<void>;
  getMappingById: (id: string) => ExpenseMapping | undefined;
  loadMappings: () => Promise<void>;
  findByContent: (invoiceContent: string) => Promise<ExpenseMapping | null>;
}

export const useExpenseMappingStore = create<ExpenseMappingStore>((set, get) => ({
  mappings: [],
  loading: false,

  // 从数据库加载所有归类明细
  loadMappings: async () => {
    try {
      set({ loading: true });
      const response = await api.expenseMapping.list();
      if (response.success) {
        set({ mappings: response.data });
      }
    } catch (error) {
      console.error('加载费用归类明细失败:', error);
    } finally {
      set({ loading: false });
    }
  },

  // 添加新归类明细
  addMapping: async (mappingData) => {
    try {
      set({ loading: true });
      const response = await api.expenseMapping.create(mappingData);
      if (response.success) {
        // 重新加载列表以获取最新数据
        await get().loadMappings();
        console.log('✅ 费用归类明细创建成功');
      }
    } catch (error) {
      console.error('创建费用归类明细失败:', error);
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  // 更新归类明细
  updateMapping: async (id, mappingData) => {
    try {
      set({ loading: true });
      const response = await api.expenseMapping.update(id, mappingData);
      if (response.success) {
        // 重新加载列表以获取最新数据
        await get().loadMappings();
        console.log('✅ 费用归类明细更新成功');
      }
    } catch (error) {
      console.error('更新费用归类明细失败:', error);
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  // 删除归类明细
  deleteMapping: async (id) => {
    try {
      set({ loading: true });
      const response = await api.expenseMapping.delete(id);
      if (response.success) {
        // 重新加载列表以获取最新数据
        await get().loadMappings();
        console.log('✅ 费用归类明细删除成功');
      }
    } catch (error) {
      console.error('删除费用归类明细失败:', error);
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  // 根据ID获取归类明细
  getMappingById: (id) => {
    return get().mappings.find((mapping) => mapping.id === id);
  },

  // 根据发票内容查找匹配的费用分类
  findByContent: async (invoiceContent) => {
    try {
      const response = await api.expenseMapping.findByContent(invoiceContent);
      if (response.success && response.data) {
        return response.data;
      }
      return null;
    } catch (error) {
      console.error('查找费用分类失败:', error);
      return null;
    }
  },
}));
