import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import { Input } from '@/components/ui/Input'
import { Plus, Search, Edit, Trash2, TrendingUp, DollarSign, FileText } from 'lucide-react'
import { api } from '@/lib/api'
import { formatCurrency } from '@/lib/utils'

interface StudioTaxDeduction {
  id: string
  studio_name: string
  studio_tax_id: string
  year: number
  total_income: number
  total_deduction: number
  profit: number
  tax_rate: number | null
  tax_amount: number | null
  paid_tax: number
  remark: string
  accounting_status: '记账中' | '已关闭'
  closed_date: string | null
  created_by_name: string
  created_at: string
}

const StudioTaxDeductionPage = () => {
  const [deductions, setDeductions] = useState<StudioTaxDeduction[]>([])
  const [loading, setLoading] = useState(false)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [yearFilter, setYearFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [years, setYears] = useState<number[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [total, setTotal] = useState(0)
  const pageSize = 10

  // 弹窗状态
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    studioName: '',
    studioTaxId: '',
    year: new Date().getFullYear(),
    totalIncome: '',
    totalDeduction: '',
    taxRate: '',
    paidTax: '',
    accountingStatus: '记账中' as '记账中' | '已关闭',
    closedDate: ''
  })

  useEffect(() => {
    fetchDeductions()
    fetchYears()
  }, [currentPage, searchKeyword, yearFilter, statusFilter])

  const fetchDeductions = async () => {
    setLoading(true)
    try {
      const response = await api.studioTaxDeductions.list({
        page: currentPage,
        pageSize,
        studioName: searchKeyword,
        taxId: searchKeyword,
        year: yearFilter,
        accountingStatus: statusFilter
      })
      setDeductions(response.data || [])
      setTotal(response.pagination?.total || 0)
    } catch (error) {
      console.error('获取数据失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchYears = async () => {
    try {
      const response = await api.studioTaxDeductions.getYears()
      setYears(response.data || [])
    } catch (error) {
      console.error('获取年度列表失败:', error)
    }
  }

  const handleSearch = () => {
    setCurrentPage(1)
    fetchDeductions()
  }

  const handleReset = () => {
    setSearchKeyword('')
    setYearFilter('')
    setCurrentPage(1)
  }

  const handleAdd = () => {
    setEditingId(null)
    setFormData({
      studioName: '',
      studioTaxId: '',
      year: new Date().getFullYear(),
      totalIncome: '',
      totalDeduction: '',
      taxRate: '',
      paidTax: '',
      accountingStatus: '记账中',
      closedDate: ''
    })
    setIsFormOpen(true)
  }

  const handleEdit = async (id: string) => {
    try {
      const response = await api.studioTaxDeductions.get(id)
      const data = response.data
      setEditingId(id)
      setFormData({
        studioName: data.studio_name,
        studioTaxId: data.studio_tax_id,
        year: data.year,
        totalIncome: data.total_income.toString(),
        totalDeduction: data.total_deduction.toString(),
        taxRate: data.tax_rate?.toString() || '',
        paidTax: data.paid_tax?.toString() || '0',
        accountingStatus: data.accounting_status || '记账中',
        closedDate: data.closed_date || ''
      })
      setIsFormOpen(true)
    } catch (error) {
      console.error('获取详情失败:', error)
      alert('获取详情失败')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这条记录吗？')) return

    try {
      await api.studioTaxDeductions.delete(id)
      alert('删除成功')
      fetchDeductions()
    } catch (error) {
      console.error('删除失败:', error)
      alert('删除失败')
    }
  }

  const handleSubmit = async () => {
    if (!formData.studioName || !formData.studioTaxId || !formData.year) {
      alert('请填写工作室名称、税号和年度')
      return
    }

    try {
      const submitData = {
        studioName: formData.studioName,
        studioTaxId: formData.studioTaxId,
        year: formData.year,
        totalIncome: parseFloat(formData.totalIncome) || 0,
        totalDeduction: parseFloat(formData.totalDeduction) || 0,
        taxRate: formData.taxRate ? parseFloat(formData.taxRate) : null,
        paidTax: parseFloat(formData.paidTax) || 0,
        accountingStatus: formData.accountingStatus,
        closedDate: formData.accountingStatus === '已关闭' && formData.closedDate ? formData.closedDate : null
      }

      if (editingId) {
        await api.studioTaxDeductions.update(editingId, submitData)
        alert('更新成功')
      } else {
        await api.studioTaxDeductions.create(submitData)
        alert('创建成功')
      }

      setIsFormOpen(false)
      fetchDeductions()
      fetchYears()
    } catch (error: any) {
      console.error('保存失败:', error)
      alert(error.response?.data?.error || '保存失败')
    }
  }

  const calculateProfit = () => {
    const income = parseFloat(formData.totalIncome) || 0
    const deduction = parseFloat(formData.totalDeduction) || 0
    return income - deduction
  }

  const calculateTaxAmount = () => {
    const profit = calculateProfit()
    const rate = parseFloat(formData.taxRate) || 0
    return profit * rate / 100
  }

  return (
    <div className="p-6 space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">工作室财务概览</h1>
          <p className="text-sm text-gray-500 mt-1">统计工作室全年累计的收入、成本、利润和税负数据</p>
        </div>
        <Button onClick={handleAdd}>
          <Plus size={18} className="mr-2" />
          新增记录
        </Button>
      </div>

      {/* 搜索和筛选 */}
      <Card className="p-4">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="搜索工作室名称或税号..."
              className="w-full h-10 pl-10 pr-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <select
            className="h-10 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
          >
            <option value="">全部年度</option>
            {years.map(year => (
              <option key={year} value={year}>{year}年</option>
            ))}
          </select>
          <select
            className="h-10 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">全部账套进度</option>
            <option value="记账中">记账中</option>
            <option value="已关闭">已关闭</option>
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
              <TableHead className="w-48 whitespace-nowrap">工作室名称</TableHead>
              <TableHead className="w-40 whitespace-nowrap">税号</TableHead>
              <TableHead className="w-24 whitespace-nowrap">年度</TableHead>
              <TableHead className="w-32 text-right whitespace-nowrap">收入合计</TableHead>
              <TableHead className="w-32 text-right whitespace-nowrap">费用抵扣</TableHead>
              <TableHead className="w-32 text-right whitespace-nowrap">利润</TableHead>
              <TableHead className="w-24 text-right whitespace-nowrap">税率</TableHead>
              <TableHead className="w-44 text-right whitespace-nowrap">个税预估（全年累计）</TableHead>
              <TableHead className="w-44 text-right whitespace-nowrap">年度累计已缴个税</TableHead>
              <TableHead className="w-36 whitespace-nowrap">账套进度</TableHead>
              <TableHead className="w-32 whitespace-nowrap">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={10} className="text-center py-8 text-gray-500">
                  加载中...
                </TableCell>
              </TableRow>
            ) : deductions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} className="text-center py-8 text-gray-500">
                  暂无数据
                </TableCell>
              </TableRow>
            ) : (
              deductions.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <FileText size={16} className="text-blue-600" />
                      <span className="font-medium">{item.studio_name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                      {item.studio_tax_id}
                    </code>
                  </TableCell>
                  <TableCell>
                    <span className="font-semibold text-blue-600">{item.year}</span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <TrendingUp size={14} className="text-green-600" />
                      <span className="font-medium text-green-700">
                        {formatCurrency(item.total_income)}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="text-orange-600 font-medium">
                      {formatCurrency(item.total_deduction)}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className={`font-semibold ${item.profit >= 0 ? 'text-blue-700' : 'text-red-600'}`}>
                      {formatCurrency(item.profit)}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    {item.tax_rate ? `${item.tax_rate}%` : '-'}
                  </TableCell>
                  <TableCell className="text-right">
                    {item.tax_amount ? (
                      <div className="flex items-center justify-end gap-1">
                        <DollarSign size={14} className="text-red-600" />
                        <span className="font-medium text-red-700">
                          {formatCurrency(item.tax_amount)}
                        </span>
                      </div>
                    ) : '-'}
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="font-medium text-green-700">
                      {formatCurrency(item.paid_tax || 0)}
                    </span>
                  </TableCell>
                  <TableCell>
                    {item.accounting_status === '已关闭' ? (
                      <span className="text-gray-600">
                        已关闭
                        {item.closed_date && (
                          <span className="text-gray-500">
                            （{new Date(item.closed_date).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })}）
                          </span>
                        )}
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        记账中
                      </span>
                    )}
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
        {total > 0 && (
          <div className="flex items-center justify-between px-6 py-4 border-t">
            <div className="text-sm text-gray-600">
              共 {total} 条记录，第 {currentPage} / {Math.ceil(total / pageSize)} 页
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
              >
                上一页
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage >= Math.ceil(total / pageSize)}
                onClick={() => setCurrentPage(currentPage + 1)}
              >
                下一页
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* 新增/编辑弹窗 */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader className="px-6 pt-6">
            <DialogTitle>{editingId ? '编辑记录' : '新增记录'}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 px-6 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  工作室名称 <span className="text-red-500">*</span>
                </label>
                <Input
                  value={formData.studioName}
                  onChange={(e) => setFormData({ ...formData, studioName: e.target.value })}
                  placeholder="请输入工作室名称"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  税号 <span className="text-red-500">*</span>
                </label>
                <Input
                  value={formData.studioTaxId}
                  onChange={(e) => setFormData({ ...formData, studioTaxId: e.target.value })}
                  placeholder="请输入税号"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                年度 <span className="text-red-500">*</span>
              </label>
              <Input
                type="number"
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                placeholder="请输入年度"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  收入合计
                </label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.totalIncome}
                  onChange={(e) => setFormData({ ...formData, totalIncome: e.target.value })}
                  placeholder="请输入收入合计"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  费用抵扣合计
                </label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.totalDeduction}
                  onChange={(e) => setFormData({ ...formData, totalDeduction: e.target.value })}
                  placeholder="请输入费用抵扣"
                />
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="text-sm text-blue-900">
                <span className="font-medium">利润：</span>
                <span className="ml-2 text-lg font-semibold">
                  {formatCurrency(calculateProfit())}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                税率 (%)
              </label>
              <Input
                type="number"
                step="0.01"
                value={formData.taxRate}
                onChange={(e) => setFormData({ ...formData, taxRate: e.target.value })}
                placeholder="请输入税率"
              />
            </div>

            {formData.taxRate && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <div className="text-sm text-red-900">
                  <span className="font-medium">个税预估：</span>
                  <span className="ml-2 text-lg font-semibold">
                    {formatCurrency(calculateTaxAmount())}
                  </span>
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                年度累计已缴个税
              </label>
              <Input
                type="number"
                step="0.01"
                value={formData.paidTax}
                onChange={(e) => setFormData({ ...formData, paidTax: e.target.value })}
                placeholder="请输入已缴个税金额"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  账套进度
                </label>
                <select
                  className="w-full h-10 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.accountingStatus}
                  onChange={(e) => setFormData({ ...formData, accountingStatus: e.target.value as '记账中' | '已关闭' })}
                >
                  <option value="记账中">记账中</option>
                  <option value="已关闭">已关闭</option>
                </select>
              </div>
              {formData.accountingStatus === '已关闭' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    关闭日期
                  </label>
                  <Input
                    type="date"
                    value={formData.closedDate}
                    onChange={(e) => setFormData({ ...formData, closedDate: e.target.value })}
                  />
                </div>
              )}
            </div>
          </div>

          <DialogFooter className="px-6 pb-6">
            <Button variant="outline" onClick={() => setIsFormOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSubmit}>
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default StudioTaxDeductionPage
