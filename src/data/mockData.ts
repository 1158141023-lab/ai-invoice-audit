import type { Invoice, AuditRule, AuditLog, StatisticsData, User } from '@/types'

// 模拟发票数据
export const mockInvoices: Invoice[] = [
  {
    id: '1',
    code: '3100201130',
    number: '12345678',
    type: '增值税专用发票',
    issueDate: '2024-01-15',
    amount: 5800.00,
    purchaserName: '上海某某科技有限公司',
    sellerName: '北京某某商贸有限公司',
    category: '办公用品',
    imageUrl: '/placeholder-invoice.jpg',
    status: 'approved',
    uploadUserId: '1',
    uploadUserName: '张三',
    uploadTime: '2024-01-16 09:30:00',
    aiReviewTime: '2024-01-16 09:30:15',
    finalDecision: 'pass',
  },
  {
    id: '2',
    code: '3100201131',
    number: '87654321',
    type: '电子发票',
    issueDate: '2024-01-14',
    amount: 12500.00,
    purchaserName: '上海某某科技有限公司',
    sellerName: '深圳某某电子有限公司',
    category: '差旅费',
    imageUrl: '/placeholder-invoice.jpg',
    status: 'exception',
    uploadUserId: '2',
    uploadUserName: '李四',
    uploadTime: '2024-01-16 10:15:00',
    aiReviewTime: '2024-01-16 10:15:10',
    finalDecision: 'fail',
    exceptionReasons: ['发票金额超出限额', '缺少审批流程'],
  },
  {
    id: '3',
    code: '3100201132',
    number: '11223344',
    type: '增值税普通发票',
    issueDate: '2024-01-16',
    amount: 890.00,
    purchaserName: '上海某某科技有限公司',
    sellerName: '上海某某餐饮有限公司',
    category: '业务招待费',
    imageUrl: '/placeholder-invoice.jpg',
    status: 'pending_review',
    uploadUserId: '1',
    uploadUserName: '张三',
    uploadTime: '2024-01-17 14:20:00',
  },
]

// 模拟审核规则数据
export const mockRules: AuditRule[] = [
  {
    id: '1',
    name: '发票金额上限检查',
    category: '金额合规类',
    description: '单张发票金额不得超过10000元',
    conditions: [
      { field: 'amount', operator: '>', value: 10000 }
    ],
    priority: 1,
    isActive: true,
    createdBy: '1',
    createdByName: '管理员',
    createdAt: '2024-01-01 10:00:00',
    updatedAt: '2024-01-01 10:00:00',
  },
  {
    id: '2',
    name: '发票抬头校验',
    category: '基础验证类',
    description: '发票抬头必须与企业名称一致',
    conditions: [
      { field: 'purchaserName', operator: 'equals', value: '上海某某科技有限公司' }
    ],
    priority: 2,
    isActive: true,
    createdBy: '1',
    createdByName: '管理员',
    createdAt: '2024-01-01 10:00:00',
    updatedAt: '2024-01-01 10:00:00',
  },
  {
    id: '3',
    name: '餐饮发票限额',
    category: '业务规则类',
    description: '餐饮类发票单张不得超过1000元',
    conditions: [
      { field: 'category', operator: 'equals', value: '业务招待费' },
      { field: 'amount', operator: '>', value: 1000 }
    ],
    priority: 3,
    isActive: true,
    createdBy: '1',
    createdByName: '管理员',
    createdAt: '2024-01-02 15:30:00',
    updatedAt: '2024-01-02 15:30:00',
  },
]

// 模拟审核日志数据
export const mockAuditLogs: AuditLog[] = [
  {
    id: '1',
    invoiceId: '1',
    invoiceCode: '3100201130',
    invoiceNumber: '12345678',
    reviewType: 'ai',
    reviewResult: 'pass',
    reviewTime: '2024-01-16 09:30:15',
  },
  {
    id: '2',
    invoiceId: '2',
    invoiceCode: '3100201131',
    invoiceNumber: '87654321',
    reviewType: 'ai',
    reviewResult: 'fail',
    exceptionDetails: ['发票金额超出限额', '缺少审批流程'],
    reviewTime: '2024-01-16 10:15:10',
  },
  {
    id: '3',
    invoiceId: '2',
    invoiceCode: '3100201131',
    invoiceNumber: '87654321',
    reviewType: 'manual',
    reviewResult: 'fail',
    reviewUserId: '1',
    reviewUserName: '张三',
    reviewTime: '2024-01-16 11:30:00',
    comments: '确认超出限额，退回重新提交',
  },
]

// 模拟统计数据
export const mockStatistics: StatisticsData = {
  totalInvoices: 1285,
  pendingReview: 42,
  approved: 1156,
  rejected: 65,
  exception: 22,
  approvalRate: 89.96,
  todayUploaded: 58,
  todayReviewed: 52,
}

// 模拟用户数据
export const mockUsers: User[] = [
  {
    id: '1',
    username: 'admin',
    email: 'admin@example.com',
    role: 'admin',
    status: 'active',
    createdAt: '2024-01-01 00:00:00',
  },
  {
    id: '2',
    username: 'auditor1',
    email: 'auditor1@example.com',
    role: 'auditor',
    status: 'active',
    createdAt: '2024-01-05 10:00:00',
  },
  {
    id: '3',
    username: 'operator1',
    email: 'operator1@example.com',
    role: 'operator',
    status: 'active',
    createdAt: '2024-01-10 14:30:00',
  },
]
