import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Save, X } from 'lucide-react'
import type { Invoice, AuditRule } from '@/types'
import { matchExpenseCategory } from '@/services/expenseCategoryMatcher'
import { useExpenseMappingStore } from '@/store/expenseMappingStore'
import { api } from '@/lib/api'

interface InvoiceEditDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  invoice: Invoice | null
  onSave: (invoice: Invoice) => void
}

/**
 * 发票编辑对话框
 * 支持编辑发票的所有关键字段
 */
const InvoiceEditDialog = ({ open, onOpenChange, invoice, onSave }: InvoiceEditDialogProps) => {
  const [formData, setFormData] = useState<Invoice | null>(null)
  const [hasChanges, setHasChanges] = useState(false)
  const [auditRules, setAuditRules] = useState<AuditRule[]>([])
  const { mappings } = useExpenseMappingStore()
  
  // 从API加载审核规则
  useEffect(() => {
    const loadAuditRules = async () => {
      try {
        const response = await api.auditRules.list()
        setAuditRules(response.data || [])
      } catch (error) {
        console.error('加载审核规则失败:', error)
      }
    }
    loadAuditRules()
  }, [])
  
  // 获取所有唯一的费用分类
  const expenseCategories = Array.from(new Set(mappings.map(m => m.expenseCategory)))

  useEffect(() => {
    if (invoice) {
      setFormData({ ...invoice })
      setHasChanges(false)
    }
  }, [invoice])

  const handleChange = (field: keyof Invoice, value: any) => {
    if (!formData) return
    
    setFormData({
      ...formData,
      [field]: value
    })
    setHasChanges(true)
    
    // 如果修改了开票内容，自动重新匹配费用分类
    if (field === 'category') {
      const newExpenseCategory = matchExpenseCategory(value as string)
      if (newExpenseCategory) {
        setFormData(prev => prev ? {
          ...prev,
          [field]: value,
          expenseCategory: newExpenseCategory
        } : null)
      }
    }
  }

  const handleSave = () => {
    if (!formData) return
    
    onSave(formData)
    onOpenChange(false)
  }

  const handleCancel = () => {
    if (hasChanges) {
      if (confirm('有未保存的修改，确定要关闭吗？')) {
        onOpenChange(false)
      }
    } else {
      onOpenChange(false)
    }
  }

  if (!formData) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[85vw] max-w-5xl max-h-[80vh] flex flex-col mx-16 my-4">
        <DialogHeader className="flex-shrink-0 px-6 pt-6">
          <DialogTitle className="flex items-center gap-2">
            编辑发票信息
            {hasChanges && (
              <Badge variant="warning" className="text-xs">
                未保存
              </Badge>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 px-6 py-4 overflow-y-auto flex-1">
          {/* 基本信息 */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">基本信息</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  发票代码 <span className="text-red-500">*</span>
                </label>
                <Input
                  value={formData.code}
                  onChange={(e) => handleChange('code', e.target.value)}
                  placeholder="请输入发票代码"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  发票号码 <span className="text-red-500">*</span>
                </label>
                <Input
                  value={formData.number}
                  onChange={(e) => handleChange('number', e.target.value)}
                  placeholder="请输入发票号码"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  发票类型
                </label>
                <Input
                  value={formData.type}
                  onChange={(e) => handleChange('type', e.target.value)}
                  placeholder="如：增值税专用发票"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  开票日期
                </label>
                <Input
                  type="date"
                  value={formData.issueDate}
                  onChange={(e) => handleChange('issueDate', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  金额 <span className="text-red-500">*</span>
                </label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => handleChange('amount', parseFloat(e.target.value))}
                  placeholder="请输入金额"
                />
              </div>
            </div>
          </div>

          {/* 购方信息 */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">购方信息</h3>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  购方名称
                </label>
                <Input
                  value={formData.purchaserName}
                  onChange={(e) => handleChange('purchaserName', e.target.value)}
                  placeholder="请输入购方名称"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  购方税号
                </label>
                <Input
                  value={formData.purchaserTaxId || ''}
                  onChange={(e) => handleChange('purchaserTaxId', e.target.value)}
                  placeholder="请输入购方税号"
                />
              </div>
            </div>
          </div>

          {/* 销方信息 */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">销方信息</h3>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  销方名称 <span className="text-red-500">*</span>
                </label>
                <Input
                  value={formData.sellerName}
                  onChange={(e) => handleChange('sellerName', e.target.value)}
                  placeholder="请输入销方名称"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  销方税号
                </label>
                <Input
                  value={formData.sellerTaxId || ''}
                  onChange={(e) => handleChange('sellerTaxId', e.target.value)}
                  placeholder="请输入销方税号"
                />
              </div>
            </div>
          </div>

          {/* 发票内容 */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">发票内容</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  开票内容
                </label>
                <textarea
                  value={formData.category}
                  onChange={(e) => handleChange('category', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  rows={3}
                  placeholder="请输入开票内容"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  费用分类
                  {formData.expenseCategory && (
                    <span className="ml-2 text-xs text-blue-600">(自动匹配)</span>
                  )}
                </label>
                <select
                  value={formData.expenseCategory || ''}
                  onChange={(e) => handleChange('expenseCategory', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
                >
                  <option value="">请选择费用分类</option>
                  {expenseCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  修改开票内容后会自动重新匹配费用分类
                </p>
              </div>
            </div>
          </div>

          {/* 审核状态 */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">审核状态</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  当前状态
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                >
                  <option value="pending_review">待审核</option>
                  <option value="pending_supplement">待补充</option>
                  <option value="approved">已通过</option>
                  <option value="rejected">已拒绝</option>
                  <option value="exception">异常</option>
                </select>
              </div>
              {formData.exceptionReasons && formData.exceptionReasons.length > 0 && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    异常原因
                  </label>
                  <div className="space-y-1">
                    {formData.exceptionReasons.map((reason, index) => (
                      <div key={index} className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                        • {reason}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 命中规则（待补充和拒绝状态优先显示） */}
          {(() => {
            const isRejected = formData.status === 'rejected'
            const isPendingSupplement = formData.status === 'pending_supplement'
            const isFailedStatus = isRejected || isPendingSupplement
            const hasTriggeredRules = formData.triggeredRuleIds && formData.triggeredRuleIds.length > 0
            const hasMatchedRules = formData.matchedRuleIds && formData.matchedRuleIds.length > 0
            
            // 待补充或拒绝状态：优先显示命中规则
            if (isFailedStatus && hasTriggeredRules) {
              const titleColor = isRejected ? 'text-red-600' : 'text-orange-600'
              const bgColor = isRejected ? 'bg-red-50' : 'bg-orange-50'
              const borderColor = isRejected ? 'border-red-200' : 'border-orange-200'
              const badgeVariant = isRejected ? 'destructive' : 'warning'
              
              return (
                <div>
                  <h3 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
                    <span className={titleColor}>⚠️ 命中规则</span>
                    <span className="text-xs text-gray-500">（导致{isRejected ? '拒绝' : '待补充'}）</span>
                  </h3>
                  <div className="space-y-2">
                    {formData.triggeredRuleIds!.map(ruleId => {
                      const rule = auditRules.find(r => r.id === ruleId)
                      return rule ? (
                        <div key={ruleId} className={`${bgColor} border ${borderColor} rounded-md p-3`}>
                          <div className="flex items-start gap-2">
                            <Badge variant={badgeVariant} className="text-xs">
                              {rule.id}
                            </Badge>
                            <div className="flex-1">
                              <div className="text-sm font-medium text-gray-900">{rule.name}</div>
                              <div className="text-xs text-gray-600 mt-1">{rule.description}</div>
                            </div>
                          </div>
                        </div>
                      ) : null
                    })}
                  </div>
                </div>
              )
            }
            
            // 其他状态：显示匹配的命中规则
            if (hasMatchedRules) {
              return (
                <div>
                  <h3 className="text-sm font-medium text-gray-900 mb-3">匹配的命中规则</h3>
                  <div className="space-y-2">
                    {formData.matchedRuleIds!.map(ruleId => {
                      const rule = auditRules.find(r => r.id === ruleId)
                      return rule ? (
                        <div key={ruleId} className="bg-blue-50 border border-blue-200 rounded-md p-3">
                          <div className="flex items-start gap-2">
                            <Badge variant="default" className="text-xs">
                              {rule.id}
                            </Badge>
                            <div className="flex-1">
                              <div className="text-sm font-medium text-gray-900">{rule.name}</div>
                              <div className="text-xs text-gray-600 mt-1">{rule.description}</div>
                            </div>
                          </div>
                        </div>
                      ) : null
                    })}
                  </div>
                </div>
              )
            }
            
            return null
          })()}
        </div>

        <DialogFooter className="flex-shrink-0 border-t px-6 py-4">
          <Button variant="outline" onClick={handleCancel}>
            <X size={16} className="mr-1" />
            取消
          </Button>
          <Button onClick={handleSave} disabled={!hasChanges}>
            <Save size={16} className="mr-1" />
            保存修改
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default InvoiceEditDialog
