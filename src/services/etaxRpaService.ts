/**
 * 电子税务局 RPA 自动化服务
 * 负责与后端 RPA 引擎通信，实现发票自动查询和下载
 */

export interface ETaxRpaConfig {
  province: string          // 省份代码
  taxId: string            // 纳税人识别号
  startDate: string        // 查询起始日期
  endDate: string          // 查询结束日期
  invoiceType: 'input' | 'output'  // 进项/销项
  autoDownloadPdf: boolean // 是否自动下载PDF
}

export interface RpaTaskStatus {
  taskId: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  progress: number         // 0-100
  totalCount?: number      // 查询到的发票总数
  downloadedCount?: number // 已下载的PDF数量
  failedCount?: number     // 失败数量
  currentStep?: string     // 当前步骤描述
  startTime?: string
  endTime?: string
  error?: string
}

export interface InvoiceQueryResult {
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
  pdfUrl?: string          // PDF下载后的存储路径
  status: 'queried' | 'downloading' | 'downloaded' | 'failed'
}

class ETaxRpaService {
  private baseUrl = '/api/etax-rpa'  // 后端API基础路径

  /**
   * 启动 RPA 任务 - 查询并下载进项发票
   */
  async startRpaTask(config: ETaxRpaConfig): Promise<{ taskId: string }> {
    try {
      // TODO: 实际调用后端API
      const response = await fetch(`${this.baseUrl}/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(config),
      })

      if (!response.ok) {
        throw new Error('启动RPA任务失败')
      }

      const data = await response.json()
      return data
    } catch (error) {
      console.error('启动RPA任务失败:', error)
      throw error
    }
  }

  /**
   * 查询 RPA 任务状态
   */
  async getTaskStatus(taskId: string): Promise<RpaTaskStatus> {
    try {
      // TODO: 实际调用后端API
      const response = await fetch(`${this.baseUrl}/tasks/${taskId}/status`)
      
      if (!response.ok) {
        throw new Error('查询任务状态失败')
      }

      const data = await response.json()
      return data
    } catch (error) {
      console.error('查询任务状态失败:', error)
      throw error
    }
  }

  /**
   * 获取任务查询到的发票列表
   */
  async getTaskInvoices(taskId: string): Promise<InvoiceQueryResult[]> {
    try {
      // TODO: 实际调用后端API
      const response = await fetch(`${this.baseUrl}/tasks/${taskId}/invoices`)
      
      if (!response.ok) {
        throw new Error('获取发票列表失败')
      }

      const data = await response.json()
      return data
    } catch (error) {
      console.error('获取发票列表失败:', error)
      throw error
    }
  }

  /**
   * 取消 RPA 任务
   */
  async cancelTask(taskId: string): Promise<void> {
    try {
      // TODO: 实际调用后端API
      const response = await fetch(`${this.baseUrl}/tasks/${taskId}/cancel`, {
        method: 'POST',
      })

      if (!response.ok) {
        throw new Error('取消任务失败')
      }
    } catch (error) {
      console.error('取消任务失败:', error)
      throw error
    }
  }

  /**
   * 下载单张发票PDF
   */
  async downloadInvoicePdf(taskId: string, invoiceCode: string, invoiceNumber: string): Promise<string> {
    try {
      // TODO: 实际调用后端API
      const response = await fetch(
        `${this.baseUrl}/tasks/${taskId}/download?code=${invoiceCode}&number=${invoiceNumber}`
      )

      if (!response.ok) {
        throw new Error('下载发票PDF失败')
      }

      const data = await response.json()
      return data.pdfUrl
    } catch (error) {
      console.error('下载发票PDF失败:', error)
      throw error
    }
  }

  /**
   * 批量下载发票PDF（通过任务ID）
   */
  async batchDownloadPdfs(taskId: string): Promise<void> {
    try {
      // TODO: 实际调用后端API
      const response = await fetch(`${this.baseUrl}/tasks/${taskId}/batch-download`, {
        method: 'POST',
      })

      if (!response.ok) {
        throw new Error('批量下载失败')
      }
    } catch (error) {
      console.error('批量下载失败:', error)
      throw error
    }
  }

  /**
   * 模拟模式：用于开发测试（无需真实后端）
   */
  async mockStartTask(config: ETaxRpaConfig): Promise<{ taskId: string }> {
    console.log('🤖 [模拟模式] 启动RPA任务:', config)
    
    return new Promise((resolve) => {
      setTimeout(() => {
        const taskId = `RPA-${Date.now()}`
        console.log('✅ [模拟模式] 任务已创建:', taskId)
        resolve({ taskId })
      }, 500)
    })
  }

  async mockGetTaskStatus(taskId: string, mockProgress: number = 0): Promise<RpaTaskStatus> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const status: RpaTaskStatus = {
          taskId,
          status: mockProgress >= 100 ? 'completed' : 'running',
          progress: mockProgress,
          totalCount: 156,
          downloadedCount: Math.floor(156 * mockProgress / 100),
          failedCount: 2,
          currentStep: mockProgress >= 100 ? '任务完成' : `正在下载第 ${Math.floor(156 * mockProgress / 100)} 张发票...`,
          startTime: new Date().toISOString(),
        }
        resolve(status)
      }, 300)
    })
  }
}

export const etaxRpaService = new ETaxRpaService()
