import { create } from 'zustand';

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
  addMapping: (mapping: Omit<ExpenseMapping, 'id' | 'createdAt'>) => void;
  updateMapping: (id: string, mapping: Partial<ExpenseMapping>) => void;
  deleteMapping: (id: string) => void;
  getMappingById: (id: string) => ExpenseMapping | undefined;
  initMappings: (initialData: ExpenseMapping[]) => void;
}

export const useExpenseMappingStore = create<ExpenseMappingStore>((set, get) => ({
  mappings: [],

  // 初始化数据
  initMappings: (initialData) => {
    const storedMappings = localStorage.getItem('expense_mappings');
    if (storedMappings) {
      set({ mappings: JSON.parse(storedMappings) });
    } else {
      set({ mappings: initialData });
      localStorage.setItem('expense_mappings', JSON.stringify(initialData));
    }
  },

  // 添加新归类明细
  addMapping: (mappingData) => {
    const newMapping: ExpenseMapping = {
      ...mappingData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString().split('T')[0],
    };

    const updatedMappings = [...get().mappings, newMapping];
    set({ mappings: updatedMappings });
    localStorage.setItem('expense_mappings', JSON.stringify(updatedMappings));
  },

  // 更新归类明细
  updateMapping: (id, mappingData) => {
    const updatedMappings = get().mappings.map((mapping) =>
      mapping.id === id
        ? {
            ...mapping,
            ...mappingData,
          }
        : mapping
    );

    set({ mappings: updatedMappings });
    localStorage.setItem('expense_mappings', JSON.stringify(updatedMappings));
  },

  // 删除归类明细
  deleteMapping: (id) => {
    const updatedMappings = get().mappings.filter((mapping) => mapping.id !== id);
    set({ mappings: updatedMappings });
    localStorage.setItem('expense_mappings', JSON.stringify(updatedMappings));
  },

  // 根据ID获取归类明细
  getMappingById: (id) => {
    return get().mappings.find((mapping) => mapping.id === id);
  },
}));
