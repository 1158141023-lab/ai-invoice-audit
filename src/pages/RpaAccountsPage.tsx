import { useState, useEffect } from 'react'
import { Plus, Search, Edit, Trash2, Eye, EyeOff, RefreshCw, CheckCircle, XCircle, AlertCircle, Clock } from 'lucide-react'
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

interface RpaAccount {
  id: string
  account_name: string
  system_type: '工商' | '税务'
  platform_name: string
  username: string
  password: string
  bindphone: string
  bindperson: string
  bindperson_idcard: string
  login_status: '正常' | '异常' | '过期' | '未验证'
  last_login_time: string | null
  last_check_time: string | null
  status_message: string
  remark: string
  is_enabled: boolean
  created_by_name: string
  created_at: string
}

const RpaAccountsPage = () => {
  const [accounts, setAccounts] = useState<RpaAccount[]>([])
  const [loading, setLoading] = useState(false)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [systemTypeFilter, setSystemTypeFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [total, setTotal] = useState(0)
  const pageSize = 10

  // 弹窗状态
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState<{ [key: string]: boolean }>({})
  const [formData, setFormData] = useState({
    accountName: '',
    systemType: '税务' as '工商' | '税务',
    platformName: '',
    username: '',
    password: '',
    bindphone: '',
    bindperson: '',
    bindpersonIdcard: '',
    loginStatus: '未验证' as '正常' | '异常' | '过期' | '未验证',
    statusMessage: '',
    remark: '',
    isEnabled: true
  })

  useEffect(() => {
    fetchAccounts()
  }, [currentPage, searchKeyword, systemTypeFilter, statusFilter])

  const fetchAccounts = async () => {
    setLoading(true)
    try {
      const response = await api.rpaAccounts.list({
        page: currentPage,
        pageSize,
        keyword: searchKeyword,
        systemType: systemTypeFilter,
        loginStatus: statusFilter
      })
      setAccounts(response.data || [])
      setTotal(response.pagination?.total || 0)
    } catch (error) {
      console.error('获取数据失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    setCurrentPage(1)
    fetchAccounts()
  }

  const handleAdd = () => {
    setEditingId(null)
    setFormData({
      accountName: '',
      systemType: '税务',
      platformName: '',
      username: '',
      password: '',
      bindphone: '',
      bindperson: '',
      bindpersonIdcard: '',
      loginStatus: '未验证',
      statusMessage: '',
      remark: '',
      isEnabled: true
    })
    setIsFormOpen(true)
  }

  const handleEdit = async (id: string) => {
    try {
      const response = await api.rpaAccounts.get(id)
      const data = response.data
      setEditingId(id)
      setFormData({
        accountName: data.account_name,
        systemType: data.system_type,
        platformName: data.platform_name,
        username: data.username,
        password: data.password,
        bindphone: data.bindphone || '',
        bindperson: data.bindperson || '',
        bindpersonIdcard: data.bindperson_idcard || '',
        loginStatus: data.login_status,
        statusMessage: data.status_message || '',
        remark: data.remark || '',
        isEnabled: data.is_enabled
      })
      setIsFormOpen(true)
    } catch (error) {
      console.error('获取详情失败:', error)
      alert('获取详情失败')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除该账号吗？')) return
    try {
      await api.rpaAccounts.delete(id)
      alert('删除成功')
      fetchAccounts()
    } catch (error) {
      console.error('删除失败:', error)
      alert('删除失败')
    }
  }

  const handleToggleEnabled = async (id: string) => {
    try {
      await api.rpaAccounts.toggleEnabled(id)
      fetchAccounts()
    } catch (error) {
      console.error('操作失败:', error)
      alert('操作失败')
    }
  }

  const handleSubmit = async () => {
    if (!formData.accountName || !formData.platformName || !formData.username || !formData.password) {
      alert('请填写必填项')
      return
    }

    try {
      if (editingId) {
        await api.rpaAccounts.update(editingId, formData)
        alert('更新成功')
      } else {
        await api.rpaAccounts.create(formData)
        alert('创建成功')
      }
      setIsFormOpen(false)
      fetchAccounts()
    } catch (error: any) {
      console.error('操作失败:', error)
      alert(error.message || '操作失败')
    }
  }

  const togglePasswordVisibility = (id: string) => {
    setShowPassword(prev => ({ ...prev, [id]: !prev[id] }))
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case '正常':
        return <CheckCircle size={16} className="text-green-600" />
      case '异常':
        return <XCircle size={16} className="text-red-600" />
      case '过期':
        return <AlertCircle size={16} className="text-orange-600" />
      default:
        return <Clock size={16} className="text-gray-400" />
    }
  }

  const getStatusBadge = (status: string) => {
    const styles: { [key: string]: string } = {
      '正常': 'bg-green-100 text-green-800',
      '异常': 'bg-red-100 text-red-800',
      '过期': 'bg-orange-100 text-orange-800',
      '未验证': 'bg-gray-100 text-gray-800'
    }
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${styles[status] || styles['未验证']}`}>
        {getStatusIcon(status)}
        {status}
      </span>
    )
  }

  const formatDateTime = (dateStr: string | null) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleString('zh-CN')
  }

  const maskPassword = (password: string, show: boolean) => {
    if (show) return password
    return '••••••••'
  }

  const totalPages = Math.ceil(total / pageSize)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">账号情况管理</h1>
          <p className="text-gray-600 mt-1">管理工商、税务RPA任务使用的账号信息和登录状态</p>
        </div>
        <Button onClick={handleAdd} className="bg-blue-600 hover:bg-blue-700">
          <Plus size={18} className="mr-2" />
          新增账号
        </Button>
      </div>

      {/* 搜索和筛选 */}
      <Card className="p-4">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="搜索账号名称、登录账号、平台名称..."
              className="w-full h-10 pl-10 pr-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <select
            className="h-10 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={systemTypeFilter}
            onChange={(e) => setSystemTypeFilter(e.target.value)}
          >
            <option value="">全部系统类型</option>
            <option value="工商">工商</option>
            <option value="税务">税务</option>
          </select>
          <select
            className="h-10 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">全部登录状态</option>
            <option value="正常">正常</option>
            <option value="异常">异常</option>
            <option value="过期">过期</option>
            <option value="未验证">未验证</option>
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
              <TableHead className="w-36 whitespace-nowrap">账号名称</TableHead>
              <TableHead className="w-20 whitespace-nowrap">系统类型</TableHead>
              <TableHead className="w-40 whitespace-nowrap">平台名称</TableHead>
              <TableHead className="w-32 whitespace-nowrap">登录账号</TableHead>
              <TableHead className="w-32 whitespace-nowrap">登录密码</TableHead>
              <TableHead className="w-28 whitespace-nowrap">绑定手机</TableHead>
              <TableHead className="w-24 whitespace-nowrap">绑定人员</TableHead>
              <TableHead className="w-24 whitespace-nowrap">登录状态</TableHead>
              <TableHead className="w-40 whitespace-nowrap">最后检测时间</TableHead>
              <TableHead className="w-20 whitespace-nowrap">启用</TableHead>
              <TableHead className="w-32 whitespace-nowrap">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={11} className="text-center py-8 text-gray-500">
                  加载中...
                </TableCell>
              </TableRow>
            ) : accounts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={11} className="text-center py-8 text-gray-500">
                  暂无数据
                </TableCell>
              </TableRow>
            ) : (
              accounts.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.account_name}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      item.system_type === '税务' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
                    }`}>
                      {item.system_type}
                    </span>
                  </TableCell>
                  <TableCell>{item.platform_name}</TableCell>
                  <TableCell className="font-mono text-sm">{item.username}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm">
                        {maskPassword(item.password, showPassword[item.id])}
                      </span>
                      <button
                        onClick={() => togglePasswordVisibility(item.id)}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        {showPassword[item.id] ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </TableCell>
                  <TableCell>{item.bindphone || '-'}</TableCell>
                  <TableCell>{item.bindperson || '-'}</TableCell>
                  <TableCell>{getStatusBadge(item.login_status)}</TableCell>
                  <TableCell className="text-sm text-gray-500">
                    {formatDateTime(item.last_check_time)}
                  </TableCell>
                  <TableCell>
                    <button
                      onClick={() => handleToggleEnabled(item.id)}
                      className={`w-10 h-5 rounded-full transition-colors ${
                        item.is_enabled ? 'bg-green-500' : 'bg-gray-300'
                      }`}
                    >
                      <span className={`block w-4 h-4 bg-white rounded-full shadow transform transition-transform ${
                        item.is_enabled ? 'translate-x-5' : 'translate-x-0.5'
                      }`} />
                    </button>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(item.id)}
                        className="h-8 px-2"
                      >
                        <Edit size={14} className="mr-1" />
                        编辑
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(item.id)}
                        className="h-8 px-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 size={14} className="mr-1" />
                        删除
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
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

      {/* 新增/编辑弹窗 */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-6">
          <DialogHeader className="pb-4">
            <DialogTitle>{editingId ? '编辑账号' : '新增账号'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4 px-2">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  账号名称 <span className="text-red-500">*</span>
                </label>
                <Input
                  value={formData.accountName}
                  onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
                  placeholder="请输入账号名称/别名"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  系统类型 <span className="text-red-500">*</span>
                </label>
                <select
                  className="w-full h-10 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.systemType}
                  onChange={(e) => setFormData({ ...formData, systemType: e.target.value as '工商' | '税务' })}
                >
                  <option value="税务">税务</option>
                  <option value="工商">工商</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                平台名称 <span className="text-red-500">*</span>
              </label>
              <Input
                value={formData.platformName}
                onChange={(e) => setFormData({ ...formData, platformName: e.target.value })}
                placeholder="请输入平台名称，如：电子税务局、国家企业信用信息公示系统"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  登录账号 <span className="text-red-500">*</span>
                </label>
                <Input
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  placeholder="请输入登录账号"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  登录密码 <span className="text-red-500">*</span>
                </label>
                <Input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="请输入登录密码"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  绑定手机号
                </label>
                <Input
                  value={formData.bindphone}
                  onChange={(e) => setFormData({ ...formData, bindphone: e.target.value })}
                  placeholder="请输入绑定手机号"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  绑定人员姓名
                </label>
                <Input
                  value={formData.bindperson}
                  onChange={(e) => setFormData({ ...formData, bindperson: e.target.value })}
                  placeholder="请输入绑定人员姓名"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  绑定人员身份证
                </label>
                <Input
                  value={formData.bindpersonIdcard}
                  onChange={(e) => setFormData({ ...formData, bindpersonIdcard: e.target.value })}
                  placeholder="请输入身份证号"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  登录状态
                </label>
                <select
                  className="w-full h-10 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.loginStatus}
                  onChange={(e) => setFormData({ ...formData, loginStatus: e.target.value as any })}
                >
                  <option value="未验证">未验证</option>
                  <option value="正常">正常</option>
                  <option value="异常">异常</option>
                  <option value="过期">过期</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  状态说明
                </label>
                <Input
                  value={formData.statusMessage}
                  onChange={(e) => setFormData({ ...formData, statusMessage: e.target.value })}
                  placeholder="请输入状态说明"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                备注
              </label>
              <textarea
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
                value={formData.remark}
                onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
                placeholder="请输入备注信息"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isEnabled"
                checked={formData.isEnabled}
                onChange={(e) => setFormData({ ...formData, isEnabled: e.target.checked })}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="isEnabled" className="text-sm text-gray-700">
                启用该账号
              </label>
            </div>
          </div>
          <DialogFooter className="pt-4">
            <Button variant="outline" onClick={() => setIsFormOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-700">
              {editingId ? '更新' : '创建'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default RpaAccountsPage
