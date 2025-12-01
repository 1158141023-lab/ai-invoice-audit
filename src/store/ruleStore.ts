import { create } from 'zustand';
import { mockRules } from '@/data/mockData';
import type { AuditRule } from '@/types';

interface RuleStore {
  rules: AuditRule[];
  addRule: (rule: Omit<AuditRule, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateRule: (id: string, rule: Partial<AuditRule>) => void;
  deleteRule: (id: string) => void;
  getRuleById: (id: string) => AuditRule | undefined;
  initRules: () => void;
  auditRule: (id: string, nextStatus: '待复审' | '完成') => void;
}

export const useRuleStore = create<RuleStore>((set, get) => ({
  rules: [],

  // 初始化规则（从localStorage或mockData加载）
  initRules: () => {
    const storedRules = localStorage.getItem('audit_rules');
    if (storedRules) {
      set({ rules: JSON.parse(storedRules) });
    } else {
      set({ rules: mockRules });
      localStorage.setItem('audit_rules', JSON.stringify(mockRules));
    }
  },

  // 添加新规则
  addRule: (ruleData) => {
    const newRule: AuditRule = {
      ...ruleData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
      updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };

    const updatedRules = [...get().rules, newRule];
    set({ rules: updatedRules });
    localStorage.setItem('audit_rules', JSON.stringify(updatedRules));
  },

  // 更新规则
  updateRule: (id, ruleData) => {
    const updatedRules = get().rules.map((rule) =>
      rule.id === id
        ? {
            ...rule,
            ...ruleData,
            updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
          }
        : rule
    );

    set({ rules: updatedRules });
    localStorage.setItem('audit_rules', JSON.stringify(updatedRules));
  },

  // 删除规则
  deleteRule: (id) => {
    const updatedRules = get().rules.filter((rule) => rule.id !== id);
    set({ rules: updatedRules });
    localStorage.setItem('audit_rules', JSON.stringify(updatedRules));
  },

  // 根据ID获取规则
  getRuleById: (id) => {
    return get().rules.find((rule) => rule.id === id);
  },

  // 审核规则（更新审核状态）
  auditRule: (id, nextStatus) => {
    const updatedRules = get().rules.map((rule) =>
      rule.id === id
        ? {
            ...rule,
            auditStatus: nextStatus,
            updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
          }
        : rule
    );

    set({ rules: updatedRules });
    localStorage.setItem('audit_rules', JSON.stringify(updatedRules));
  },
}));
