import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, RefreshCw, Play, Pause, Eye, Download, Bot } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import InvoiceCollectionDialog from '@/components/InvoiceCollectionDialog'
import ETaxRpaDialog from '@/components/ETaxRpaDialog'
import type { InvoiceCollectionTask, CollectionTaskStatus, Enterprise } from '@/types/invoiceCollection'

// 模拟企业数据（用于创建任务时查找企业信息）
const mockEnterprises: Enterprise[] = [
  {
    id: 'ent001',
    name: '北京某某科技有限公司',
    taxId: '91110108MA01234567',
    organization: '华北区',
    entity: '科技公司',
    status: 'active',
    industryType: '软件和信息技术服务业',
    createdAt: '2024-01-01',
  },
  {
    id: 'ent002',
    name: '上海某某贸易有限公司',
    taxId: '91310115MA01234568',
    organization: '华东区',
    entity: '贸易公司',
    status: 'active',
    industryType: '批发业',
    createdAt: '2024-01-15',
  },
  {
    id: 'ent003',
    name: '广州某某制造有限公司',
    taxId: '91440101MA01234569',
    organization: '华南区',
    entity: '制造企业',
    status: 'active',
    industryType: '通用设备制造业',
    createdAt: '2024-02-01',
  },
  {
    id: 'ent004',
    name: '深圳某某电子有限公司',
    taxId: '91440300MA01234570',
    organization: '华南区',
    entity: '制造企业',
    status: 'active',
    industryType: '计算机、通信和其他电子设备制造业',
    createdAt: '2024-02-15',
  },
  {
    id: 'ent005',
    name: '杭州某某网络科技有限公司',
    taxId: '91330100MA01234571',
    organization: '华东区',
    entity: '科技公司',
    status: 'active',
    industryType: '互联网和相关服务',
    createdAt: '2024-03-01',
  },
  {
    id: 'ent006',
    name: '成都某某商贸有限公司',
    taxId: '91510100MA01234572',
    organization: '西南区',
    entity: '贸易公司',
    status: 'active',
    industryType: '零售业',
    createdAt: '2024-03-15',
  },
  {
    id: 'ent007',
    name: '武汉某某实业有限公司',
    taxId: '91420100MA01234573',
    organization: '华中区',
    entity: '制造企业',
    status: 'active',
    industryType: '化学原料和化学制品制造业',
    createdAt: '2024-04-01',
  },
  {
    id: 'ent008',
    name: '天津某某物流有限公司',
    taxId: '91120100MA01234574',
    organization: '华北区',
    entity: '服务企业',
    status: 'active',
    industryType: '道路运输业',
    createdAt: '2024-04-15',
  },
]

// 模拟任务数据
const mockTasks: InvoiceCollectionTask[] = [
  {
    id: '1',
    taskCode: 'TC20241201090000001',
    enterpriseId: 'ent001',
    enterpriseName: '北京某某科技有限公司',
    enterpriseTaxId: '91110108MA01234567',
    collectionType: 'input',
    startDate: '2024-12-01',
    endDate: '2024-12-31',
    status: 'completed',
    totalCount: 156,
    successCount: 154,
    failedCount: 2,
    progress: 100,
    createdBy: '1',
    createdByName: '张三',
    createdAt: '2024-12-01 09:00:00',
    startedAt: '2024-12-01 09:05:00',
    completedAt: '2024-12-01 10:30:00',
  },
  {
    id: '2',
    taskCode: 'TC20241130140000002',
    enterpriseId: 'ent001',
    enterpriseName: '北京某某科技有限公司',
    enterpriseTaxId: '91110108MA01234567',
    collectionType: 'input',
    startDate: '2024-11-01',
    endDate: '2024-11-30',
    status: 'running',
    totalCount: 120,
    successCount: 85,
    failedCount: 0,
    progress: 71,
    createdBy: '1',
    createdByName: '张三',
    createdAt: '2024-11-30 14:00:00',
    startedAt: '2024-11-30 14:05:00',
  },
  {
    id: '3',
    taskCode: 'TC20241203100000003',
    enterpriseId: 'ent002',
    enterpriseName: '上海某某贸易有限公司',
    enterpriseTaxId: '91310115MA01234568',
    collectionType: 'input',
    startDate: '2024-10-01',
    endDate: '2024-12-31',
    status: 'pending',
    createdBy: '2',
    createdByName: '李四',
    createdAt: '2024-12-03 10:00:00',
  },
  {
    id: '4',
    taskCode: 'TC20241204150000004',
    enterpriseId: 'ent003',
    enterpriseName: '广州某某制造有限公司',
    enterpriseTaxId: '91440101MA01234569',
    collectionType: 'output',
    startDate: '2024-11-01',
    endDate: '2024-11-30',
    status: 'failed',
    totalCount: 80,
    successCount: 45,
    failedCount: 35,
    progress: 56,
    createdBy: '1',
    createdByName: '张三',
    createdAt: '2024-12-04 15:00:00',
    startedAt: '2024-12-04 15:05:00',
    completedAt: '2024-12-04 16:30:00',
    errorMessage: '网络连接超时，部分发票采集失败',
  },
]

const InvoiceCollectionPage = () => {
  const navigate = useNavigate()
  const [tasks, setTasks] = useState<InvoiceCollectionTask[]>(mockTasks)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<CollectionTaskStatus | 'all'>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [rpaDialogOpen, setRpaDialogOpen] = useState(false)
  const pageSize = 10

  // 状态统计
  const statusCounts = {
    all: tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    running: tasks.filter(t => t.status === 'running').length,
    completed: tasks.filter(t => t.status === 'completed').length,
    failed: tasks.filter(t => t.status === 'failed').length,
    cancelled: tasks.filter(t => t.status === 'cancelled').length,
  }

  // 筛选和分页
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = searchTerm === '' ||
      task.taskCode.includes(searchTerm) ||
      task.enterpriseName.includes(searchTerm) ||
      task.enterpriseTaxId.includes(searchTerm)
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const totalCount = filteredTasks.length
  const paginatedTasks = filteredTasks.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  // 获取状态显示
  const getStatusBadge = (status: CollectionTaskStatus) => {
    const config = {
      pending: { variant: 'default' as const, label: '待执行' },
      running: { variant: 'default' as const, label: '执行中' },
      completed: { variant: 'success' as const, label: '已完成' },
      failed: { variant: 'destructive' as const, label: '失败' },
      cancelled: { variant: 'secondary' as const, label: '已取消' },
    }
    return config[status]
  }

  // 处理操作
  const handleStart = (taskId: string) => {
    console.log('启动任务:', taskId)
    // TODO: 实现启动任务逻辑
  }

  const handleCancel = (taskId: string) => {
    if (window.confirm('确定要取消该任务吗？')) {
      console.log('取消任务:', taskId)
      // TODO: 实现取消任务逻辑
    }
  }

  const handleViewDetail = (taskId: string) => {
    navigate(`/invoice-collection/${taskId}`)
  }

  const handleViewInvoices = (taskId: string) => {
    // 跳转到详情页的发票明细tab
    navigate(`/invoice-collection/${taskId}?tab=invoices`)
  }

  const handleRetry = (taskId: string) => {
    const failedTask = tasks.find(t => t.id === taskId)
    if (!failedTask) return

    if (window.confirm(`确定要为"${failedTask.enterpriseName}"重新发起采集任务吗？`)) {
      // 生成新的任务编号
      const now = new Date()
      const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '')
      const timeStr = now.toTimeString().slice(0, 8).replace(/:/g, '')
      const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
      const newTaskCode = `TC${dateStr}${timeStr}${randomNum}`

      // 创建新任务，复用失败任务的企业信息和时间范围
      const newTask: InvoiceCollectionTask = {
        id: `retry-${Date.now()}`,
        taskCode: newTaskCode,
        enterpriseId: failedTask.enterpriseId,
        enterpriseName: failedTask.enterpriseName,
        enterpriseTaxId: failedTask.enterpriseTaxId,
        collectionType: failedTask.collectionType,
        startDate: failedTask.startDate,
        endDate: failedTask.endDate,
        status: 'pending',
        totalCount: 0,
        successCount: 0,
        failedCount: 0,
        progress: 0,
        createdBy: '1',
        createdByName: '当前用户',
        createdAt: new Date().toLocaleString('zh-CN', { 
          year: 'numeric', 
          month: '2-digit', 
          day: '2-digit', 
          hour: '2-digit', 
          minute: '2-digit', 
          second: '2-digit',
          hour12: false 
        }).replace(/\//g, '-'),
      }

      // 添加到列表顶部
      setTasks([newTask, ...tasks])
      console.log(`已为任务${failedTask.taskCode}重新生成采集任务:`, newTask)
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">发票归集</h1>
          <p className="text-gray-600 mt-1">发起进项发票采集任务，查询和管理任务进程</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setRpaDialogOpen(true)} variant="outline">
            <Bot size={18} className="mr-2" />
            RPA 自动采集
          </Button>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus size={18} className="mr-2" />
            新建采集任务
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
                setStatusFilter('pending')
                setCurrentPage(1)
              }}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                statusFilter === 'pending'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
              }`}
            >
              待执行
              <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${
                statusFilter === 'pending'
                  ? 'bg-blue-100 text-blue-600'
                  : 'bg-gray-100 text-gray-600'
              }`}>
                {statusCounts.pending}
              </span>
            </button>
            <button
              onClick={() => {
                setStatusFilter('running')
                setCurrentPage(1)
              }}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                statusFilter === 'running'
                  ? 'border-green-600 text-green-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
              }`}
            >
              执行中
              <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${
                statusFilter === 'running'
                  ? 'bg-green-100 text-green-600'
                  : 'bg-gray-100 text-gray-600'
              }`}>
                {statusCounts.running}
              </span>
            </button>
            <button
              onClick={() => {
                setStatusFilter('completed')
                setCurrentPage(1)
              }}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                statusFilter === 'completed'
                  ? 'border-green-600 text-green-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
              }`}
            >
              已完成
              <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${
                statusFilter === 'completed'
                  ? 'bg-green-100 text-green-600'
                  : 'bg-gray-100 text-gray-600'
              }`}>
                {statusCounts.completed}
              </span>
            </button>
            <button
              onClick={() => {
                setStatusFilter('failed')
                setCurrentPage(1)
              }}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                statusFilter === 'failed'
                  ? 'border-red-600 text-red-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
              }`}
            >
              失败
              <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${
                statusFilter === 'failed'
                  ? 'bg-red-100 text-red-600'
                  : 'bg-gray-100 text-gray-600'
              }`}>
                {statusCounts.failed}
              </span>
            </button>
          </div>
        </div>

        {/* 搜索栏 */}
        <div className="p-4">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <Input
                placeholder="搜索任务名称、企业名称、税号..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline">
              <RefreshCw size={18} className="mr-2" />
              刷新
            </Button>
          </div>
        </div>
      </div>

      {/* 任务列表 */}
      <div className="bg-white rounded-lg border overflow-x-auto">
        <Table className="w-auto table-auto text-sm">
          <TableHeader>
            <TableRow>
              <TableHead className="px-2 py-2 whitespace-nowrap">任务编号</TableHead>
              <TableHead className="px-2 py-2 whitespace-nowrap">企业名称</TableHead>
              <TableHead className="px-2 py-2 whitespace-nowrap">税号</TableHead>
              <TableHead className="px-2 py-2 whitespace-nowrap">类型</TableHead>
              <TableHead className="px-2 py-2 whitespace-nowrap">时间范围</TableHead>
              <TableHead className="px-2 py-2 whitespace-nowrap">发票数</TableHead>
              <TableHead className="px-2 py-2 text-right whitespace-nowrap">处理数</TableHead>
              <TableHead className="px-2 py-2 text-right whitespace-nowrap">成功数</TableHead>
              <TableHead className="px-2 py-2 text-right whitespace-nowrap">失败数</TableHead>
              <TableHead className="px-2 py-2 whitespace-nowrap">状态</TableHead>
              <TableHead className="px-2 py-2 whitespace-nowrap">创建人</TableHead>
              <TableHead className="px-2 py-2 whitespace-nowrap">创建时间</TableHead>
              <TableHead className="px-2 py-2 whitespace-nowrap">完成时间</TableHead>
              <TableHead className="px-2 py-2 whitespace-nowrap">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedTasks.length === 0 ? (
              <TableRow>
                <TableCell colSpan={14} className="text-center py-12">
                  <div className="text-gray-500">
                    {tasks.length === 0 ? '暂无采集任务，点击"新建采集任务"开始' : '暂无符合条件的任务'}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              paginatedTasks.map((task) => (
                <TableRow key={task.id}>
                  <TableCell className="px-2 py-2 font-medium font-mono text-xs whitespace-nowrap">{task.taskCode}</TableCell>
                  <TableCell className="px-2 py-2 max-w-[180px] truncate" title={task.enterpriseName}>{task.enterpriseName}</TableCell>
                  <TableCell className="px-2 py-2 text-xs text-gray-600 font-mono whitespace-nowrap">{task.enterpriseTaxId}</TableCell>
                  <TableCell className="px-2 py-2 whitespace-nowrap">
                    <Badge variant="outline" className="text-xs">
                      {task.collectionType === 'input' ? '进项' : '销项'}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-2 py-2 text-xs whitespace-nowrap">
                    {task.startDate} ~ {task.endDate}
                  </TableCell>
                  <TableCell className="px-2 py-2 text-center whitespace-nowrap">
                    {task.totalCount !== undefined ? (
                      <button
                        onClick={() => handleViewInvoices(task.id)}
                        className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline cursor-pointer transition-colors"
                        title="点击查看发票明细"
                      >
                        {task.totalCount}
                      </button>
                    ) : (
                      <span className="text-xs text-gray-400">-</span>
                    )}
                  </TableCell>
                  <TableCell className="px-2 py-2 text-right whitespace-nowrap">
                    {task.totalCount !== undefined ? (
                      <span className="text-xs font-medium">{task.totalCount}</span>
                    ) : (
                      <span className="text-xs text-gray-400">-</span>
                    )}
                  </TableCell>
                  <TableCell className="px-2 py-2 text-right whitespace-nowrap">
                    {task.successCount !== undefined ? (
                      <span className="text-xs font-medium text-green-600">{task.successCount}</span>
                    ) : (
                      <span className="text-xs text-gray-400">-</span>
                    )}
                  </TableCell>
                  <TableCell className="px-2 py-2 text-right whitespace-nowrap">
                    {task.failedCount !== undefined ? (
                      <span className="text-xs font-medium text-red-600">{task.failedCount}</span>
                    ) : (
                      <span className="text-xs text-gray-400">-</span>
                    )}
                  </TableCell>
                  <TableCell className="px-2 py-2 whitespace-nowrap">
                    <Badge variant={getStatusBadge(task.status).variant} className="text-xs">
                      {getStatusBadge(task.status).label}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-2 py-2 text-xs whitespace-nowrap">{task.createdByName}</TableCell>
                  <TableCell className="px-2 py-2 text-xs text-gray-600 whitespace-nowrap">
                    {task.createdAt}
                  </TableCell>
                  <TableCell className="px-2 py-2 text-xs whitespace-nowrap">
                    {task.status === 'completed' && task.completedAt ? (
                      <span className="text-green-600 font-medium">{task.completedAt}</span>
                    ) : (
                      <span className="text-xs text-gray-400">-</span>
                    )}
                  </TableCell>
                  <TableCell className="px-2 py-2 whitespace-nowrap">
                    <div className="flex gap-0.5">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleViewDetail(task.id)}
                        title="查看详情"
                      >
                        <Eye size={16} />
                      </Button>
                      {task.status === 'pending' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleStart(task.id)}
                          title="启动任务"
                          className="text-green-600 hover:text-green-700"
                        >
                          <Play size={16} />
                        </Button>
                      )}
                      {task.status === 'running' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCancel(task.id)}
                          title="取消任务"
                          className="text-orange-600 hover:text-orange-700"
                        >
                          <Pause size={16} />
                        </Button>
                      )}
                      {task.status === 'completed' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          title="导出数据"
                          className="text-blue-600 hover:text-blue-700"
                        >
                          <Download size={16} />
                        </Button>
                      )}
                      {task.status === 'failed' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRetry(task.id)}
                          title="重新发起采集"
                          className="text-green-600 hover:text-green-700"
                        >
                          <RefreshCw size={16} />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* 分页 */}
      {totalCount > 0 && (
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
      )}

      {/* 新建任务弹窗 */}
      <InvoiceCollectionDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSuccess={(createdTasks) => {
          // 将新创建的任务添加到列表顶部
          const newTasks = createdTasks.map((task, index) => ({
            id: `new-${Date.now()}-${index}`,
            taskCode: task.taskCode,
            enterpriseId: task.enterpriseId,
            enterpriseName: mockEnterprises.find(e => e.id === task.enterpriseId)?.name || '未知企业',
            enterpriseTaxId: mockEnterprises.find(e => e.id === task.enterpriseId)?.taxId || '',
            collectionType: task.collectionType,
            startDate: task.startDate,
            endDate: task.endDate,
            status: 'pending' as const,
            totalCount: 0,
            successCount: 0,
            failedCount: 0,
            progress: 0,
            createdBy: '1',
            createdByName: '当前用户',
            createdAt: new Date().toLocaleString('zh-CN', { 
              year: 'numeric', 
              month: '2-digit', 
              day: '2-digit', 
              hour: '2-digit', 
              minute: '2-digit', 
              second: '2-digit',
              hour12: false 
            }).replace(/\//g, '-'),
          }))
          
          setTasks([...newTasks, ...tasks])
          console.log(`成功创建${newTasks.length}个采集任务`)
        }}
      />

      {/* RPA 自动采集弹窗 */}
      <ETaxRpaDialog
        open={rpaDialogOpen}
        onOpenChange={setRpaDialogOpen}
        onTaskCreated={(taskId) => {
          console.log('RPA任务已创建:', taskId)
          // TODO: 可以在这里添加到任务列表或跳转到任务详情页
        }}
      />
    </div>
  )
}

export default InvoiceCollectionPage
