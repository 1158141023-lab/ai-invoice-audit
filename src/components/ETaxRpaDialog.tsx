import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Bot, Calendar, Download, Loader2, AlertCircle } from 'lucide-react'
import { useETaxStore } from '@/store/etaxStore'
import { etaxRpaService, type ETaxRpaConfig } from '@/services/etaxRpaService'
import ETaxLoginDialog from './ETaxLoginDialog'

interface ETaxRpaDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onTaskCreated?: (taskId: string) => void
}

const ETaxRpaDialog = ({ open, onOpenChange, onTaskCreated }: ETaxRpaDialogProps) => {
  const { isLoggedIn, loginInfo, checkLoginStatus } = useETaxStore()
  const [loading, setLoading] = useState(false)
  const [checkingLogin, setCheckingLogin] = useState(false)
  const [showLoginDialog, setShowLoginDialog] = useState(false)
  
  // 默认查询最近一个月
  const today = new Date()
  const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate())
  
  const [formData, setFormData] = useState<ETaxRpaConfig>({
    province: loginInfo?.province || '',
    taxId: loginInfo?.taxId || '',
    startDate: lastMonth.toISOString().split('T')[0],
    endDate: today.toISOString().split('T')[0],
    invoiceType: 'input',
    autoDownloadPdf: true,
  })

  // 当对话框打开时，检查登录状态
  useEffect(() => {
    if (open) {
      checkETaxLoginStatus()
    }
  }, [open])

  // 检查电子税务局登录状态
  const checkETaxLoginStatus = async () => {
    setCheckingLogin(true)
    try {
      await checkLoginStatus()
      
      // 检查后如果未登录，自动打开登录弹窗
      if (!isLoggedIn) {
        console.log('⚠️ 电子税务局未登录，跳转到登录页面')
        setShowLoginDialog(true)
        // 暂时关闭 RPA 配置弹窗
        onOpenChange(false)
      }
    } catch (error) {
      console.error('检查登录状态失败:', error)
    } finally {
      setCheckingLogin(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!isLoggedIn) {
      alert('请先登录电子税务局')
      return
    }

    setLoading(true)
    try {
      // 使用模拟模式（开发阶段）
      const { taskId } = await etaxRpaService.mockStartTask(formData)
      
      console.log('✅ RPA任务已创建:', taskId)
      alert(`RPA任务已创建！\n任务ID: ${taskId}\n\n系统将自动查询并下载进项发票PDF。`)
      
      onTaskCreated?.(taskId)
      onOpenChange(false)
      
      // 重置表单
      setFormData({
        ...formData,
        startDate: lastMonth.toISOString().split('T')[0],
        endDate: today.toISOString().split('T')[0],
      })
    } catch (error) {
      console.error('创建RPA任务失败:', error)
      alert('创建任务失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Bot className="text-blue-600" size={24} />
              RPA 自动化 - 进项发票采集
            </DialogTitle>
          </DialogHeader>

        {checkingLogin ? (
          <div className="py-8 text-center">
            <Loader2 size={32} className="mx-auto mb-4 animate-spin text-blue-600" />
            <p className="text-gray-600">正在检查电子税务局登录状态...</p>
          </div>
        ) : !isLoggedIn ? (
          <div className="py-8 text-center">
            <AlertCircle size={48} className="mx-auto mb-4 text-orange-500" />
            <p className="text-gray-900 font-medium mb-2">电子税务局未登录</p>
            <p className="text-gray-600 text-sm mb-4">使用 RPA 功能需要先登录电子税务局</p>
            <Button 
              onClick={() => {
                setShowLoginDialog(true)
                onOpenChange(false)
              }}
            >
              去登录
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* 登录信息显示 */}
            <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="success" className="text-xs">已登录</Badge>
                <span className="text-sm font-medium text-gray-900">{loginInfo?.province}</span>
              </div>
              <div className="text-xs text-gray-600 font-mono">{loginInfo?.taxId}</div>
            </div>

            {/* 发票类型 */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">发票类型</label>
              <div className="flex gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="invoiceType"
                    value="input"
                    checked={formData.invoiceType === 'input'}
                    onChange={(e) => setFormData({ ...formData, invoiceType: e.target.value as 'input' })}
                    className="w-4 h-4"
                  />
                  <span className="text-sm">进项发票</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="invoiceType"
                    value="output"
                    checked={formData.invoiceType === 'output'}
                    onChange={(e) => setFormData({ ...formData, invoiceType: e.target.value as 'output' })}
                    className="w-4 h-4"
                  />
                  <span className="text-sm">销项发票</span>
                </label>
              </div>
            </div>

            {/* 时间范围 */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label htmlFor="startDate" className="text-sm font-medium text-gray-700 flex items-center gap-1">
                  <Calendar size={14} />
                  开票日期（起）
                </label>
                <Input
                  id="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="endDate" className="text-sm font-medium text-gray-700 flex items-center gap-1">
                  <Calendar size={14} />
                  开票日期（止）
                </label>
                <Input
                  id="endDate"
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  required
                />
              </div>
            </div>

            {/* 自动下载PDF */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.autoDownloadPdf}
                  onChange={(e) => setFormData({ ...formData, autoDownloadPdf: e.target.checked })}
                  className="w-4 h-4"
                />
                <span className="text-sm font-medium">自动下载发票PDF文件</span>
              </label>
              <p className="text-xs text-gray-500 ml-6">
                勾选后，RPA 将自动下载所有查询到的发票PDF文件到本地
              </p>
            </div>

            {/* 功能说明 */}
            <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
              <h4 className="text-sm font-medium text-gray-900 mb-2">RPA 自动化流程：</h4>
              <ol className="text-xs text-gray-600 space-y-1 ml-4 list-decimal">
                <li>自动登录电子发票服务平台</li>
                <li>根据时间范围查询进项发票</li>
                <li>批量导出发票数据（Excel）</li>
                <li>逐张下载发票PDF文件</li>
                <li>保存到本地并同步到系统</li>
              </ol>
            </div>

            {/* 按钮 */}
            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={loading}
              >
                取消
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 size={16} className="mr-2 animate-spin" />
                    启动中...
                  </>
                ) : (
                  <>
                    <Download size={16} className="mr-2" />
                    启动 RPA 任务
                  </>
                )}
              </Button>
            </div>
          </form>
        )}
        </DialogContent>
      </Dialog>

      {/* 电子税务局登录弹窗 */}
      <ETaxLoginDialog
        open={showLoginDialog}
        onOpenChange={setShowLoginDialog}
        onSuccess={async () => {
          console.log('✅ 电子税务局登录成功，重新打开 RPA 配置窗口')
          // 登录成功后，关闭登录弹窗
          setShowLoginDialog(false)
          // 重新打开 RPA 配置弹窗
          onOpenChange(true)
          // 刷新登录状态
          await checkLoginStatus()
        }}
      />
    </>
  )
}

export default ETaxRpaDialog
