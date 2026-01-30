import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { CheckCircle, XCircle, FileText, ArrowLeft, ExternalLink, Download } from 'lucide-react'
import { useInvoiceStore } from '@/store/invoiceStore'
import { formatCurrency, formatDateTime } from '@/lib/utils'

const InvoiceDetailPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getInvoiceById } = useInvoiceStore()
  const invoice = getInvoiceById(id || '')

  if (!invoice) {
    return (
      <div className="p-6">
        <div className="max-w-md mx-auto mt-20 text-center">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="text-gray-400" size={40} />
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">发票不存在</h2>
          <p className="text-gray-600 mb-6">未找到该发票信息，可能已被删除或ID错误</p>
          <Button onClick={() => navigate('/invoices')}>
            <ArrowLeft size={18} className="mr-2" />
            返回发票列表
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* 返回按钮 */}
      <div>
        <Button 
          variant="ghost" 
          onClick={() => navigate('/invoices')}
          className="mb-4 -ml-2"
        >
          <ArrowLeft size={18} className="mr-2" />
          返回发票列表
        </Button>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">发票详情</h1>
          <p className="text-gray-600 mt-1">发票代码: {invoice.code || '-'} - {invoice.number}</p>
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
            <div className="flex items-center justify-between">
              <CardTitle>发票影像</CardTitle>
              {invoice.fileUrl && (
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => window.open(invoice.fileUrl, '_blank')}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    <ExternalLink size={14} className="mr-1" />
                    查看原始文件
                  </Button>
                  {invoice.fileName && (
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => {
                        const link = document.createElement('a');
                        link.href = invoice.fileUrl!;
                        link.download = invoice.fileName!;
                        link.click();
                      }}
                    >
                      <Download size={14} className="mr-1" />
                      下载
                    </Button>
                  )}
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {invoice.imageUrl ? (
              <div className="space-y-3">
                <div className="aspect-[3/4] bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                  <img 
                    src={invoice.imageUrl} 
                    alt={`发票 ${invoice.number}`}
                    className="w-full h-full object-contain"
                  />
                </div>
                {invoice.fileName && (
                  <div className="text-xs text-gray-500 flex items-center justify-between">
                    <span className="truncate flex-1" title={invoice.fileName}>
                      <FileText size={12} className="inline mr-1" />
                      {invoice.fileName}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="aspect-[3/4] bg-gray-100 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <FileText size={48} className="text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">暂无发票影像</p>
                </div>
              </div>
            )}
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
                  <div className="font-medium">{invoice.code || '-'}</div>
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
              {invoice.invoiceItems && (
                <div>
                  <label className="text-sm text-gray-600">开票内容</label>
                  <div className="font-medium text-gray-900 whitespace-pre-wrap">{invoice.invoiceItems}</div>
                </div>
              )}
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
