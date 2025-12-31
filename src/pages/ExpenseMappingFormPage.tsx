import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ArrowLeft, Save, Plus } from 'lucide-react'
import { useExpenseMappingStore } from '@/store/expenseMappingStore'
import { useAuthStore } from '@/store/authStore'

const ExpenseMappingFormPage = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEditMode = !!id
  
  const { addMapping, updateMapping, getMappingById } = useExpenseMappingStore()
  const { user } = useAuthStore()

  // 表单数据
  const [formData, setFormData] = useState({
    invoiceContent: '',
    taxCode: '',
    expenseCategory: '',
    financeType: '',
    accountSubject: '',
    industry: '',
    remark: '',
    isActive: true,
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // 费用分类选项
  const expenseCategoryOptions = [
    '租赁费及物业管理费',
    '咨询服务费',
    '主播颜值管理支出',
    '主播所穿服饰饰品',
    '主播间装修支出',
    '主播技能提升',
    '直播必须硬件设备',
    '直播办公家具用品',
    '直播办公场地支出',
    '业务招待费',
    '业务宣传费',
    '投流支出',
    '其他业务成本',
    '萌宠主播相关支出',
    '美食探店相关支出',
    '差旅费',
    '办公费',
  ]

  // 费用类型（财务对照）选项
  const financeTypeOptions = [
    '主营业务成本',
    '销售费用',
    '管理费用',
    '财务费用',
    '固定资产',
    '无形资产',
    '研发支出',
    '其他',
  ]

  // 适用行业选项
  const industryOptions = [
    '通用',
    '直播',
  ]

  // 加载编辑数据
  useEffect(() => {
    if (isEditMode && id) {
      const mapping = getMappingById(id)
      if (mapping) {
        setFormData({
          invoiceContent: mapping.invoiceContent,
          taxCode: mapping.taxCode,
          expenseCategory: mapping.expenseCategory,
          financeType: mapping.financeType,
          accountSubject: mapping.accountSubject,
          industry: mapping.industry,
          remark: mapping.remark,
          isActive: mapping.isActive,
        })
      }
    }
  }, [id, isEditMode, getMappingById])

  const validateForm = () => {
    if (!formData.invoiceContent.trim()) {
      setError('请输入发票内容')
      return false
    }
    if (!formData.taxCode.trim()) {
      setError('请输入商品和服务分类简称')
      return false
    }
    if (!formData.expenseCategory.trim()) {
      setError('请选择费用分类')
      return false
    }
    if (!formData.financeType.trim()) {
      setError('请选择费用类型（财务对照）')
      return false
    }
    if (!formData.accountSubject.trim()) {
      setError('请输入会计科目（财务对照）')
      return false
    }
    if (!formData.industry.trim()) {
      setError('请选择适用行业')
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
      
      if (isEditMode && id) {
        // 编辑模式：更新数据
        updateMapping(id, {
          invoiceContent: formData.invoiceContent,
          taxCode: formData.taxCode,
          expenseCategory: formData.expenseCategory,
          financeType: formData.financeType,
          accountSubject: formData.accountSubject,
          industry: formData.industry,
          remark: formData.remark,
          isActive: formData.isActive,
        })
        console.log('更新归类明细成功:', id)
      } else {
        // 新增模式：添加数据
        addMapping({
          invoiceContent: formData.invoiceContent,
          taxCode: formData.taxCode,
          expenseCategory: formData.expenseCategory,
          financeType: formData.financeType,
          accountSubject: formData.accountSubject,
          industry: formData.industry,
          remark: formData.remark,
          isActive: formData.isActive,
          createdBy: user?.username || '用户',
        })
        console.log('创建归类明细成功')
      }
      
      // 模拟延迟
      await new Promise(resolve => setTimeout(resolve, 300))
      
      navigate('/expense-mapping')
    } catch (error: any) {
      console.error('保存失败:', error)
      setError(error.message || '保存失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/expense-mapping')}
          >
            <ArrowLeft size={18} />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isEditMode ? '编辑费用归类明细' : '新增费用归类明细'}
            </h1>
            <p className="text-gray-600 mt-1">
              {isEditMode ? '修改费用归类明细信息' : '创建新的费用归类明细'}
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 基本信息 */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">基本信息</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                发票内容 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.invoiceContent}
                onChange={(e) => setFormData({ ...formData, invoiceContent: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="例如：广告费、培训费、办公用品等"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                商品和服务分类简称 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.taxCode}
                onChange={(e) => setFormData({ ...formData, taxCode: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="例如：304050201"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                请输入标准的商品和服务分类简称
              </p>
            </div>
          </div>
        </Card>

        {/* 费用分类 */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">费用分类</h2>
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">
                选择费用分类 <span className="text-red-500">*</span>
              </label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => window.open('/expense-categories/new', '_blank')}
                className="flex items-center gap-1"
              >
                <Plus size={14} />
                新增费用分类
              </Button>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {expenseCategoryOptions.map(category => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setFormData({ ...formData, expenseCategory: category })}
                  className={`
                    p-3 rounded-lg border-2 transition-all text-sm text-center
                    ${formData.expenseCategory === category
                      ? 'bg-blue-50 border-blue-500 text-blue-700 font-medium'
                      : 'bg-white border-gray-200 hover:border-gray-300 text-gray-700'
                    }
                  `}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </Card>

        {/* 财务对照 */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">财务对照</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                费用类型 <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.financeType}
                onChange={(e) => setFormData({ ...formData, financeType: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">请选择费用类型</option>
                {financeTypeOptions.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                会计科目 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.accountSubject}
                onChange={(e) => setFormData({ ...formData, accountSubject: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="例如：6601-销售费用-广告宣传费"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                请输入完整的会计科目编码及名称
              </p>
            </div>
          </div>
        </Card>

        {/* 其他信息 */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">其他信息</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                适用行业 <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.industry}
                onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">请选择适用行业</option>
                {industryOptions.map(industry => (
                  <option key={industry} value={industry}>{industry}</option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">
                选择该费用归类适用的行业类目
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                备注
              </label>
              <textarea
                value={formData.remark}
                onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="输入备注信息（可选）"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4"
                />
                <span className="text-sm text-gray-700">启用该费用归类</span>
              </label>
            </div>
          </div>
        </Card>

        {/* 操作按钮 */}
        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/expense-mapping')}
            disabled={loading}
          >
            取消
          </Button>
          <Button type="submit" disabled={loading}>
            <Save size={18} className="mr-2" />
            {loading ? '保存中...' : '保存'}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default ExpenseMappingFormPage
