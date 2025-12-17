import { useState, useMemo } from 'react'
import { Save, AlertCircle, Search, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/Dialog'
import { generateTaskCode } from '@/utils/taskCodeGenerator'
import type { Enterprise, InvoiceCollectionPeriod, InvoiceCollectionType } from '@/types/invoiceCollection'

// 模拟企业数据
const mockEnterprises: Enterprise[] = [
  {
    id: 'ent001',
    name: '北京某某科技有限公司',
    taxId: '91110108MA01234567',
    organization: '华北区',
    entity: '科技公司',
    invoiceCollectionEnabled: true,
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
    invoiceCollectionEnabled: false,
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
    invoiceCollectionEnabled: true,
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
    invoiceCollectionEnabled: true,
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
    invoiceCollectionEnabled: false,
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
    invoiceCollectionEnabled: true,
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
    invoiceCollectionEnabled: false,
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
    invoiceCollectionEnabled: true,
    status: 'active',
    industryType: '道路运输业',
    createdAt: '2024-04-15',
  },
]

interface InvoiceCollectionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: (createdTasks: any[]) => void
}

const DEFAULT_INVOICE_COLLECTION_ENABLED_FILTER = 'yes'

const InvoiceCollectionDialog: React.FC<InvoiceCollectionDialogProps> = ({
  open,
  onOpenChange,
  onSuccess,
}) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    collectionType: 'input' as InvoiceCollectionType,
    collectionPeriod: 'month' as InvoiceCollectionPeriod,
    startDate: '',
    endDate: '',
  })

  // 选中的企业ID列表（多选）
  const [selectedEnterpriseIds, setSelectedEnterpriseIds] = useState<string[]>([])

  // 筛选条件
  const [filters, setFilters] = useState({
    organization: '',  // 机构
    entity: '',        // 主体
    invoiceCollectionEnabled: DEFAULT_INVOICE_COLLECTION_ENABLED_FILTER,
    search: '',        // 搜索关键词
  })

  // 分页状态
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 10

  // 获取所有机构和主体的选项（去重）
  const organizations = useMemo(() => {
    const orgs = mockEnterprises
      .map(e => e.organization)
      .filter((org): org is string => !!org)
    return [...new Set(orgs)].sort()
  }, [])

  const entities = useMemo(() => {
    const ents = mockEnterprises
      .map(e => e.entity)
      .filter((ent): ent is string => !!ent)
    return [...new Set(ents)].sort()
  }, [])

  // 根据筛选条件过滤企业列表
  const filteredEnterprises = useMemo(() => {
    return mockEnterprises.filter(enterprise => {
      // 机构筛选
      if (filters.organization && enterprise.organization !== filters.organization) {
        return false
      }
      // 主体筛选
      if (filters.entity && enterprise.entity !== filters.entity) {
        return false
      }
      // 是否开启发票归集功能筛选
      if (filters.invoiceCollectionEnabled) {
        const enabled = !!enterprise.invoiceCollectionEnabled
        if (filters.invoiceCollectionEnabled === 'yes' && !enabled) {
          return false
        }
        if (filters.invoiceCollectionEnabled === 'no' && enabled) {
          return false
        }
      }
      // 搜索筛选（企业名称或税号）
      if (filters.search) {
        const searchLower = filters.search.toLowerCase()
        const nameMatch = enterprise.name.toLowerCase().includes(searchLower)
        const taxIdMatch = enterprise.taxId.toLowerCase().includes(searchLower)
        if (!nameMatch && !taxIdMatch) {
          return false
        }
      }
      return true
    })
  }, [filters])

  // 分页后的企业列表
  const paginatedEnterprises = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize
    const endIndex = startIndex + pageSize
    return filteredEnterprises.slice(startIndex, endIndex)
  }, [filteredEnterprises, currentPage])

  const totalPages = Math.ceil(filteredEnterprises.length / pageSize)

  // 全选功能
  const isAllSelected = paginatedEnterprises.length > 0 && 
    paginatedEnterprises.every(ent => selectedEnterpriseIds.includes(ent.id))
  
  const isSomeSelected = paginatedEnterprises.some(ent => selectedEnterpriseIds.includes(ent.id)) && !isAllSelected

  const handleSelectAll = () => {
    if (isAllSelected) {
      // 取消全选：移除当前页的所有ID
      const currentPageIds = paginatedEnterprises.map(e => e.id)
      setSelectedEnterpriseIds(prev => prev.filter(id => !currentPageIds.includes(id)))
    } else {
      // 全选：添加当前页的所有ID
      const currentPageIds = paginatedEnterprises.map(e => e.id)
      setSelectedEnterpriseIds(prev => {
        const newIds = [...prev]
        currentPageIds.forEach(id => {
          if (!newIds.includes(id)) {
            newIds.push(id)
          }
        })
        return newIds
      })
    }
  }

  const handleToggleEnterprise = (enterpriseId: string) => {
    setSelectedEnterpriseIds(prev => {
      if (prev.includes(enterpriseId)) {
        return prev.filter(id => id !== enterpriseId)
      } else {
        return [...prev, enterpriseId]
      }
    })
  }

  // 获取选中的企业列表
  const selectedEnterprises = mockEnterprises.filter(e => selectedEnterpriseIds.includes(e.id))

  // 重置筛选条件
  const resetFilters = () => {
    setFilters({
      organization: '',
      entity: '',
      invoiceCollectionEnabled: DEFAULT_INVOICE_COLLECTION_ENABLED_FILTER,
      search: '',
    })
  }

  // 检查是否有筛选条件
  const hasActiveFilters = filters.organization || filters.entity || (filters.invoiceCollectionEnabled !== DEFAULT_INVOICE_COLLECTION_ENABLED_FILTER) || filters.search

  const validateForm = () => {
    if (selectedEnterpriseIds.length === 0) {
      setError('请至少选择一家企业')
      return false
    }
    if (!formData.startDate) {
      setError('请选择开始日期')
      return false
    }
    if (!formData.endDate) {
      setError('请选择结束日期')
      return false
    }
    if (formData.startDate > formData.endDate) {
      setError('开始日期不能晚于结束日期')
      return false
    }
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!validateForm()) {
      return
    }

    try {
      setLoading(true)
      
      // TODO: 为每个选中的企业创建任务
      const tasks = selectedEnterpriseIds.map(enterpriseId => {
        const taskCode = generateTaskCode()
        return {
          ...formData,
          enterpriseId,
          taskCode,
        }
      })
      
      console.log(`批量创建${tasks.length}个采集任务:`, tasks)
      
      // 模拟延迟
      await new Promise(resolve => setTimeout(resolve, 500))
      
      // 成功后关闭弹窗并刷新列表
      onOpenChange(false)
      onSuccess?.(tasks)
      
      // 重置表单
      setFormData({
        collectionType: 'input',
        collectionPeriod: 'month',
        startDate: '',
        endDate: '',
      })
      setSelectedEnterpriseIds([])
      setCurrentPage(1)
      resetFilters()
    } catch (error: any) {
      console.error('创建任务失败:', error)
      setError(error.message || '创建任务失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    if (!loading) {
      onOpenChange(false)
      setError('')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogClose onClick={handleClose} />
        
        <DialogHeader>
          <DialogTitle>新建发票采集任务</DialogTitle>
          <DialogDescription>
            配置企业和采集时间范围，发起进项发票采集
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="px-6 py-4 max-h-[calc(90vh-180px)] overflow-y-auto">
            {/* 错误提示 */}
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-800">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span className="text-sm">{error}</span>
              </div>
            )}

            <div className="space-y-6">
              {/* 基本信息 */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-gray-900 border-b pb-2">基本信息</h3>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    票据类型 <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-6">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="collectionType"
                        value="input"
                        checked={formData.collectionType === 'input'}
                        onChange={(e) => setFormData({ ...formData, collectionType: e.target.value as InvoiceCollectionType })}
                        className="w-4 h-4 text-blue-600"
                      />
                      <span className="text-sm text-gray-700">进项发票</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="collectionType"
                        value="output"
                        checked={formData.collectionType === 'output'}
                        onChange={(e) => setFormData({ ...formData, collectionType: e.target.value as InvoiceCollectionType })}
                        className="w-4 h-4 text-blue-600"
                      />
                      <span className="text-sm text-gray-700">销项发票</span>
                    </label>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    进项发票：企业购买商品或服务取得的发票；销项发票：企业销售商品或服务开具的发票
                  </p>
                </div>
              </div>

              {/* 时间范围 - 移到上方 */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-gray-900 border-b pb-2">
                  采集时间范围 <span className="text-red-500">*</span>
                </h3>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    采集周期
                  </label>
                  <select
                    value={formData.collectionPeriod}
                    onChange={(e) => setFormData({ ...formData, collectionPeriod: e.target.value as InvoiceCollectionPeriod })}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="week">周</option>
                    <option value="month">月</option>
                    <option value="quarter">季</option>
                  </select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      开票日期（起）
                    </label>
                    <Input
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      开票日期（止）
                    </label>
                    <Input
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <p className="text-xs text-gray-500">
                  将采集该时间范围内的发票数据
                </p>
              </div>

              {/* 企业选择 - 复选框列表 */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b pb-2">
                  <h3 className="text-sm font-semibold text-gray-900">
                    选择企业 <span className="text-red-500">*</span>
                  </h3>
                  {selectedEnterpriseIds.length > 0 && (
                    <span className="text-xs text-blue-600 font-medium">
                      已选择 {selectedEnterpriseIds.length} 家企业
                    </span>
                  )}
                </div>
                
                {/* 筛选条件 */}
                <div className="space-y-3 bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-medium text-gray-700">筛选条件</label>
                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={() => {
                          resetFilters()
                          setCurrentPage(1)
                        }}
                        className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1"
                      >
                        <X size={12} />
                        清空筛选
                      </button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-4 gap-3">
                    {/* 机构筛选 */}
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">机构</label>
                      <select
                        value={filters.organization}
                        onChange={(e) => {
                          setFilters({ ...filters, organization: e.target.value })
                          setCurrentPage(1)
                        }}
                        className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      >
                        <option value="">全部机构</option>
                        {organizations.map(org => (
                          <option key={org} value={org}>{org}</option>
                        ))}
                      </select>
                    </div>

                    {/* 主体筛选 */}
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">主体</label>
                      <select
                        value={filters.entity}
                        onChange={(e) => {
                          setFilters({ ...filters, entity: e.target.value })
                          setCurrentPage(1)
                        }}
                        className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      >
                        <option value="">全部主体</option>
                        {entities.map(ent => (
                          <option key={ent} value={ent}>{ent}</option>
                        ))}
                      </select>
                    </div>

                    {/* 是否开启发票归集功能 */}
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">是否开启发票归集功能</label>
                      <select
                        value={filters.invoiceCollectionEnabled}
                        onChange={(e) => {
                          setFilters({ ...filters, invoiceCollectionEnabled: e.target.value })
                          setCurrentPage(1)
                        }}
                        className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      >
                        <option value="">全部</option>
                        <option value="yes">是</option>
                        <option value="no">否</option>
                      </select>
                    </div>

                    {/* 搜索 */}
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">搜索</label>
                      <div className="relative">
                        <Search className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                        <input
                          type="text"
                          value={filters.search}
                          onChange={(e) => {
                            setFilters({ ...filters, search: e.target.value })
                            setCurrentPage(1)
                          }}
                          placeholder="企业名称/税号"
                          className="w-full pl-7 pr-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 筛选结果提示 */}
                  <div className="text-xs text-gray-500">
                    共找到 <span className="font-medium text-gray-900">{filteredEnterprises.length}</span> 家企业
                  </div>
                </div>

                {/* 企业列表 - 复选框 */}
                <div className="border border-gray-200 rounded-lg">
                  {/* 全选按钮 */}
                  {paginatedEnterprises.length > 0 && (
                    <div className="bg-gray-50 border-b border-gray-200 px-4 py-2 flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={isAllSelected}
                        ref={(el) => {
                          if (el) el.indeterminate = isSomeSelected
                        }}
                        onChange={handleSelectAll}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">
                        {isAllSelected ? '取消全选' : '全选当前页'}
                      </span>
                    </div>
                  )}

                  {/* 企业列表 */}
                  <div className="divide-y divide-gray-200">
                    {paginatedEnterprises.length > 0 ? (
                      paginatedEnterprises.map(enterprise => (
                        <label
                          key={enterprise.id}
                          className="flex items-start gap-3 px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors"
                        >
                          <input
                            type="checkbox"
                            checked={selectedEnterpriseIds.includes(enterprise.id)}
                            onChange={() => handleToggleEnterprise(enterprise.id)}
                            className="mt-0.5 w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-gray-900">{enterprise.name}</div>
                            <div className="text-xs text-gray-500 mt-0.5">
                              <span className="font-mono">{enterprise.taxId}</span>
                              {enterprise.organization && enterprise.entity && (
                                <span className="ml-2">
                                  {enterprise.organization} · {enterprise.entity}
                                </span>
                              )}
                            </div>
                          </div>
                        </label>
                      ))
                    ) : (
                      <div className="px-4 py-8 text-center text-sm text-gray-500">
                        {hasActiveFilters ? '未找到符合条件的企业，请调整筛选条件' : '暂无企业数据'}
                      </div>
                    )}
                  </div>

                  {/* 分页 */}
                  {totalPages > 1 && (
                    <div className="bg-gray-50 border-t border-gray-200 px-4 py-2 flex items-center justify-between">
                      <div className="text-xs text-gray-600">
                        第 {currentPage} / {totalPages} 页
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                          disabled={currentPage === 1}
                          className="p-1 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <ChevronLeft size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                          disabled={currentPage === totalPages}
                          className="p-1 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <ChevronRight size={16} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={loading}
            >
              取消
            </Button>
            <Button type="submit" disabled={loading}>
              <Save className="h-4 w-4 mr-2" />
              {loading ? '创建中...' : selectedEnterpriseIds.length > 0 ? `创建 ${selectedEnterpriseIds.length} 个任务` : '创建任务'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default InvoiceCollectionDialog
