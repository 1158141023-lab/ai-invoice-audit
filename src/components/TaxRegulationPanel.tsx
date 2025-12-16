import { AlertTriangle, BookOpen, FileText, Info, XCircle } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import type { TaxRegulation, InvoiceRejectionReason } from '@/types'

interface TaxRegulationPanelProps {
  regulations: TaxRegulation[]
  rejectionReason?: InvoiceRejectionReason
  variant?: 'warning' | 'error' | 'info'
}

/**
 * 税法规定展示面板
 * 用于展示发票审核相关的税法依据
 */
const TaxRegulationPanel = ({ 
  regulations, 
  rejectionReason,
  variant = 'warning' 
}: TaxRegulationPanelProps) => {
  if (regulations.length === 0 && !rejectionReason) {
    return null
  }

  const variantStyles = {
    warning: {
      bg: 'bg-orange-50',
      border: 'border-orange-200',
      icon: AlertTriangle,
      iconColor: 'text-orange-600',
      titleColor: 'text-orange-900',
      badgeVariant: 'warning' as const
    },
    error: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      icon: XCircle,
      iconColor: 'text-red-600',
      titleColor: 'text-red-900',
      badgeVariant: 'destructive' as const
    },
    info: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      icon: Info,
      iconColor: 'text-blue-600',
      titleColor: 'text-blue-900',
      badgeVariant: 'secondary' as const
    }
  }

  const style = variantStyles[variant]
  const Icon = style.icon

  return (
    <Card className={`${style.bg} ${style.border} border-2 overflow-hidden`}>
      <div className="p-4">
        {/* 标题 */}
        <div className="flex items-start gap-3 mb-4">
          <Icon className={`${style.iconColor} mt-1 flex-shrink-0`} size={24} />
          <div className="flex-1">
            <h3 className={`font-semibold ${style.titleColor} text-lg mb-1`}>
              {rejectionReason ? '发票不符合入账规定' : '税法规定提示'}
            </h3>
            {rejectionReason && (
              <p className="text-sm text-gray-700 mt-2">
                {rejectionReason.reason}
              </p>
            )}
          </div>
        </div>

        {/* 拒绝原因详情 */}
        {rejectionReason && (
          <div className="mb-4 p-4 bg-white rounded-lg border border-gray-200">
            <div className="prose prose-sm max-w-none">
              <pre className="whitespace-pre-wrap font-sans text-sm text-gray-700 leading-relaxed">
                {rejectionReason.details}
              </pre>
            </div>
          </div>
        )}

        {/* 相关税法规定列表 */}
        {regulations.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 mb-3">
              <BookOpen size={18} className="text-gray-600" />
              <h4 className="font-medium text-gray-900">
                相关税法规定 ({regulations.length}条)
              </h4>
            </div>

            {regulations.map((regulation, index) => (
              <div
                key={regulation.id}
                className="bg-white rounded-lg border border-gray-200 p-4"
              >
                {/* 法规标题 */}
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className="text-xs">
                        {regulation.code}
                      </Badge>
                      <Badge variant={style.badgeVariant} className="text-xs">
                        {regulation.category}
                      </Badge>
                    </div>
                    <h5 className="font-medium text-gray-900">
                      {index + 1}. {regulation.title}
                    </h5>
                  </div>
                  <FileText size={16} className="text-gray-400 flex-shrink-0 mt-1" />
                </div>

                {/* 法规内容 */}
                <p className="text-sm text-gray-700 leading-relaxed mb-3">
                  {regulation.content}
                </p>

                {/* 适用场景 */}
                <div className="flex items-start gap-2">
                  <span className="text-xs text-gray-500 font-medium whitespace-nowrap">
                    适用场景:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {regulation.applicableScenarios.map((scenario, idx) => (
                      <Badge
                        key={idx}
                        variant="secondary"
                        className="text-xs bg-gray-100"
                      >
                        {scenario}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* 法规来源 */}
                <div className="mt-2 pt-2 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                  <span>来源：{regulation.source}</span>
                  <span>生效日期：{regulation.effectiveDate}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 建议操作 */}
        {rejectionReason?.suggestedAction && (
          <div className="mt-4 p-4 bg-white rounded-lg border border-gray-200">
            <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
              <Info size={16} className="text-blue-600" />
              建议操作
            </h4>
            <pre className="whitespace-pre-wrap font-sans text-sm text-gray-700 leading-relaxed">
              {rejectionReason.suggestedAction}
            </pre>
          </div>
        )}
      </div>
    </Card>
  )
}

export default TaxRegulationPanel
