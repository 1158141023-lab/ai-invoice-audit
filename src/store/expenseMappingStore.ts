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
  initMappings: (initialData?: ExpenseMapping[]) => void;
}

export const useExpenseMappingStore = create<ExpenseMappingStore>((set, get) => ({
  mappings: [],

  // 初始化数据 - 不再从localStorage或mock数据加载，保持空数据
  initMappings: (initialData?) => {
    // 移除localStorage和mock数据加载
    // 只有用户手动添加的数据才会显示
    const storedMappings = localStorage.getItem('expense_mappings');
    if (storedMappings) {
      const parsed = JSON.parse(storedMappings);
      // 只保留用户手动添加的数据（没有mock数据的标记）
      const userAddedOnly = parsed.filter((m: ExpenseMapping) => !m.id.startsWith('mock-'));
      set({ mappings: userAddedOnly });
    } else {
      set({ mappings: [] });
    }
  },

  // 添加新归类明细
  addMapping: (mappingData) => {
    const newMapping: ExpenseMapping = {
      ...mappingData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString().split('T')[0],
    };

    const updatedMappings = [newMapping, ...get().mappings];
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
