import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Save, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card } from '@/components/ui/Card'
import type { Enterprise, InvoiceCollectionType } from '@/types/invoiceCollection'

// 模拟企业数据
const mockEnterprises: Enterprise[] = [
  {
    id: 'ent001',
    name: '北京某某科技有限公司',
    taxId: '91110108MA01234567',
    status: 'active',
    industryType: '软件和信息技术服务业',
    createdAt: '2024-01-01',
  },
  {
    id: 'ent002',
    name: '上海某某贸易有限公司',
    taxId: '91310115MA01234568',
    status: 'active',
    industryType: '批发业',
    createdAt: '2024-01-15',
  },
  {
    id: 'ent003',
    name: '广州某某制造有限公司',
    taxId: '91440101MA01234569',
    status: 'active',
    industryType: '通用设备制造业',
    createdAt: '2024-02-01',
  },
]

const InvoiceCollectionFormPage = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    taskName: '',
    enterpriseId: '',
    collectionType: 'input' as InvoiceCollectionType,
    startDate: '',
    endDate: '',
    remark: '',
  })

  const selectedEnterprise = mockEnterprises.find(e => e.id === formData.enterpriseId)

  const validateForm = () => {
    if (!formData.taskName.trim()) {
      setError('请输入任务名称')
      return false
    }
    if (!formData.enterpriseId) {
      setError('请选择企业')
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
      
      // TODO: 调用API创建任务
      console.log('创建采集任务:', formData)
      
      // 模拟延迟
      await new Promise(resolve => setTimeout(resolve, 500))
      
      navigate('/invoice-collection')
    } catch (error: any) {
      console.error('创建任务失败:', error)
      setError(error.message || '创建任务失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-6">
      <div className="max-w-4xl mx-auto px-6">
        {/* 页面头部 */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate('/invoice-collection')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回列表
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">新建发票采集任务</h1>
          <p className="text-gray-500 mt-1">配置企业和采集时间范围，发起进项发票采集</p>
        </div>

        {/* 错误提示 */}
        {error && (
          <Card className="mb-6 p-4 bg-red-50 border-red-200">
            <div className="flex items-center gap-2 text-red-800">
              <AlertCircle className="h-5 w-5" />
              <span>{error}</span>
            </div>
          </Card>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 基本信息 */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">基本信息</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  任务名称 <span className="text-red-500">*</span>
                </label>
                <Input
                  value={formData.taskName}
                  onChange={(e) => setFormData({ ...formData, taskName: e.target.value })}
                  placeholder="请输入任务名称，如：2024年12月进项发票采集"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  票据类型 <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="collectionType"
                      value="input"
                      checked={formData.collectionType === 'input'}
                      onChange={(e) => setFormData({ ...formData, collectionType: e.target.value as InvoiceCollectionType })}
                      className="w-4 h-4"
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
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-gray-700">销项发票</span>
                  </label>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  进项发票：企业购买商品或服务取得的发票；销项发票：企业销售商品或服务开具的发票
                </p>
              </div>
            </div>
          </Card>

          {/* 企业选择 */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">选择企业 <span className="text-red-500">*</span></h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  请选择要采集票据的企业
                </label>
                <select
                  value={formData.enterpriseId}
                  onChange={(e) => setFormData({ ...formData, enterpriseId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">请选择企业</option>
                  {mockEnterprises.map(ent => (
                    <option key={ent.id} value={ent.id}>
                      {ent.name} ({ent.taxId})
                    </option>
                  ))}
                </select>
              </div>

              {selectedEnterprise && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="text-sm font-medium text-blue-900 mb-2">企业信息</h3>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-gray-600">企业名称：</span>
                      <span className="text-gray-900">{selectedEnterprise.name}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">纳税人识别号：</span>
                      <span className="text-gray-900">{selectedEnterprise.taxId}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">行业类型：</span>
                      <span className="text-gray-900">{selectedEnterprise.industryType || '-'}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">状态：</span>
                      <span className={selectedEnterprise.status === 'active' ? 'text-green-600' : 'text-gray-600'}>
                        {selectedEnterprise.status === 'active' ? '正常' : '停用'}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* 时间范围 */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">采集时间范围 <span className="text-red-500">*</span></h2>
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
            <p className="text-xs text-gray-500 mt-2">
              将采集该时间范围内的发票数据
            </p>
          </Card>

          {/* 备注 */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">备注</h2>
            <div>
              <textarea
                value={formData.remark}
                onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="选填，记录任务相关说明..."
              />
            </div>
          </Card>

          {/* 操作按钮 */}
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/invoice-collection')}
              disabled={loading}
            >
              取消
            </Button>
            <Button type="submit" disabled={loading}>
              <Save className="h-4 w-4 mr-2" />
              {loading ? '创建中...' : '创建任务'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default InvoiceCollectionFormPage
