import { useParams } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { CheckCircle, XCircle, FileText } from 'lucide-react'
import { mockInvoices } from '@/data/mockData'
import { formatCurrency, formatDateTime } from '@/lib/utils'

const InvoiceDetailPage = () => {
  const { id } = useParams()
  const invoice = mockInvoices.find(inv => inv.id === id)

  if (!invoice) {
    return <div className="p-6">发票不存在</div>
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">发票详情</h1>
          <p className="text-gray-600 mt-1">发票代码: {invoice.code} - {invoice.number}</p>
        </div>
        <Badge variant={
          invoice.status === 'approved' ? 'success' :
          invoice.status === 'rejected' ? 'destructive' :
          invoice.status === 'exception' ? 'warning' : 'default'
        }>
          {invoice.status === 'approved' ? '已通过' :
           invoice.status === 'rejected' ? '不通过' :
           invoice.status === 'exception' ? '异常' : '待审核'}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>发票影像</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="aspect-[3/4] bg-gray-100 rounded-lg flex items-center justify-center">
              <FileText size={48} className="text-gray-400" />
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>基本信息</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-600">发票代码</label>
                  <div className="font-medium">{invoice.code}</div>
                </div>
                <div>
                  <label className="text-sm text-gray-600">发票号码</label>
                  <div className="font-medium">{invoice.number}</div>
                </div>
                <div>
                  <label className="text-sm text-gray-600">发票类型</label>
                  <div className="font-medium">{invoice.type}</div>
                </div>
                <div>
                  <label className="text-sm text-gray-600">开票日期</label>
                  <div className="font-medium">{invoice.issueDate}</div>
                </div>
                <div>
                  <label className="text-sm text-gray-600">金额</label>
                  <div className="font-medium text-lg text-primary">{formatCurrency(invoice.amount)}</div>
                </div>
                <div>
                  <label className="text-sm text-gray-600">类目</label>
                  <div className="font-medium">{invoice.category}</div>
                </div>
              </div>
              <div>
                <label className="text-sm text-gray-600">购方名称</label>
                <div className="font-medium">{invoice.purchaserName}</div>
              </div>
              <div>
                <label className="text-sm text-gray-600">销方名称</label>
                <div className="font-medium">{invoice.sellerName}</div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>AI审核结果</CardTitle>
            </CardHeader>
            <CardContent>
              {invoice.exceptionReasons && invoice.exceptionReasons.length > 0 ? (
                <div className="space-y-2">
                  {invoice.exceptionReasons.map((reason, idx) => (
                    <div key={idx} className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-md">
                      <XCircle className="text-red-600 mt-0.5" size={18} />
                      <span className="text-sm text-red-700">{reason}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-md">
                  <CheckCircle className="text-green-600" size={18} />
                  <span className="text-sm text-green-700">审核通过，未发现异常</span>
                </div>
              )}
              {invoice.aiReviewTime && (
                <div className="mt-3 text-sm text-gray-600">
                  审核时间: {formatDateTime(invoice.aiReviewTime)}
                </div>
              )}
            </CardContent>
          </Card>

          {invoice.status === 'exception' && (
            <Card>
              <CardHeader>
                <CardTitle>人工复核</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <textarea
                    className="w-full p-3 border rounded-md"
                    rows={4}
                    placeholder="填写复核意见..."
                  />
                  <div className="flex gap-2">
                    <Button>
                      <CheckCircle size={18} className="mr-2" />
                      通过
                    </Button>
                    <Button variant="destructive">
                      <XCircle size={18} className="mr-2" />
                      退回
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

export default InvoiceDetailPage
