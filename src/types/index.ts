export type InvoiceType = '增值税专用发票' | '增值税普通发票' | '电子发票' | '行程单' | '定额发票' | '火车票' | '飞机票'

export type InvoiceStatus = 'pending_review' | 'pending_manual_review' | 'pending_supplement' | 'approved' | 'rejected' | 'exception'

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
  code?: string  // 发票代码（可选，某些发票类型可能没有）
  number: string
  type: InvoiceType
  issueDate: string
  amount: number
  purchaserName: string
  purchaserTaxId?: string
  sellerName: string
  sellerTaxId?: string
  category: string
  invoiceItems?: string  // 开票内容/项目名称（完整文案）
  expenseCategory?: string  // 费用分类（根据开票内容自动匹配）
  imageUrl?: string  // 发票图片URL
  fileName?: string  // 原始文件名
  fileUrl?: string   // 原始文件URL（PDF/OFD等）
  status: InvoiceStatus
  uploadUserId: string
  uploadUserName: string
  uploadTime: string
  
  // 初审信息
  firstReviewUserId?: string  // 初审人ID
  firstReviewUserName?: string  // 初审人姓名
  firstReviewTime?: string  // 初审时间
  firstReviewStatus?: 'approved' | 'rejected' | 'pending_supplement'  // 初审状态
  
  // 复审信息
  secondReviewUserId?: string  // 复审人ID
  secondReviewUserName?: string  // 复审人姓名
  secondReviewTime?: string  // 复审时间
  secondReviewStatus?: 'approved' | 'rejected' | 'pending_supplement'  // 复审状态
  
  aiReviewTime?: string
  aiAuditResult?: 'approved' | 'rejected' | 'pending_supplement'  // AI审核结果（用于待人工复审状态）
  manualReviewUserId?: string
  manualReviewUserName?: string
  manualReviewTime?: string
  finalDecision?: AuditResult
  exceptionReasons?: string[]
  matchedRuleIds?: string[]  // 匹配到的审核规则ID列表
  triggeredRuleIds?: string[]  // 命中的规则ID列表（导致待补充或拒绝）
  reviewer?: '系统' | '财务 A'  // 审核人
}

export interface AuditRule {
  id: string
  ruleNumber: string                  // 规则编号（唯一标识，格式：001、002、003...）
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
  aiVsManualInconsistent?: number  // AI初审和财务复审结果不一致的数量
  inconsistentRate?: number  // 不一致率
}

// 税法规定
export interface TaxRegulation {
  id: string
  code: string                    // 法规编号
  title: string                   // 法规标题
  content: string                 // 法规内容
  category: string                // 分类（如：个人所得税、企业所得税、增值税等）
  applicableScenarios: string[]   // 适用场景
  keywords: string[]              // 关键词（用于匹配）
  effectiveDate: string           // 生效日期
  source: string                  // 法规来源
  isActive: boolean               // 是否有效
}

// 发票拒绝原因（关联税法规定）
export interface InvoiceRejectionReason {
  invoiceId: string
  regulationId: string            // 关联的税法规定ID
  regulationCode: string          // 法规编号
  regulationTitle: string         // 法规标题
  reason: string                  // 拒绝原因
  details: string                 // 详细说明
  suggestedAction?: string        // 建议操作
  createdAt: string
}
