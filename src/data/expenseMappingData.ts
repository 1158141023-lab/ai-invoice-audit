/**
 * 费用归类明细初始数据
 * 用于自动匹配发票内容到费用分类
 */

import type { ExpenseMapping } from '@/store/expenseMappingStore'

export const initialExpenseMappings: ExpenseMapping[] = [
  // 租赁费及物业管理费
  {
    id: '1',
    invoiceContent: '房屋租赁',
    taxCode: '3040502',
    expenseCategory: '租赁费及物业管理费',
    financeType: '管理费用',
    accountSubject: '租赁费',
    industry: '通用',
    remark: '办公场所租赁',
    isActive: true,
    createdBy: '系统',
    createdAt: '2025-01-15',
  },
  {
    id: '2',
    invoiceContent: '物业管理费',
    taxCode: '3040802',
    expenseCategory: '租赁费及物业管理费',
    financeType: '管理费用',
    accountSubject: '物业管理费',
    industry: '通用',
    remark: '',
    isActive: true,
    createdBy: '系统',
    createdAt: '2025-01-15',
  },
  
  // 办公费
  {
    id: '3',
    invoiceContent: '办公用品',
    taxCode: '1090502',
    expenseCategory: '办公费',
    financeType: '管理费用',
    accountSubject: '办公费',
    industry: '通用',
    remark: '',
    isActive: true,
    createdBy: '系统',
    createdAt: '2025-01-15',
  },
  {
    id: '4',
    invoiceContent: '文具',
    taxCode: '1090502',
    expenseCategory: '办公费',
    financeType: '管理费用',
    accountSubject: '办公费',
    industry: '通用',
    remark: '',
    isActive: true,
    createdBy: '系统',
    createdAt: '2025-01-15',
  },
  
  // 差旅费
  {
    id: '5',
    invoiceContent: '机票',
    taxCode: '3040801',
    expenseCategory: '差旅费',
    financeType: '管理费用',
    accountSubject: '差旅费',
    industry: '通用',
    remark: '',
    isActive: true,
    createdBy: '系统',
    createdAt: '2025-01-15',
  },
  {
    id: '6',
    invoiceContent: '住宿',
    taxCode: '3070101',
    expenseCategory: '差旅费',
    financeType: '管理费用',
    accountSubject: '差旅费',
    industry: '通用',
    remark: '',
    isActive: true,
    createdBy: '系统',
    createdAt: '2025-01-15',
  },
  
  // 业务招待费
  {
    id: '7',
    invoiceContent: '餐饮',
    taxCode: '3070201',
    expenseCategory: '业务招待费',
    financeType: '管理费用',
    accountSubject: '业务招待费',
    industry: '通用',
    remark: '',
    isActive: true,
    createdBy: '系统',
    createdAt: '2025-01-15',
  },
  
  // 业务宣传费
  {
    id: '8',
    invoiceContent: '广告宣传',
    taxCode: '3040901',
    expenseCategory: '业务宣传费',
    financeType: '销售费用',
    accountSubject: '广告宣传费',
    industry: '通用',
    remark: '',
    isActive: true,
    createdBy: '系统',
    createdAt: '2025-01-15',
  },
  
  // 咨询服务费
  {
    id: '9',
    invoiceContent: '咨询服务',
    taxCode: '3040402',
    expenseCategory: '咨询服务费',
    financeType: '管理费用',
    accountSubject: '咨询费',
    industry: '通用',
    remark: '',
    isActive: true,
    createdBy: '系统',
    createdAt: '2025-01-15',
  },
  
  // 投流支出
  {
    id: '10',
    invoiceContent: '广告投放',
    taxCode: '3040901',
    expenseCategory: '投流支出',
    financeType: '销售费用',
    accountSubject: '推广费',
    industry: '直播',
    remark: '网络推广投流',
    isActive: true,
    createdBy: '系统',
    createdAt: '2025-01-16',
  },
  
  // 直播必须硬件设备
  {
    id: '11',
    invoiceContent: '电脑',
    taxCode: '1090101',
    expenseCategory: '直播必须硬件设备',
    financeType: '主营业务成本',
    accountSubject: '设备采购',
    industry: '直播',
    remark: '',
    isActive: true,
    createdBy: '系统',
    createdAt: '2025-01-16',
  },
  {
    id: '12',
    invoiceContent: '摄像头',
    taxCode: '1090103',
    expenseCategory: '直播必须硬件设备',
    financeType: '主营业务成本',
    accountSubject: '设备采购',
    industry: '直播',
    remark: '',
    isActive: true,
    createdBy: '系统',
    createdAt: '2025-01-16',
  },
  
  // 主播所穿服饰饰品
  {
    id: '13',
    invoiceContent: '服装',
    taxCode: '1010304',
    expenseCategory: '主播所穿服饰饰品',
    financeType: '主营业务成本',
    accountSubject: '服装费',
    industry: '直播',
    remark: '',
    isActive: true,
    createdBy: '系统',
    createdAt: '2025-01-16',
  },
  
  // 主播颜值管理支出
  {
    id: '14',
    invoiceContent: '美容美发',
    taxCode: '3070901',
    expenseCategory: '主播颜值管理支出',
    financeType: '主营业务成本',
    accountSubject: '形象管理费',
    industry: '直播',
    remark: '',
    isActive: true,
    createdBy: '系统',
    createdAt: '2025-01-16',
  },
  
  // 主播间装修支出
  {
    id: '15',
    invoiceContent: '装修',
    taxCode: '3060701',
    expenseCategory: '主播间装修支出',
    financeType: '主营业务成本',
    accountSubject: '装修费',
    industry: '直播',
    remark: '',
    isActive: true,
    createdBy: '系统',
    createdAt: '2025-01-16',
  },
  
  // 主播技能提升
  {
    id: '16',
    invoiceContent: '培训',
    taxCode: '3040403',
    expenseCategory: '主播技能提升',
    financeType: '主营业务成本',
    accountSubject: '培训费',
    industry: '直播',
    remark: '',
    isActive: true,
    createdBy: '系统',
    createdAt: '2025-01-16',
  },
  
  // 萌宠主播相关支出
  {
    id: '17',
    invoiceContent: '宠物用品',
    taxCode: '1050305',
    expenseCategory: '萌宠主播相关支出',
    financeType: '主营业务成本',
    accountSubject: '道具费',
    industry: '直播',
    remark: '',
    isActive: true,
    createdBy: '系统',
    createdAt: '2025-01-17',
  },
  
  // 美食探店相关支出
  {
    id: '18',
    invoiceContent: '食材',
    taxCode: '1010101',
    expenseCategory: '美食探店相关支出',
    financeType: '主营业务成本',
    accountSubject: '食材费',
    industry: '直播',
    remark: '',
    isActive: true,
    createdBy: '系统',
    createdAt: '2025-01-17',
  },
]
