/**
 * 票据归集相关类型定义
 */

// 任务状态
export type CollectionTaskStatus = 
  | 'pending'      // 待执行
  | 'running'      // 执行中
  | 'completed'    // 已完成
  | 'failed'       // 失败
  | 'cancelled'    // 已取消

// 票据类型
export type InvoiceCollectionType = 
  | 'input'        // 进项发票
  | 'output'       // 销项发票

export type InvoiceCollectionPeriod =
  | 'week'
  | 'month'
  | 'quarter'

// 企业信息
export interface Enterprise {
  id: string
  name: string
  taxId: string
  organization?: string    // 机构
  entity?: string          // 主体
  invoiceCollectionEnabled?: boolean
  status: 'active' | 'inactive'
  industryType?: string
  address?: string
  contacts?: string
  phone?: string
  createdAt: string
}

// 票据采集任务
export interface InvoiceCollectionTask {
  id: string
  taskCode: string            // 任务编号，系统自动生成（基于时间戳）
  enterpriseId: string
  enterpriseName: string
  enterpriseTaxId: string
  collectionType: InvoiceCollectionType
  collectionPeriod?: InvoiceCollectionPeriod
  startDate: string
  endDate: string
  status: CollectionTaskStatus
  totalCount?: number         // 总票据数
  successCount?: number       // 成功采集数
  failedCount?: number        // 失败数
  progress?: number           // 进度百分比 (0-100)
  createdBy: string
  createdByName: string
  createdAt: string
  startedAt?: string          // 开始执行时间
  completedAt?: string        // 完成时间
  errorMessage?: string       // 错误信息
  remark?: string             // 备注
}

// 任务执行日志
export interface TaskLog {
  id: string
  taskId: string
  logLevel: 'info' | 'warn' | 'error' | 'success'
  message: string
  detail?: string
  createdAt: string
}

// 采集的发票数据
export interface CollectedInvoice {
  id: string
  taskId: string
  invoiceCode: string
  invoiceNumber: string
  invoiceType: string
  issueDate: string
  amount: number
  taxAmount: number
  totalAmount: number
  purchaserName: string
  purchaserTaxId: string
  sellerName: string
  sellerTaxId: string
  checkCode?: string
  pdfUrl?: string  // PDF文件存储路径
  status: 'pending' | 'imported' | 'failed'
  errorMessage?: string
  collectedAt: string
}
