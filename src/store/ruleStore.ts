import { create } from 'zustand';
import type { AuditRule, AuditStatus } from '@/types';
import { api } from '@/lib/api';

interface RuleStore {
  rules: AuditRule[];
  addRule: (rule: Omit<AuditRule, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateRule: (id: string, rule: Partial<AuditRule>) => void;
  deleteRule: (id: string) => void;
  getRuleById: (id: string) => AuditRule | undefined;
  initRules: () => void;
  auditRule: (id: string, nextStatus: '待复审' | '完成') => void;
  clearRules: () => void;
}

export const useRuleStore = create<RuleStore>((set, get) => ({
  rules: [],

  // 从API加载规则数据
  initRules: async () => {
    try {
      console.log('📡 正在从API加载审核规则...');
      const response = await api.auditRules.list();
      console.log('✅ 审核规则数据:', response);
      
      if (response.success && response.data) {
        // 转换数据库字段名为前端字段名
        const rules = response.data.map((rule: any) => {
          // 处理expense_categories：数据库中NULL或空数组表示全选
          let expenseCategories = [];
          if (rule.expense_categories) {
            expenseCategories = typeof rule.expense_categories === 'string' 
              ? JSON.parse(rule.expense_categories) 
              : rule.expense_categories;
          }
          
          // 调试日志：检查 rule-406 的费用分类
          if (rule.id === 'rule-406') {
            console.log('🔍 加载 rule-406 的费用分类:', {
              原始数据: rule.expense_categories,
              类型: typeof rule.expense_categories,
              是否为数组: Array.isArray(rule.expense_categories),
              处理后: expenseCategories,
              处理后长度: expenseCategories.length
            });
          }
          
          return {
            id: rule.id,
            ruleNumber: rule.id.replace('rule-', ''),
            name: rule.name,
            category: rule.category,
            description: rule.description,
            conditions: typeof rule.conditions === 'string' ? JSON.parse(rule.conditions) : rule.conditions,
            ruleConditionDescription: rule.rule_condition_description || rule.description,
            expenseCategories,
            auditStatus: '完成' as AuditStatus,
            isActive: rule.is_active !== false,
            createdBy: rule.created_by || '1',
            createdByName: '管理员',
            createdAt: rule.created_at || new Date().toISOString().replace('T', ' ').substring(0, 19),
            updatedAt: rule.updated_at || new Date().toISOString().replace('T', ' ').substring(0, 19),
          };
        });
        
        set({ rules });
        console.log(`📊 已加载 ${rules.length} 条审核规则`);
      } else {
        console.error('❌ API返回数据格式错误:', response);
        set({ rules: [] });
      }
    } catch (error) {
      console.error('❌ 加载审核规则失败:', error);
      set({ rules: [] });
    }
  },

  // 添加新规则
  addRule: (ruleData) => {
    // 生成唯一的规则编号（纯数字格式）
    const existingRules = get().rules;
    const maxNumber = existingRules.reduce((max, rule) => {
      const num = parseInt(rule.ruleNumber, 10);
      return num > max ? num : max;
    }, 0);
    const ruleNumber = String(maxNumber + 1).padStart(3, '0');
    
    const newRule: AuditRule = {
      ...ruleData,
      id: Date.now().toString(),
      ruleNumber,
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
      updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };

    const updatedRules = [...existingRules, newRule];
    set({ rules: updatedRules });
    localStorage.setItem('audit_rules', JSON.stringify(updatedRules));
  },

  // 更新规则
  updateRule: async (id, ruleData) => {
    try {
      console.log('📥 Store收到更新请求:', {
        id,
        expenseCategories: ruleData.expenseCategories,
        expenseCategoriesLength: ruleData.expenseCategories?.length
      });
      
      // 先更新后端数据库
      const updateData = {
        name: ruleData.name,
        category: ruleData.category,
        description: ruleData.description,
        rule_condition_description: ruleData.ruleConditionDescription,
        expense_categories: JSON.stringify(ruleData.expenseCategories || []),
        is_active: ruleData.isActive !== false,
        conditions: JSON.stringify(ruleData.conditions || []),
      };
      
      console.log('📤 发送到后端的数据:', {
        id,
        expense_categories: updateData.expense_categories
      });
      
      const response = await api.auditRules.update(id, updateData);
      
      if (response.success) {
        // 更新成功后，更新本地状态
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
        console.log('✅ 规则更新成功:', id);
      } else {
        console.error('❌ 规则更新失败:', response);
        throw new Error('更新失败');
      }
    } catch (error) {
      console.error('❌ 更新规则时出错:', error);
      throw error;
    }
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

  // 清空所有规则
  clearRules: () => {
    set({ rules: [] });
    // 设置空数组到 localStorage，而不是删除，这样刷新后不会重新加载 mockData
    localStorage.setItem('audit_rules', JSON.stringify([]));
    console.log('🗑️ 所有审核规则已清空');
  },
}));
