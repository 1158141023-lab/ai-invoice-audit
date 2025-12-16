import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, RefreshCw, Download, Play, Pause, CheckCircle, XCircle, Clock, FileText, Database } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { useInvoiceStore } from '@/store/invoiceStore'
import type { InvoiceCollectionTask, TaskLog, CollectedInvoice } from '@/types/invoiceCollection'
import type { Invoice } from '@/types'

const InvoiceCollectionDetailPage = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const { addInvoices } = useInvoiceStore()
  
  // 从URL参数获取tab，默认为overview
  const tabParam = searchParams.get('tab') as 'overview' | 'logs' | 'invoices' | null
  const [activeTab, setActiveTab] = useState<'overview' | 'logs' | 'invoices'>(tabParam || 'overview')

  // 模拟任务数据
  const task: InvoiceCollectionTask = {
    id: id || '1',
    taskCode: 'TC20241201090000001',
    enterpriseId: 'ent001',
    enterpriseName: '北京某某科技有限公司',
    enterpriseTaxId: '91110108MA01234567',
    collectionType: 'input',
    startDate: '2024-12-01',
    endDate: '2024-12-31',
    status: 'running',
    totalCount: 156,
    successCount: 120,
    failedCount: 3,
    progress: 79,
    createdBy: '1',
    createdByName: '张三',
    createdAt: '2024-12-01 09:00:00',
    startedAt: '2024-12-01 09:05:00',
    remark: '年度发票归集任务',
  }

  // 模拟日志数据
  const logs: TaskLog[] = [
    {
      id: '1',
      taskId: task.id,
      logLevel: 'info',
      message: '任务开始执行',
      detail: '开始采集2024-12-01至2024-12-31期间的进项发票',
      createdAt: '2024-12-01 09:05:00',
    },
    {
      id: '2',
      taskId: task.id,
      logLevel: 'success',
      message: '成功采集100张发票',
      detail: '已完成64%',
      createdAt: '2024-12-01 09:15:00',
    },
    {
      id: '3',
      taskId: task.id,
      logLevel: 'error',
      message: '采集失败',
      detail: '发票号码12345678验证失败',
      createdAt: '2024-12-01 09:18:00',
    },
    {
      id: '4',
      taskId: task.id,
      logLevel: 'success',
      message: '成功采集20张发票',
      detail: '已完成79%',
      createdAt: '2024-12-01 09:25:00',
    },
  ]

  // 模拟已采集发票数据
  const collectedInvoices: CollectedInvoice[] = [
    {
      id: '1',
      taskId: task.id,
      invoiceCode: '044031900111',
      invoiceNumber: '12345678',
      invoiceType: '增值税电子普通发票',
      issueDate: '2024-12-15',
      amount: 10000,
      taxAmount: 1300,
      totalAmount: 11300,
      purchaserName: '北京某某科技有限公司',
      purchaserTaxId: '91110108MA01234567',
      sellerName: '上海某某供应商',
      sellerTaxId: '91310115MA87654321',
      pdfUrl: '/invoices/2024/12/invoice_044031900111_12345678.pdf',
      status: 'imported',
      collectedAt: '2024-12-01 09:10:00',
    },
    {
      id: '2',
      taskId: task.id,
      invoiceCode: '044031900111',
      invoiceNumber: '12345679',
      invoiceType: '增值税专用发票',
      issueDate: '2024-12-16',
      amount: 50000,
      taxAmount: 6500,
      totalAmount: 56500,
      purchaserName: '北京某某科技有限公司',
      purchaserTaxId: '91110108MA01234567',
      sellerName: '深圳某某公司',
      sellerTaxId: '91440300MA12345678',
      pdfUrl: '/invoices/2024/12/invoice_044031900111_12345679.pdf',
      status: 'imported',
      collectedAt: '2024-12-01 09:12:00',
    },
  ]

  const getStatusBadge = (status: typeof task.status) => {
    const config = {
      pending: { variant: 'default' as const, label: '待执行', icon: Clock },
      running: { variant: 'default' as const, label: '执行中', icon: RefreshCw },
      completed: { variant: 'success' as const, label: '已完成', icon: CheckCircle },
      failed: { variant: 'destructive' as const, label: '失败', icon: XCircle },
      cancelled: { variant: 'secondary' as const, label: '已取消', icon: XCircle },
    }
    return config[status]
  }

  const statusConfig = getStatusBadge(task.status)
  const StatusIcon = statusConfig.icon

  const formatCurrency = (amount: number) => {
    return `¥${amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  // 同步发票到发票列表
  const handleSyncToInvoiceList = () => {
    // 过滤出成功导入的发票
    const successInvoices = collectedInvoices.filter(inv => inv.status === 'imported')
    
    if (successInvoices.length === 0) {
      alert('没有可同步的发票数据')
      return
    }

    if (!window.confirm(`确定要将 ${successInvoices.length} 张成功采集的发票同步到发票列表吗？`)) {
      return
    }

    // 转换为Invoice格式
    const invoicesToAdd: Omit<Invoice, 'id'>[] = successInvoices.map(collected => ({
      code: collected.invoiceCode,
      number: collected.invoiceNumber,
      type: collected.invoiceType as any, // 类型映射
      issueDate: collected.issueDate,
      amount: collected.totalAmount,
      purchaserName: collected.purchaserName,
      purchaserTaxId: collected.purchaserTaxId,
      sellerName: collected.sellerName,
      sellerTaxId: collected.sellerTaxId,
      category: '采集导入',
      imageUrl: collected.pdfUrl,
      status: 'pending_review',
      uploadUserId: task.createdBy,
      uploadUserName: task.createdByName,
      uploadTime: collected.collectedAt,
    }))

    // 批量添加到发票列表
    addInvoices(invoicesToAdd)
    
    alert(`成功同步 ${successInvoices.length} 张发票到发票列表！`)
  }

  return (
    <div className="p-6 space-y-6">
      {/* 页面头部 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/invoice-collection')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回列表
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {task.enterpriseName} - {task.collectionType === 'input' ? '进项发票采集' : '销项发票采集'}
            </h1>
            <p className="text-gray-600 text-sm mt-1 font-mono">任务编号: {task.taskCode}</p>
          </div>
        </div>
        <div className="flex gap-2">
          {(task.status === 'completed' || task.status === 'running') && collectedInvoices.some(inv => inv.status === 'imported') && (
            <Button onClick={handleSyncToInvoiceList}>
              <Database size={18} className="mr-2" />
              同步到发票列表
            </Button>
          )}
          {task.status === 'running' && (
            <Button variant="outline">
              <Pause size={18} className="mr-2" />
              暂停任务
            </Button>
          )}
          {task.status === 'pending' && (
            <Button>
              <Play size={18} className="mr-2" />
              启动任务
            </Button>
          )}
          {task.status === 'completed' && (
            <Button variant="outline">
              <Download size={18} className="mr-2" />
              导出数据
            </Button>
          )}
          <Button variant="outline">
            <RefreshCw size={18} className="mr-2" />
            刷新
          </Button>
        </div>
      </div>

      {/* 任务概览卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="text-sm text-gray-600 mb-1">任务状态</div>
          <div className="flex items-center gap-2">
            <Badge variant={statusConfig.variant} className="text-base">
              <StatusIcon size={16} className="mr-1" />
              {statusConfig.label}
            </Badge>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-gray-600 mb-1">总票据数</div>
          <div className="text-2xl font-bold text-gray-900">
            {task.totalCount || 0}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-gray-600 mb-1">成功采集</div>
          <div className="text-2xl font-bold text-green-600">
            {task.successCount || 0}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-gray-600 mb-1">失败数量</div>
          <div className="text-2xl font-bold text-red-600">
            {task.failedCount || 0}
          </div>
        </Card>
      </div>

      {/* 进度条 */}
      {task.progress !== undefined && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">采集进度</span>
            <span className="text-sm font-medium text-blue-600">{task.progress}%</span>
          </div>
          <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all duration-500"
              style={{ width: `${task.progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
            <span>已采集 {task.successCount} 张</span>
            <span>剩余 {(task.totalCount || 0) - (task.successCount || 0)} 张</span>
          </div>
        </Card>
      )}

      {/* Tab 切换 */}
      <Card>
        <div className="border-b">
          <div className="flex items-center px-6">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'overview'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              任务详情
            </button>
            <button
              onClick={() => setActiveTab('logs')}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'logs'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              执行日志
              <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-gray-100">
                {logs.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('invoices')}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'invoices'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              采集明细
              <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-gray-100">
                {collectedInvoices.length}
              </span>
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* 任务详情 */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-700">企业名称</label>
                  <div className="mt-1 text-gray-900">{task.enterpriseName}</div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">纳税人识别号</label>
                  <div className="mt-1 text-gray-900">{task.enterpriseTaxId}</div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">票据类型</label>
                  <div className="mt-1">
                    <Badge variant="outline">
                      {task.collectionType === 'input' ? '进项发票' : '销项发票'}
                    </Badge>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">时间范围</label>
                  <div className="mt-1 text-gray-900">
                    {task.startDate} ~ {task.endDate}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">创建人</label>
                  <div className="mt-1 text-gray-900">{task.createdByName}</div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">创建时间</label>
                  <div className="mt-1 text-gray-900">{task.createdAt}</div>
                </div>
                {task.startedAt && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">开始时间</label>
                    <div className="mt-1 text-gray-900">{task.startedAt}</div>
                  </div>
                )}
                {task.completedAt && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">完成时间</label>
                    <div className="mt-1 text-gray-900">{task.completedAt}</div>
                  </div>
                )}
              </div>
              {task.remark && (
                <div>
                  <label className="text-sm font-medium text-gray-700">备注</label>
                  <div className="mt-1 text-gray-900 bg-gray-50 p-3 rounded-lg">
                    {task.remark}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 执行日志 */}
          {activeTab === 'logs' && (
            <div className="space-y-3">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className={`p-4 rounded-lg border ${
                    log.logLevel === 'error'
                      ? 'bg-red-50 border-red-200'
                      : log.logLevel === 'success'
                      ? 'bg-green-50 border-green-200'
                      : log.logLevel === 'warn'
                      ? 'bg-yellow-50 border-yellow-200'
                      : 'bg-blue-50 border-blue-200'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`text-xs font-medium uppercase ${
                            log.logLevel === 'error'
                              ? 'text-red-700'
                              : log.logLevel === 'success'
                              ? 'text-green-700'
                              : log.logLevel === 'warn'
                              ? 'text-yellow-700'
                              : 'text-blue-700'
                          }`}
                        >
                          {log.logLevel}
                        </span>
                        <span className="text-xs text-gray-500">{log.createdAt}</span>
                      </div>
                      <div className="text-sm font-medium text-gray-900">{log.message}</div>
                      {log.detail && (
                        <div className="text-sm text-gray-600 mt-1">{log.detail}</div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 采集明细 */}
          {activeTab === 'invoices' && (
            <div className="overflow-x-auto">
              <Table className="min-w-[1710px]">
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[110px]">发票代码</TableHead>
                    <TableHead className="w-[90px]">发票号码</TableHead>
                    <TableHead className="w-[140px]">发票类型</TableHead>
                    <TableHead className="w-[100px]">开票日期</TableHead>
                    <TableHead className="w-[100px] text-right">金额</TableHead>
                    <TableHead className="w-[90px] text-right">税额</TableHead>
                    <TableHead className="w-[110px] text-right">价税合计</TableHead>
                    <TableHead className="w-[160px]">购买方</TableHead>
                    <TableHead className="w-[150px]">购买方税号</TableHead>
                    <TableHead className="w-[160px]">销售方</TableHead>
                    <TableHead className="w-[150px]">销售方税号</TableHead>
                    <TableHead className="w-[80px]">发票状态</TableHead>
                    <TableHead className="w-[140px]">采集时间</TableHead>
                    <TableHead className="w-[90px]">发票查看</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {collectedInvoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-mono text-xs">{invoice.invoiceCode}</TableCell>
                      <TableCell className="font-mono text-xs">{invoice.invoiceNumber}</TableCell>
                      <TableCell className="text-sm truncate max-w-[140px]" title={invoice.invoiceType}>
                        {invoice.invoiceType}
                      </TableCell>
                      <TableCell className="text-sm whitespace-nowrap">{invoice.issueDate}</TableCell>
                      <TableCell className="text-sm font-medium whitespace-nowrap text-right">
                        {formatCurrency(invoice.amount)}
                      </TableCell>
                      <TableCell className="text-sm whitespace-nowrap text-right">
                        {formatCurrency(invoice.taxAmount)}
                      </TableCell>
                      <TableCell className="text-sm font-medium whitespace-nowrap text-right">
                        {formatCurrency(invoice.totalAmount)}
                      </TableCell>
                      <TableCell className="text-sm truncate max-w-[160px]" title={invoice.purchaserName}>
                        {invoice.purchaserName}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-gray-600">{invoice.purchaserTaxId}</TableCell>
                      <TableCell className="text-sm truncate max-w-[160px]" title={invoice.sellerName}>
                        {invoice.sellerName}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-gray-600">{invoice.sellerTaxId}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            invoice.status === 'imported'
                              ? 'success'
                              : invoice.status === 'failed'
                              ? 'destructive'
                              : 'default'
                          }
                        >
                          {invoice.status === 'imported'
                            ? '已导入'
                            : invoice.status === 'failed'
                            ? '失败'
                            : '待处理'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-gray-600 whitespace-nowrap">
                        {invoice.collectedAt}
                      </TableCell>
                      <TableCell>
                        {invoice.pdfUrl ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => window.open(invoice.pdfUrl, '_blank')}
                            title="查看PDF发票"
                          >
                            <FileText size={16} className="mr-1" />
                            查看
                          </Button>
                        ) : (
                          <span className="text-xs text-gray-400">-</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}

export default InvoiceCollectionDetailPage
