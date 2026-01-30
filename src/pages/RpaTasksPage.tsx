import { useState, useEffect } from 'react'
import { Plus, Search, Pause, Play, RotateCcw, Send, Trash2, Eye, ChevronDown, ChevronUp } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card } from '@/components/ui/Card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/Dialog'
import { api } from '@/lib/api'

interface RpaTask {
  id: string
  task_no: string
  account_id: string
  account_name: string
  platform_name: string
  system_type: '工商' | '税务'
  task_type: string
  task_name: string
  task_status: '待执行' | '执行中' | '已暂停' | '已完成' | '失败' | '已取消'
  priority: number
  params: string
  result: string
  error_message: string
  retry_count: number
  scheduled_time: string
  start_time: string
  end_time: string
  callback_url: string
  callback_status: '未回调' | '回调成功' | '回调失败'
  callback_time: string
  remark: string
  created_at: string
}

interface RpaAccount {
  id: string
  account_name: string
  system_type: '工商' | '税务'
  platform_name: string
}

interface TaskStats {
  total: number
  pending: number
  running: number
  paused: number
  completed: number
  failed: number
  cancelled: number
}

const taskTypeOptions = {
  '工商': ['个体户注册'],
  '税务': ['开票', '增值税申报', '财务报表申报', '增值税缴款凭证获取', '完税证明开具', '增值税申报表下载']
}

const RpaTasksPage = () => {
  const [tasks, setTasks] = useState<RpaTask[]>([])
  const [accounts, setAccounts] = useState<RpaAccount[]>([])
  const [stats, setStats] = useState<TaskStats | null>(null)
  const [loading, setLoading] = useState(false)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [systemTypeFilter, setSystemTypeFilter] = useState('')
  const [taskTypeFilter, setTaskTypeFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [accountFilter, setAccountFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [total, setTotal] = useState(0)
  const pageSize = 10

  // 弹窗状态
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [selectedTask, setSelectedTask] = useState<RpaTask | null>(null)
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set())
  const [formData, setFormData] = useState({
    accountId: '',
    systemType: '税务' as '工商' | '税务',
    taskType: '',
    taskName: '',
    priority: 0,
    params: '',
    scheduledTime: '',
    callbackUrl: '',
    remark: ''
  })

  useEffect(() => {
    fetchTasks()
    fetchAccounts()
    fetchStats()
  }, [currentPage, searchKeyword, systemTypeFilter, taskTypeFilter, statusFilter, accountFilter])

  const fetchTasks = async () => {
    setLoading(true)
    try {
      const response = await api.rpaTasks.list({
        page: currentPage,
        pageSize,
        keyword: searchKeyword,
        systemType: systemTypeFilter,
        taskType: taskTypeFilter,
        taskStatus: statusFilter,
        accountId: accountFilter
      })
      setTasks(response.data || [])
      setTotal(response.pagination?.total || 0)
    } catch (error) {
      console.error('获取数据失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchAccounts = async () => {
    try {
      const response = await api.rpaAccounts.list({ pageSize: 100 })
      setAccounts(response.data || [])
    } catch (error) {
      console.error('获取账号列表失败:', error)
    }
  }

  const fetchStats = async () => {
    try {
      const response = await api.rpaTasks.getStats()
      setStats(response.data)
    } catch (error) {
      console.error('获取统计数据失败:', error)
    }
  }

  const handleSearch = () => {
    setCurrentPage(1)
    fetchTasks()
  }

  const handleAdd = () => {
    setFormData({
      accountId: '',
      systemType: '税务',
      taskType: '',
      taskName: '',
      priority: 0,
      params: '',
      scheduledTime: '',
      callbackUrl: '',
      remark: ''
    })
    setIsFormOpen(true)
  }

  const handleViewDetail = async (id: string) => {
    try {
      const response = await api.rpaTasks.get(id)
      setSelectedTask(response.data)
      setIsDetailOpen(true)
    } catch (error) {
      console.error('获取详情失败:', error)
      alert('获取详情失败')
    }
  }

  const handlePause = async (id: string) => {
    try {
      await api.rpaTasks.pause(id)
      alert('任务已暂停')
      fetchTasks()
      fetchStats()
    } catch (error: any) {
      alert(error.message || '操作失败')
    }
  }

  const handleResume = async (id: string) => {
    try {
      await api.rpaTasks.resume(id)
      alert('任务已恢复')
      fetchTasks()
      fetchStats()
    } catch (error: any) {
      alert(error.message || '操作失败')
    }
  }

  const handleRetry = async (id: string) => {
    try {
      await api.rpaTasks.retry(id)
      alert('任务已重新加入队列')
      fetchTasks()
      fetchStats()
    } catch (error: any) {
      alert(error.message || '操作失败')
    }
  }

  const handleCallback = async (id: string) => {
    try {
      const response = await api.rpaTasks.callback(id)
      alert(response.message)
      fetchTasks()
    } catch (error: any) {
      alert(error.message || '回调失败')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除该任务吗？')) return
    try {
      await api.rpaTasks.delete(id)
      alert('删除成功')
      fetchTasks()
      fetchStats()
    } catch (error) {
      console.error('删除失败:', error)
      alert('删除失败')
    }
  }

  const handleSubmit = async () => {
    if (!formData.accountId || !formData.taskType || !formData.taskName) {
      alert('请填写必填项')
      return
    }

    try {
      await api.rpaTasks.create({
        ...formData,
        params: formData.params ? JSON.parse(formData.params) : null
      })
      alert('创建成功')
      setIsFormOpen(false)
      fetchTasks()
      fetchStats()
    } catch (error: any) {
      console.error('操作失败:', error)
      alert(error.message || '操作失败')
    }
  }

  const toggleRowExpand = (id: string) => {
    const newExpanded = new Set(expandedRows)
    if (newExpanded.has(id)) {
      newExpanded.delete(id)
    } else {
      newExpanded.add(id)
    }
    setExpandedRows(newExpanded)
  }

  const getStatusBadge = (status: string) => {
    const styles: { [key: string]: string } = {
      '待执行': 'bg-gray-100 text-gray-800',
      '执行中': 'bg-blue-100 text-blue-800',
      '已暂停': 'bg-yellow-100 text-yellow-800',
      '已完成': 'bg-green-100 text-green-800',
      '失败': 'bg-red-100 text-red-800',
      '已取消': 'bg-gray-100 text-gray-500'
    }
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status] || styles['待执行']}`}>
        {status}
      </span>
    )
  }

  const getCallbackBadge = (status: string) => {
    const styles: { [key: string]: string } = {
      '未回调': 'bg-gray-100 text-gray-600',
      '回调成功': 'bg-green-100 text-green-800',
      '回调失败': 'bg-red-100 text-red-800'
    }
    return (
      <span className={`px-2 py-1 rounded text-xs font-medium ${styles[status] || styles['未回调']}`}>
        {status}
      </span>
    )
  }

  const formatDateTime = (dateStr: string | null) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleString('zh-CN')
  }

  const totalPages = Math.ceil(total / pageSize)

  // 根据选择的系统类型获取任务类型选项
  const getTaskTypeOptions = () => {
    if (formData.systemType) {
      return taskTypeOptions[formData.systemType] || []
    }
    return []
  }

  // 根据选择的账号自动设置系统类型
  const handleAccountChange = (accountId: string) => {
    const account = accounts.find(a => a.id === accountId)
    if (account) {
      setFormData({
        ...formData,
        accountId,
        systemType: account.system_type,
        taskType: ''
      })
    } else {
      setFormData({ ...formData, accountId })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">RPA 任务管理</h1>
          <p className="text-gray-600 mt-1">管理工商、税务RPA自动化任务</p>
        </div>
        <Button onClick={handleAdd} className="bg-blue-600 hover:bg-blue-700">
          <Plus size={18} className="mr-2" />
          新增任务
        </Button>
      </div>

      {/* 统计卡片 */}
      {stats && (
        <div className="grid grid-cols-7 gap-4">
          <Card className="p-4 text-center">
            <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
            <div className="text-sm text-gray-500">全部任务</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-2xl font-bold text-gray-600">{stats.pending}</div>
            <div className="text-sm text-gray-500">待执行</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.running}</div>
            <div className="text-sm text-gray-500">执行中</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-2xl font-bold text-yellow-600">{stats.paused}</div>
            <div className="text-sm text-gray-500">已暂停</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
            <div className="text-sm text-gray-500">已完成</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-2xl font-bold text-red-600">{stats.failed}</div>
            <div className="text-sm text-gray-500">失败</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-2xl font-bold text-gray-400">{stats.cancelled}</div>
            <div className="text-sm text-gray-500">已取消</div>
          </Card>
        </div>
      )}

      {/* 搜索和筛选 */}
      <Card className="p-4">
        <div className="flex flex-wrap gap-3">
          <div className="flex-1 min-w-[200px] relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="搜索任务单号、任务名称..."
              className="w-full h-10 pl-10 pr-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <select
            className="h-10 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={systemTypeFilter}
            onChange={(e) => {
              setSystemTypeFilter(e.target.value)
              setTaskTypeFilter('')
            }}
          >
            <option value="">全部系统</option>
            <option value="工商">工商</option>
            <option value="税务">税务</option>
          </select>
          <select
            className="h-10 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={taskTypeFilter}
            onChange={(e) => setTaskTypeFilter(e.target.value)}
          >
            <option value="">全部任务类型</option>
            {systemTypeFilter ? (
              taskTypeOptions[systemTypeFilter as '工商' | '税务']?.map(type => (
                <option key={type} value={type}>{type}</option>
              ))
            ) : (
              <>
                <optgroup label="工商">
                  {taskTypeOptions['工商'].map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </optgroup>
                <optgroup label="税务">
                  {taskTypeOptions['税务'].map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </optgroup>
              </>
            )}
          </select>
          <select
            className="h-10 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">全部状态</option>
            <option value="待执行">待执行</option>
            <option value="执行中">执行中</option>
            <option value="已暂停">已暂停</option>
            <option value="已完成">已完成</option>
            <option value="失败">失败</option>
            <option value="已取消">已取消</option>
          </select>
          <select
            className="h-10 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 max-w-[200px]"
            value={accountFilter}
            onChange={(e) => setAccountFilter(e.target.value)}
          >
            <option value="">全部账号</option>
            {accounts.map(account => (
              <option key={account.id} value={account.id}>
                {account.account_name} ({account.system_type})
              </option>
            ))}
          </select>
          <Button onClick={handleSearch}>
            <Search size={18} className="mr-2" />
            搜索
          </Button>
        </div>
      </Card>

      {/* 数据表格 */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-8"></TableHead>
              <TableHead className="w-36 whitespace-nowrap">任务单号</TableHead>
              <TableHead className="w-28 whitespace-nowrap">系统类型</TableHead>
              <TableHead className="w-36 whitespace-nowrap">任务类型</TableHead>
              <TableHead className="w-40 whitespace-nowrap">关联账号</TableHead>
              <TableHead className="w-24 whitespace-nowrap">任务状态</TableHead>
              <TableHead className="w-24 whitespace-nowrap">回调状态</TableHead>
              <TableHead className="w-40 whitespace-nowrap">创建时间</TableHead>
              <TableHead className="w-48 whitespace-nowrap">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-8 text-gray-500">
                  加载中...
                </TableCell>
              </TableRow>
            ) : tasks.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-8 text-gray-500">
                  暂无数据
                </TableCell>
              </TableRow>
            ) : (
              tasks.map((item) => (
                <>
                  <TableRow key={item.id} className="hover:bg-gray-50">
                    <TableCell>
                      <button
                        onClick={() => toggleRowExpand(item.id)}
                        className="p-1 hover:bg-gray-200 rounded"
                      >
                        {expandedRows.has(item.id) ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </button>
                    </TableCell>
                    <TableCell className="font-mono text-sm">{item.task_no}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        item.system_type === '税务' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
                      }`}>
                        {item.system_type}
                      </span>
                    </TableCell>
                    <TableCell>{item.task_type}</TableCell>
                    <TableCell>
                      <div className="text-sm">{item.account_name}</div>
                      <div className="text-xs text-gray-500">{item.platform_name}</div>
                    </TableCell>
                    <TableCell>{getStatusBadge(item.task_status)}</TableCell>
                    <TableCell>{getCallbackBadge(item.callback_status)}</TableCell>
                    <TableCell className="text-sm text-gray-500">
                      {formatDateTime(item.created_at)}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1 flex-wrap">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewDetail(item.id)}
                          className="h-7 px-2"
                        >
                          <Eye size={14} />
                        </Button>
                        {['待执行', '执行中'].includes(item.task_status) && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handlePause(item.id)}
                            className="h-7 px-2 text-yellow-600"
                            title="暂停"
                          >
                            <Pause size={14} />
                          </Button>
                        )}
                        {item.task_status === '已暂停' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleResume(item.id)}
                            className="h-7 px-2 text-green-600"
                            title="恢复"
                          >
                            <Play size={14} />
                          </Button>
                        )}
                        {item.task_status === '失败' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRetry(item.id)}
                            className="h-7 px-2 text-blue-600"
                            title="重试"
                          >
                            <RotateCcw size={14} />
                          </Button>
                        )}
                        {item.task_status === '已完成' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleCallback(item.id)}
                            className="h-7 px-2 text-purple-600"
                            title="回调"
                          >
                            <Send size={14} />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(item.id)}
                          className="h-7 px-2 text-red-600"
                          title="删除"
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                  {expandedRows.has(item.id) && (
                    <TableRow key={`${item.id}-detail`} className="bg-gray-50">
                      <TableCell colSpan={9} className="p-4">
                        <div className="grid grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="text-gray-500">任务名称：</span>
                            <span className="font-medium">{item.task_name}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">优先级：</span>
                            <span className="font-medium">{item.priority}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">重试次数：</span>
                            <span className="font-medium">{item.retry_count}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">开始时间：</span>
                            <span>{formatDateTime(item.start_time)}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">结束时间：</span>
                            <span>{formatDateTime(item.end_time)}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">回调时间：</span>
                            <span>{formatDateTime(item.callback_time)}</span>
                          </div>
                          {item.error_message && (
                            <div className="col-span-3">
                              <span className="text-gray-500">错误信息：</span>
                              <span className="text-red-600">{item.error_message}</span>
                            </div>
                          )}
                          {item.remark && (
                            <div className="col-span-3">
                              <span className="text-gray-500">备注：</span>
                              <span>{item.remark}</span>
                            </div>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </>
              ))
            )}
          </TableBody>
        </Table>

        {/* 分页 */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t">
            <div className="text-sm text-gray-500">
              共 {total} 条记录，第 {currentPage} / {totalPages} 页
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => p - 1)}
              >
                上一页
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(p => p + 1)}
              >
                下一页
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* 新增任务弹窗 */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-6">
          <DialogHeader className="pb-4">
            <DialogTitle>新增任务</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4 px-2">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  关联账号 <span className="text-red-500">*</span>
                </label>
                <select
                  className="w-full h-10 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.accountId}
                  onChange={(e) => handleAccountChange(e.target.value)}
                >
                  <option value="">请选择账号</option>
                  {accounts.filter(a => a.system_type === formData.systemType || !formData.systemType).map(account => (
                    <option key={account.id} value={account.id}>
                      {account.account_name} - {account.platform_name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  系统类型
                </label>
                <select
                  className="w-full h-10 px-3 border border-gray-300 rounded-md bg-gray-100"
                  value={formData.systemType}
                  disabled
                >
                  <option value="税务">税务</option>
                  <option value="工商">工商</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  任务类型 <span className="text-red-500">*</span>
                </label>
                <select
                  className="w-full h-10 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.taskType}
                  onChange={(e) => setFormData({ ...formData, taskType: e.target.value })}
                >
                  <option value="">请选择任务类型</option>
                  {getTaskTypeOptions().map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  优先级
                </label>
                <Input
                  type="number"
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) || 0 })}
                  placeholder="数字越大优先级越高"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                任务名称 <span className="text-red-500">*</span>
              </label>
              <Input
                value={formData.taskName}
                onChange={(e) => setFormData({ ...formData, taskName: e.target.value })}
                placeholder="请输入任务名称"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                任务参数 (JSON格式)
              </label>
              <textarea
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                rows={3}
                value={formData.params}
                onChange={(e) => setFormData({ ...formData, params: e.target.value })}
                placeholder='{"key": "value"}'
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  计划执行时间
                </label>
                <Input
                  type="datetime-local"
                  value={formData.scheduledTime}
                  onChange={(e) => setFormData({ ...formData, scheduledTime: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  回调地址
                </label>
                <Input
                  value={formData.callbackUrl}
                  onChange={(e) => setFormData({ ...formData, callbackUrl: e.target.value })}
                  placeholder="https://..."
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                备注
              </label>
              <textarea
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={2}
                value={formData.remark}
                onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
                placeholder="请输入备注信息"
              />
            </div>
          </div>
          <DialogFooter className="pt-4">
            <Button variant="outline" onClick={() => setIsFormOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-700">
              创建
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 任务详情弹窗 */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto p-6">
          <DialogHeader className="pb-4">
            <DialogTitle>任务详情</DialogTitle>
          </DialogHeader>
          {selectedTask && (
            <div className="space-y-4 py-4 px-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div>
                    <span className="text-sm text-gray-500">任务单号：</span>
                    <span className="font-mono font-medium ml-2">{selectedTask.task_no}</span>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">系统类型：</span>
                    <span className={`ml-2 px-2 py-1 rounded text-xs font-medium ${
                      selectedTask.system_type === '税务' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
                    }`}>
                      {selectedTask.system_type}
                    </span>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">任务类型：</span>
                    <span className="font-medium ml-2">{selectedTask.task_type}</span>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">任务名称：</span>
                    <span className="font-medium ml-2">{selectedTask.task_name}</span>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">关联账号：</span>
                    <span className="font-medium ml-2">{selectedTask.account_name}</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <span className="text-sm text-gray-500">任务状态：</span>
                    <span className="ml-2">{getStatusBadge(selectedTask.task_status)}</span>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">回调状态：</span>
                    <span className="ml-2">{getCallbackBadge(selectedTask.callback_status)}</span>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">优先级：</span>
                    <span className="font-medium ml-2">{selectedTask.priority}</span>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">重试次数：</span>
                    <span className="font-medium ml-2">{selectedTask.retry_count}</span>
                  </div>
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-medium mb-3">时间信息</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">创建时间：</span>
                    <span className="ml-2">{formatDateTime(selectedTask.created_at)}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">计划执行：</span>
                    <span className="ml-2">{formatDateTime(selectedTask.scheduled_time)}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">开始时间：</span>
                    <span className="ml-2">{formatDateTime(selectedTask.start_time)}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">结束时间：</span>
                    <span className="ml-2">{formatDateTime(selectedTask.end_time)}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">回调时间：</span>
                    <span className="ml-2">{formatDateTime(selectedTask.callback_time)}</span>
                  </div>
                </div>
              </div>

              {selectedTask.params && (
                <div className="border-t pt-4">
                  <h4 className="font-medium mb-3">任务参数</h4>
                  <pre className="bg-gray-100 p-3 rounded text-sm overflow-auto">
                    {JSON.stringify(JSON.parse(selectedTask.params), null, 2)}
                  </pre>
                </div>
              )}

              {selectedTask.result && (
                <div className="border-t pt-4">
                  <h4 className="font-medium mb-3">执行结果</h4>
                  <pre className="bg-green-50 p-3 rounded text-sm overflow-auto">
                    {JSON.stringify(JSON.parse(selectedTask.result), null, 2)}
                  </pre>
                </div>
              )}

              {selectedTask.error_message && (
                <div className="border-t pt-4">
                  <h4 className="font-medium mb-3 text-red-600">错误信息</h4>
                  <div className="bg-red-50 p-3 rounded text-sm text-red-700">
                    {selectedTask.error_message}
                  </div>
                </div>
              )}

              {selectedTask.callback_url && (
                <div className="border-t pt-4">
                  <h4 className="font-medium mb-3">回调配置</h4>
                  <div className="text-sm">
                    <span className="text-gray-500">回调地址：</span>
                    <span className="font-mono ml-2">{selectedTask.callback_url}</span>
                  </div>
                </div>
              )}

              {selectedTask.remark && (
                <div className="border-t pt-4">
                  <h4 className="font-medium mb-3">备注</h4>
                  <div className="text-sm text-gray-700">{selectedTask.remark}</div>
                </div>
              )}
            </div>
          )}
          <DialogFooter className="pt-4">
            <Button variant="outline" onClick={() => setIsDetailOpen(false)}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default RpaTasksPage
