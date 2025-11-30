export type InvoiceType = '增值税专用发票' | '增值税普通发票' | '电子发票' | '行程单' | '定额发票' | '火车票' | '飞机票'

export type InvoiceStatus = 'pending_review' | 'approved' | 'rejected' | 'exception'

export type AuditResult = 'pass' | 'fail' | 'pending'

export type RuleCategory = '基础验证类' | '金额合规类' | '发票信息类' | '业务规则类' | '合规性控制类' | '日常生活开支类' | '高风险控制类' | '补充材料类' | '审批合同类'

export type AuditStatus = '待初审' | '待复审' | '完成'

export type UserRole = 'admin' | 'auditor' | 'operator'

export interface User {
  id: string
  username: string
  email: string
  role: UserRole
  status: 'active' | 'inactive'
  createdAt: string
}

export interface Invoice {
  id: string
  code: string
  number: string
  type: InvoiceType
  issueDate: string
  amount: number
  purchaserName: string
  sellerName: string
  category: string
  imageUrl?: string
  status: InvoiceStatus
  uploadUserId: string
  uploadUserName: string
  uploadTime: string
  aiReviewTime?: string
  manualReviewUserId?: string
  manualReviewUserName?: string
  manualReviewTime?: string
  finalDecision?: AuditResult
  exceptionReasons?: string[]
}

export interface AuditRule {
  id: string
  name: string
  category: RuleCategory
  description: string
  conditions: RuleCondition[]
  ruleConditionDescription?: string  // 规则判断条件描述（纯文本）
  expenseCategories?: string[]        // 适用的费用分类
  auditStatus: AuditStatus            // 审核状态
  isActive: boolean
  createdBy: string
  createdByName: string
  createdAt: string
  updatedAt: string
}

export interface RuleCondition {
  field: string
  operator: string
  value: any
}

export interface AuditLog {
  id: string
  invoiceId: string
  invoiceCode: string
  invoiceNumber: string
  reviewType: 'ai' | 'manual'
  reviewResult: AuditResult
  exceptionDetails?: string[]
  reviewUserId?: string
  reviewUserName?: string
  reviewTime: string
  comments?: string
}

export interface StatisticsData {
  totalInvoices: number
  pendingReview: number
  approved: number
  rejected: number
  exception: number
  approvalRate: number
  todayUploaded: number
  todayReviewed: number
}
