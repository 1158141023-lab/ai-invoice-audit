import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ArrowLeft, Save } from 'lucide-react'

// 法规类型
type RegulationType = '税法' | '财会准则' | '发票管理' | '行业政策' | '其他'

// 法规状态
type RegulationStatus = '现行有效' | '已废止' | '即将实施'

const TaxRegulationFormPage = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEditMode = !!id

  // 表单数据
  const [formData, setFormData] = useState({
    title: '',
    type: '税法' as RegulationType,
    code: '',
    issuingAuthority: '',
    issueDate: '',
    effectiveDate: '',
    status: '现行有效' as RegulationStatus,
    summary: '',
    content: '',
    attachmentUrl: '',
    tags: '',
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // 加载编辑数据
  useEffect(() => {
    if (isEditMode && id) {
      // TODO: 从API加载数据
      // 模拟数据
      setFormData({
        title: '中华人民共和国增值税暂行条例',
        type: '税法',
        code: '国令第691号',
        issuingAuthority: '国务院',
        issueDate: '2017-11-19',
        effectiveDate: '2017-11-19',
        status: '现行有效',
        summary: '为了规范增值税的征收和缴纳，保障国家税收收入，促进国民经济健康发展，制定本条例',
        content: '第一条 在中华人民共和国境内销售货物或者加工、修理修配劳务，销售服务、无形资产、不动产以及进口货物的单位和个人，为增值税的纳税人，应当依照本条例缴纳增值税。\n\n第二条 增值税税率...',
        attachmentUrl: '',
        tags: '增值税,税收法规,国务院令',
      })
    }
  }, [id, isEditMode])

  const validateForm = () => {
    if (!formData.title.trim()) {
      setError('请输入法规标题')
      return false
    }
    if (!formData.code.trim()) {
      setError('请输入法规文号')
      return false
    }
    if (!formData.issuingAuthority.trim()) {
      setError('请输入发布机关')
      return false
    }
    if (!formData.issueDate) {
      setError('请选择发布日期')
      return false
    }
    if (!formData.effectiveDate) {
      setError('请选择生效日期')
      return false
    }
    if (!formData.summary.trim()) {
      setError('请输入法规摘要')
      return false
    }
    if (!formData.content.trim()) {
      setError('请输入法规内容')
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
      
      // TODO: 调用API保存数据
      console.log(isEditMode ? '更新法规:' : '创建法规:', formData)
      
      // 模拟保存
      await new Promise(resolve => setTimeout(resolve, 500))
      
      navigate('/tax-regulations')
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
            onClick={() => navigate('/tax-regulations')}
          >
            <ArrowLeft size={18} />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isEditMode ? '编辑法规' : '新增法规'}
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {isEditMode ? '修改现有法律法规信息' : '添加新的财税法律法规'}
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
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                法规标题 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="例如：中华人民共和国增值税暂行条例"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  法规类型 <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as RegulationType })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="税法">税法</option>
                  <option value="财会准则">财会准则</option>
                  <option value="发票管理">发票管理</option>
                  <option value="行业政策">行业政策</option>
                  <option value="其他">其他</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  法规文号 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="例如：国令第691号"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                发布机关 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.issuingAuthority}
                onChange={(e) => setFormData({ ...formData, issuingAuthority: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="例如：国务院、财政部、国家税务总局"
                required
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  发布日期 <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={formData.issueDate}
                  onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  生效日期 <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={formData.effectiveDate}
                  onChange={(e) => setFormData({ ...formData, effectiveDate: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  法规状态 <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as RegulationStatus })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="现行有效">现行有效</option>
                  <option value="已废止">已废止</option>
                  <option value="即将实施">即将实施</option>
                </select>
              </div>
            </div>
          </div>
        </Card>

        {/* 内容信息 */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">内容信息</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                法规摘要 <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formData.summary}
                onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
                placeholder="简要说明法规的主要内容和适用范围"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                建议在100-200字之间
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                法规全文 <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                rows={15}
                placeholder="输入法规的完整内容，可以包含章节、条款等"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                支持分段、分条款录入
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                附件链接
              </label>
              <input
                type="url"
                value={formData.attachmentUrl}
                onChange={(e) => setFormData({ ...formData, attachmentUrl: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="例如：https://example.com/regulation.pdf"
              />
              <p className="text-xs text-gray-500 mt-1">
                可添加PDF或其他格式的法规文件链接
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                标签
              </label>
              <input
                type="text"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="多个标签用逗号分隔，例如：增值税,税收法规,国务院令"
              />
              <p className="text-xs text-gray-500 mt-1">
                添加关键词标签，便于分类和搜索
              </p>
            </div>
          </div>
        </Card>

        {/* 提交按钮 */}
        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/tax-regulations')}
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

export default TaxRegulationFormPage
