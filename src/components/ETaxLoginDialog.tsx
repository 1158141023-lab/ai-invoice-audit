import { useState } from 'react'
import { Save, AlertCircle, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/Dialog'
import { useETaxStore } from '@/store/etaxStore'

interface ETaxLoginDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

type LoginMode = 'enterprise' | 'agent'

const ETaxLoginDialog: React.FC<ETaxLoginDialogProps> = ({
  open,
  onOpenChange,
  onSuccess,
}) => {
  const { login } = useETaxStore()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [loginMode, setLoginMode] = useState<LoginMode>('enterprise')
  const [formData, setFormData] = useState({
    province: '',
    taxId: '',
    username: '',
    password: '',
  })

  // 省份列表
  const provinces = [
    '北京', '天津', '河北', '山西', '内蒙古',
    '辽宁', '吉林', '黑龙江',
    '上海', '江苏', '浙江', '安徽', '福建', '江西', '山东',
    '河南', '湖北', '湖南', '广东', '广西', '海南',
    '重庆', '四川', '贵州', '云南', '西藏',
    '陕西', '甘肃', '青海', '宁夏', '新疆',
  ]

  const validateForm = () => {
    if (!formData.province) {
      setError('请选择省份')
      return false
    }
    if (!formData.taxId) {
      setError('请输入纳税人识别号')
      return false
    }
    if (!formData.username) {
      setError('请输入账号')
      return false
    }
    if (!formData.password) {
      setError('请输入密码')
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
      
      // TODO: 调用RPA登录API
      const loginData = {
        ...formData,
        loginMode,
      }
      
      console.log('电子税务局登录:', loginData)
      
      // 模拟RPA登录延迟
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // 更新登录状态
      login({
        province: formData.province,
        taxId: formData.taxId,
        username: formData.username,
        loginMode,
      })
      
      // 成功后关闭弹窗
      onOpenChange(false)
      onSuccess?.()
      
      // 重置表单
      setFormData({
        province: '',
        taxId: '',
        username: '',
        password: '',
      })
      setLoginMode('enterprise')
    } catch (error: any) {
      console.error('登录失败:', error)
      setError(error.message || '登录失败，请检查账号密码')
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    if (!loading) {
      onOpenChange(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogClose onClick={handleClose} />
        
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ExternalLink className="text-blue-600" size={20} />
            电子税务局登录
          </DialogTitle>
          <DialogDescription>
            通过RPA自动登录全国电子税务局
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="px-6 py-4 space-y-4">
            {/* 错误提示 */}
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-800">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span className="text-sm">{error}</span>
              </div>
            )}

            {/* 登录模式切换 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                登录模式 <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="loginMode"
                    value="enterprise"
                    checked={loginMode === 'enterprise'}
                    onChange={(e) => setLoginMode(e.target.value as LoginMode)}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="text-sm text-gray-700">企业业务</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="loginMode"
                    value="agent"
                    checked={loginMode === 'agent'}
                    onChange={(e) => setLoginMode(e.target.value as LoginMode)}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="text-sm text-gray-700">代理业务</span>
                </label>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {loginMode === 'enterprise' ? '企业自行办理税务业务' : '税务代理机构代理办理业务'}
              </p>
            </div>

            {/* 省份选择 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                选择省份 <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.province}
                onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">请选择省份</option>
                {provinces.map(province => (
                  <option key={province} value={province}>{province}</option>
                ))}
              </select>
            </div>

            {/* 纳税人识别号 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                纳税人识别号 <span className="text-red-500">*</span>
              </label>
              <Input
                type="text"
                value={formData.taxId}
                onChange={(e) => setFormData({ ...formData, taxId: e.target.value })}
                placeholder="请输入18位纳税人识别号"
                maxLength={18}
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                统一社会信用代码或纳税人识别号
              </p>
            </div>

            {/* 账号 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                账号 <span className="text-red-500">*</span>
              </label>
              <Input
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                placeholder="请输入登录账号"
                required
              />
            </div>

            {/* 密码 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                密码 <span className="text-red-500">*</span>
              </label>
              <Input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="请输入登录密码"
                required
              />
            </div>

            {/* 提示信息 */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-xs text-blue-800">
                <strong>温馨提示：</strong>
                <br />
                1. 系统将通过RPA自动登录电子税务局
                <br />
                2. 登录成功后可进行发票采集等操作
                <br />
                3. 请确保您的账号密码正确且具有相应权限
              </p>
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
              {loading ? (
                <>
                  <span className="inline-block animate-spin mr-2">⏳</span>
                  登录中...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  登录
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default ETaxLoginDialog
