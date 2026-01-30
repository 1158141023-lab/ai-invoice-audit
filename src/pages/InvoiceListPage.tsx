import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, Filter, Download, RefreshCw, Upload as UploadIcon, Edit, Sparkles } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { useInvoiceStore } from '@/store/invoiceStore'
import { formatCurrency, formatDateTime } from '@/lib/utils'
import InvoiceEditDialog from '@/components/InvoiceEditDialog'
import AddExpenseMappingDialog from '@/components/AddExpenseMappingDialog'
import type { Invoice, AuditRule } from '@/types'
import { auditInvoice } from '@/services/invoiceAuditEngine'
import { api } from '@/lib/api'

const InvoiceListPage = () => {
  const navigate = useNavigate()
  const { invoices, loadInvoices, updateInvoice, clearAllInvoices } = useInvoiceStore()
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showExpenseMappingDialog, setShowExpenseMappingDialog] = useState(false)
  const [selectedInvoiceContent, setSelectedInvoiceContent] = useState('')
  const [auditRules, setAuditRules] = useState<AuditRule[]>([])
  const pageSize = 10
  
  // 从数据库加载发票数据和审核规则
  useEffect(() => {
    const loadData = async () => {
      try {
        // 加载发票数据
        await loadInvoices()
      } catch (error) {
        console.error('❌ 加载发票数据失败:', error)
      }
      
      try {
        // 加载审核规则
        const response = await api.auditRules.list()
        setAuditRules(response.data || [])
      } catch (error) {
        console.error('❌ 加载审核规则失败:', error)
        setAuditRules([])
      }
    }
    loadData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  
  // 处理编辑
  const handleEdit = (invoice: Invoice) => {
    setEditingInvoice(invoice)
    setShowEditDialog(true)
  }
  
  // 处理保存编辑
  const handleSaveEdit = (updatedInvoice: Invoice) => {
    updateInvoice(updatedInvoice.id, updatedInvoice)
    console.log('✅ 发票信息已更新:', updatedInvoice.id)
  }
  
  // 处理点击开票内容
  const handleInvoiceContentClick = (invoiceContent: string) => {
    if (invoiceContent && invoiceContent !== '-') {
      setSelectedInvoiceContent(invoiceContent)
      setShowExpenseMappingDialog(true)
    }
  }
  
  // 批量AI审核
  const handleBatchAiAudit = async () => {
    // 获取当前筛选的待审核发票
    const pendingInvoices = filteredInvoices.filter(invoice => invoice.status === 'pending_review')
    
    if (pendingInvoices.length === 0) {
      alert('没有待初审的发票')
      return
    }
    
    if (!confirm(`确定要对 ${pendingInvoices.length} 张待初审发票进行AI审核吗？`)) {
      return
    }
    
    try {
      console.log(`🤖 开始批量AI审核，共 ${pendingInvoices.length} 张发票`)
      
      let approvedCount = 0
      let rejectedCount = 0
      let pendingSupplementCount = 0
      
      // 逐个审核发票
      for (const invoice of pendingInvoices) {
        const auditResult = await auditInvoice(invoice)
        const currentTime = new Date().toISOString().replace('T', ' ').substring(0, 19)
        
        // 更新发票状态
        const updatedInvoice: Invoice = {
          ...invoice,
          status: auditResult.status,
          firstReviewUserId: '0',
          firstReviewUserName: 'AI',
          firstReviewTime: currentTime,
          firstReviewStatus: auditResult.status,
          matchedRuleIds: auditResult.matchedRuleIds.length > 0 ? auditResult.matchedRuleIds : undefined,
          triggeredRuleIds: auditResult.triggeredRuleIds.length > 0 ? auditResult.triggeredRuleIds : undefined,
          exceptionReasons: auditResult.rejectionReasons.length > 0 ? auditResult.rejectionReasons : undefined,
          reviewer: auditResult.reviewer,
          aiReviewTime: currentTime,
        }
        
        updateInvoice(invoice.id, updatedInvoice)
        
        // 统计结果
        if (auditResult.status === 'approved') {
          approvedCount++
        } else if (auditResult.status === 'rejected') {
          rejectedCount++
        } else if (auditResult.status === 'pending_supplement') {
          pendingSupplementCount++
        }
        
        console.log(`✅ 发票 ${invoice.id} 审核完成:`, auditResult.status)
      }
      
      // 显示审核结果
      const message = `🎉 批量审核完成！\n\n` +
        `总计: ${pendingInvoices.length}张\n` +
        `✅ 通过: ${approvedCount}张\n` +
        `⚠️ 待补充: ${pendingSupplementCount}张\n` +
        `❌ 拒绝: ${rejectedCount}张`
      
      alert(message)
      console.log('🎉 批量AI审核完成')
    } catch (error) {
      console.error('❌ 批量AI审核失败:', error)
      alert('批量AI审核失败，请稍后重试')
    }
  }
  
  // 重置测试数据
  const handleResetData = () => {
    if (confirm('确定要重置数据吗？\n\n这将清空所有发票并重新导入15条测试数据（5条拒绝、5条待补充、5条通过）')) {
      clearAllInvoices()
      console.log('🔄 数据已清空，刷新页面后将自动导入测试数据...')
      setTimeout(() => {
        window.location.reload()
      }, 500)
    }
  }

  // 计算各状态数量
  const statusCounts = {
    all: invoices.length,
    pending_review: invoices.filter(i => i.status === 'pending_review').length,
    pending_manual_review: invoices.filter(i => i.status === 'pending_manual_review').length,
    pending_supplement: invoices.filter(i => i.status === 'pending_supplement').length,
    approved: invoices.filter(i => i.status === 'approved').length,
    rejected: invoices.filter(i => i.status === 'rejected').length,
    exception: invoices.filter(i => i.status === 'exception').length,
  }

  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = (invoice.code || '').includes(searchTerm) || invoice.number.includes(searchTerm)
    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const totalCount = filteredInvoices.length
  const paginatedInvoices = filteredInvoices.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">发票列表</h1>
            <Badge variant="secondary" className="text-base px-3 py-1">
              {invoices.length} 张
            </Badge>
            {invoices.length > 0 && (
              <Badge variant="success" className="text-xs">
                真实数据
              </Badge>
            )}
          </div>
          <p className="text-gray-600 mt-1">
            {invoices.length === 0 
              ? '所有上传并识别的发票都将显示在这里' 
              : '查看和管理所有通过OCR识别上传的发票'}
          </p>
        </div>
        <div className="flex gap-2">
          {statusCounts.pending_review > 0 && (
            <Button 
              onClick={handleBatchAiAudit}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Sparkles size={18} className="mr-2" />
              AI 审核 ({statusCounts.pending_review})
            </Button>
          )}
          <Button variant="outline">
            <Download size={18} className="mr-2" />
            导出列表
          </Button>
        </div>
      </div>

      {/* Tab 选项卡 */}
      <div className="bg-white rounded-lg border">
        <div className="border-b">
          <div className="flex items-center px-4">
            <button
              onClick={() => {
                setStatusFilter('all')
                setCurrentPage(1)
              }}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                statusFilter === 'all'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
              }`}
            >
              全部
              <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-600">
                {statusCounts.all}
              </span>
            </button>
            <button
              onClick={() => {
                setStatusFilter('pending_review')
                setCurrentPage(1)
              }}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                statusFilter === 'pending_review'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
              }`}
            >
              待初审
              <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${
                statusFilter === 'pending_review'
                  ? 'bg-blue-100 text-blue-600'
                  : 'bg-gray-100 text-gray-600'
              }`}>
                {statusCounts.pending_review}
              </span>
            </button>
            <button
              onClick={() => {
                setStatusFilter('pending_manual_review')
                setCurrentPage(1)
              }}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                statusFilter === 'pending_manual_review'
                  ? 'border-purple-600 text-purple-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
              }`}
            >
              待人工复审
              <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${
                statusFilter === 'pending_manual_review'
                  ? 'bg-purple-100 text-purple-600'
                  : 'bg-gray-100 text-gray-600'
              }`}>
                {statusCounts.pending_manual_review}
              </span>
            </button>
            <button
              onClick={() => {
                setStatusFilter('pending_supplement')
                setCurrentPage(1)
              }}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                statusFilter === 'pending_supplement'
                  ? 'border-yellow-600 text-yellow-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
              }`}
            >
              待补充
              <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${
                statusFilter === 'pending_supplement'
                  ? 'bg-yellow-100 text-yellow-600'
                  : 'bg-gray-100 text-gray-600'
              }`}>
                {statusCounts.pending_supplement}
              </span>
            </button>
            <button
              onClick={() => {
                setStatusFilter('approved')
                setCurrentPage(1)
              }}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                statusFilter === 'approved'
                  ? 'border-green-600 text-green-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
              }`}
            >
              通过
              <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${
                statusFilter === 'approved'
                  ? 'bg-green-100 text-green-600'
                  : 'bg-gray-100 text-gray-600'
              }`}>
                {statusCounts.approved}
              </span>
            </button>
            <button
              onClick={() => {
                setStatusFilter('rejected')
                setCurrentPage(1)
              }}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                statusFilter === 'rejected'
                  ? 'border-red-600 text-red-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
              }`}
            >
              拒绝
              <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${
                statusFilter === 'rejected'
                  ? 'bg-red-100 text-red-600'
                  : 'bg-gray-100 text-gray-600'
              }`}>
                {statusCounts.rejected}
              </span>
            </button>
            <button
              onClick={() => {
                setStatusFilter('exception')
                setCurrentPage(1)
              }}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                statusFilter === 'exception'
                  ? 'border-orange-600 text-orange-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
              }`}
            >
              异常
              <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${
                statusFilter === 'exception'
                  ? 'bg-orange-100 text-orange-600'
                  : 'bg-gray-100 text-gray-600'
              }`}>
                {statusCounts.exception}
              </span>
            </button>
          </div>
        </div>

        {/* 搜索和筛选 */}
        <div className="p-4">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <Input
              placeholder="搜索发票代码、号码..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button variant="outline">
            <Filter size={18} className="mr-2" />
            高级筛选
          </Button>
        </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border overflow-x-auto">
        <Table className="min-w-max">
          <TableHeader>
            <TableRow>
              <TableHead className="w-[150px] whitespace-nowrap sticky left-0 bg-white z-30 shadow-[2px_0_4px_rgba(0,0,0,0.06)]">购方名称</TableHead>
              <TableHead className="w-[180px] whitespace-nowrap sticky left-[150px] bg-white z-30 shadow-[2px_0_4px_rgba(0,0,0,0.06)]">购方税号</TableHead>
              <TableHead className="w-[110px] whitespace-nowrap">发票代码</TableHead>
              <TableHead className="w-[110px] whitespace-nowrap">发票号码</TableHead>
              <TableHead className="w-[150px] whitespace-nowrap">销方名称</TableHead>
              <TableHead className="w-[180px] whitespace-nowrap">销方税号</TableHead>
              <TableHead className="w-[150px] whitespace-nowrap">项目名称</TableHead>
              <TableHead className="w-[130px] whitespace-nowrap">费用分类</TableHead>
              <TableHead className="w-[100px] whitespace-nowrap">开票日期</TableHead>
              <TableHead className="w-[100px] whitespace-nowrap">金额</TableHead>
              <TableHead className="w-[120px] whitespace-nowrap">命中规则</TableHead>
              <TableHead className="w-[110px] whitespace-nowrap">AI审核结果</TableHead>
              <TableHead className="w-[90px] whitespace-nowrap">初审人</TableHead>
              <TableHead className="w-[100px] whitespace-nowrap">初审状态</TableHead>
              <TableHead className="w-[90px] whitespace-nowrap">复审人</TableHead>
              <TableHead className="w-[100px] whitespace-nowrap sticky right-[120px] bg-white z-30 shadow-[-2px_0_4px_rgba(0,0,0,0.06)]">复审状态</TableHead>
              <TableHead className="w-[120px] whitespace-nowrap sticky right-0 bg-white z-30">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedInvoices.length === 0 ? (
              <TableRow>
                <TableCell colSpan={17} className="text-center py-12">
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center">
                      <UploadIcon className="text-gray-400" size={40} />
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-semibold text-gray-800">
                        {invoices.length === 0 ? '还没有发票数据' : '暂无符合条件的发票'}
                      </p>
                      <p className="text-gray-500 text-sm mt-2 max-w-md">
                        {invoices.length === 0 
                          ? '上传发票图片或文件，系统将自动进行OCR识别并提取发票信息' 
                          : '请尝试调整搜索关键词或筛选条件'}
                      </p>
                    </div>
                    {invoices.length === 0 && (
                      <Button onClick={() => navigate('/upload')} size="lg" className="mt-2">
                        <UploadIcon size={18} className="mr-2" />
                        立即上传发票
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              paginatedInvoices.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableCell className="font-medium w-[150px] sticky left-0 bg-white z-20 shadow-[2px_0_4px_rgba(0,0,0,0.06)]">{invoice.purchaserName || '-'}</TableCell>
                <TableCell className="text-sm w-[180px] sticky left-[150px] bg-white z-20 shadow-[2px_0_4px_rgba(0,0,0,0.06)]">{invoice.purchaserTaxId || '-'}</TableCell>
                <TableCell className="w-[110px]">{invoice.code || '-'}</TableCell>
                <TableCell className="w-[110px]">{invoice.number}</TableCell>
                <TableCell className="w-[150px]">{invoice.sellerName || '-'}</TableCell>
                <TableCell className="text-sm w-[180px]">{invoice.sellerTaxId || '-'}</TableCell>
                <TableCell 
                  className="w-[150px] max-w-[150px] truncate cursor-pointer hover:bg-blue-50 hover:text-blue-600 transition-colors" 
                  title={`${invoice.invoiceItems || invoice.category || '-'}\n\n点击添加到费用归类明细表`}
                  onClick={() => handleInvoiceContentClick(invoice.invoiceItems || invoice.category || '')}
                >
                  {invoice.invoiceItems || invoice.category || '-'}
                </TableCell>
                <TableCell className="w-[130px]">
                  {invoice.expenseCategory ? (
                    <Badge variant="outline" className="text-xs whitespace-nowrap">
                      {invoice.expenseCategory}
                    </Badge>
                  ) : (
                    <span className="text-xs text-gray-400">-</span>
                  )}
                </TableCell>
                <TableCell className="text-sm w-[100px] whitespace-nowrap">{invoice.issueDate}</TableCell>
                <TableCell className="font-medium w-[100px] whitespace-nowrap">{formatCurrency(invoice.amount)}</TableCell>
                <TableCell className="w-[120px]">
                  {(() => {
                    // 审核通过的发票不显示命中规则
                    if (invoice.status === 'approved') {
                      return <span className="text-xs text-gray-400">-</span>
                    }
                    
                    // 待补充和拒绝状态：显示命中规则
                    const isRejected = invoice.status === 'rejected'
                    const isPendingSupplement = invoice.status === 'pending_supplement'
                    const isFailedStatus = isRejected || isPendingSupplement
                    const displayRuleIds = isFailedStatus && invoice.triggeredRuleIds?.length 
                      ? invoice.triggeredRuleIds 
                      : invoice.matchedRuleIds
                    
                    if (displayRuleIds && displayRuleIds.length > 0) {
                      return (
                        <div className="flex flex-wrap gap-1">
                          {displayRuleIds.map(ruleId => {
                            const rule = auditRules.find(r => r.id === ruleId)
                            return rule ? (
                              <Badge 
                                key={ruleId} 
                                variant={isRejected ? "destructive" : "warning"}
                                className="text-xs"
                                title={`命中规则：${rule.name}`}
                              >
                                {rule.id}
                              </Badge>
                            ) : null
                          })}
                        </div>
                      )
                    }
                    return <span className="text-xs text-gray-400">-</span>
                  })()}
                </TableCell>
                <TableCell className="w-[110px]">
                  {invoice.status === 'pending_manual_review' && invoice.aiAuditResult ? (
                    <Badge variant={
                      invoice.aiAuditResult === 'approved' ? 'success' :
                      invoice.aiAuditResult === 'rejected' ? 'destructive' : 'warning'
                    }>
                      {invoice.aiAuditResult === 'approved' ? '通过' :
                       invoice.aiAuditResult === 'rejected' ? '拒绝' : '待补充'}
                    </Badge>
                  ) : (
                    <span className="text-xs text-gray-400">-</span>
                  )}
                </TableCell>
                <TableCell className="w-[90px]">
                  {invoice.firstReviewUserName || '-'}
                </TableCell>
                <TableCell className="w-[100px]">
                  {invoice.firstReviewStatus ? (
                    <Badge variant={
                      invoice.firstReviewStatus === 'approved' ? 'success' :
                      invoice.firstReviewStatus === 'rejected' ? 'destructive' : 'warning'
                    }>
                      {invoice.firstReviewStatus === 'approved' ? '通过' :
                       invoice.firstReviewStatus === 'rejected' ? '拒绝' : 
                       invoice.firstReviewStatus === 'pending_supplement' ? '待补充' : '待初审'}
                    </Badge>
                  ) : (
                    <span className="text-xs text-gray-400">-</span>
                  )}
                </TableCell>
                <TableCell className="w-[90px]">
                  {invoice.secondReviewUserName || '-'}
                </TableCell>
                <TableCell className="w-[100px] sticky right-[120px] bg-white z-20 shadow-[-2px_0_4px_rgba(0,0,0,0.06)]">
                  {invoice.secondReviewStatus ? (
                    <Badge variant={
                      invoice.secondReviewStatus === 'approved' ? 'success' :
                      invoice.secondReviewStatus === 'rejected' ? 'destructive' : 'warning'
                    }>
                      {invoice.secondReviewStatus === 'approved' ? '通过' :
                       invoice.secondReviewStatus === 'rejected' ? '拒绝' : '待补充'}
                    </Badge>
                  ) : (
                    <span className="text-xs text-gray-400">-</span>
                  )}
                </TableCell>
                <TableCell className="w-[120px] sticky right-0 bg-white z-20">
                  <div className="flex items-center gap-1 whitespace-nowrap">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleEdit(invoice)}
                      className="h-7 px-2 text-xs"
                    >
                      <Edit size={12} className="mr-0.5" />
                      编辑
                    </Button>
                    <Link to={`/invoices/${invoice.id}`}>
                      <Button variant="ghost" size="sm" className="h-7 px-2 text-xs">详情</Button>
                    </Link>
                  </div>
                </TableCell>
              </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* 分页 */}
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-600">
          共 {totalCount} 条记录，每页 {pageSize} 条，当前第 {currentPage}/{Math.ceil(totalCount / pageSize) || 1} 页
        </p>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            上一页
          </Button>
          {Array.from({ length: Math.ceil(totalCount / pageSize) || 1 }, (_, i) => i + 1).map(page => (
            <Button
              key={page}
              variant={currentPage === page ? 'default' : 'outline'}
              size="sm"
              onClick={() => setCurrentPage(page)}
            >
              {page}
            </Button>
          ))}
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setCurrentPage(p => Math.min(Math.ceil(totalCount / pageSize), p + 1))}
            disabled={currentPage >= Math.ceil(totalCount / pageSize)}
          >
            下一页
          </Button>
        </div>
      </div>

      {/* 编辑对话框 */}
      <InvoiceEditDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        invoice={editingInvoice}
        onSave={handleSaveEdit}
      />

      {/* 添加费用归类明细对话框 */}
      <AddExpenseMappingDialog
        isOpen={showExpenseMappingDialog}
        onClose={() => setShowExpenseMappingDialog(false)}
        invoiceContent={selectedInvoiceContent}
      />
    </div>
  )
}

export default InvoiceListPage
