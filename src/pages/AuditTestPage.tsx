import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { CheckCircle, XCircle, FileText } from 'lucide-react'
import { auditStreamerInvoice } from '@/services/streamerInvoiceAuditService'
import type { Invoice } from '@/types'

/**
 * 主播发票审核功能测试页面
 */
const AuditTestPage = () => {
  const [sellerName, setSellerName] = useState('杭州某某网络主播工作室')
  const [category, setCategory] = useState('直播推广服务费')
  const [amount, setAmount] = useState('50000')
  const [result, setResult] = useState<any>(null)

  const handleTest = () => {
    const testInvoice: Invoice = {
      id: 'test_' + Date.now(),
      code: '044031900111',
      number: '12345678',
      type: '增值税普通发票',
      issueDate: '2024-12-08',
      amount: parseFloat(amount),
      purchaserName: '测试企业',
      sellerName: sellerName,
      sellerTaxId: '91330000MA2xxxxx',
      category: category,
      expenseCategory: '推广宣传费',
      status: 'pending_review',
      uploadUserId: '1',
      uploadUserName: '测试用户',
      uploadTime: new Date().toISOString()
    }

    console.log('🧪 测试发票:', testInvoice)
    const auditResult = auditStreamerInvoice(testInvoice)
    console.log('📋 审核结果:', auditResult)
    
    setResult(auditResult)
  }

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">主播发票审核功能测试</h1>
        <p className="text-gray-600 mt-1">测试自动审核功能是否正常工作</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>测试发票信息</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              销方名称
            </label>
            <Input
              value={sellerName}
              onChange={(e) => setSellerName(e.target.value)}
              placeholder="杭州某某网络主播工作室"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              开票内容
            </label>
            <Input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="直播推广服务费"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              金额（元）
            </label>
            <Input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="50000"
            />
          </div>

          <Button onClick={handleTest} className="w-full" size="lg">
            <FileText size={18} className="mr-2" />
            开始测试审核
          </Button>
        </CardContent>
      </Card>

      {result && (
        <Card className={
          result.passed 
            ? 'border-2 border-green-200 bg-green-50' 
            : 'border-2 border-red-200 bg-red-50'
        }>
          <CardContent className="pt-6">
            <div className="flex items-start gap-4 mb-4">
              {result.passed ? (
                <CheckCircle className="text-green-600 flex-shrink-0" size={48} />
              ) : (
                <XCircle className="text-red-600 flex-shrink-0" size={48} />
              )}
              <div className="flex-1">
                <h3 className={`text-xl font-bold mb-2 ${
                  result.passed ? 'text-green-900' : 'text-red-900'
                }`}>
                  {result.passed ? '✅ 审核通过' : '❌ 审核不通过'}
                </h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <strong>匹配法规：</strong>
                    <Badge variant="outline" className="ml-2">
                      {result.matchedRegulations.length} 条
                    </Badge>
                  </div>
                  {result.warnings && result.warnings.length > 0 && (
                    <div>
                      <strong>警告：</strong>
                      <Badge variant="warning" className="ml-2">
                        {result.warnings.length} 项
                      </Badge>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {!result.passed && result.rejectionReason && (
              <div className="mt-4 p-4 bg-white rounded-lg border border-red-200">
                <h4 className="font-medium text-red-900 mb-2">拒绝原因：</h4>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">
                  {result.rejectionReason.reason}
                </p>
              </div>
            )}

            {result.matchedRegulations.length > 0 && (
              <div className="mt-4 p-4 bg-white rounded-lg border border-gray-200">
                <h4 className="font-medium text-gray-900 mb-2">
                  匹配的税法规定：
                </h4>
                <ul className="space-y-2 text-sm">
                  {result.matchedRegulations.map((reg: any, idx: number) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Badge variant="outline" className="text-xs">
                        {reg.code}
                      </Badge>
                      <span className="flex-1">{reg.title}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.warnings && result.warnings.length > 0 && (
              <div className="mt-4 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <h4 className="font-medium text-yellow-900 mb-2">警告信息：</h4>
                <ul className="space-y-1 text-sm text-yellow-800">
                  {result.warnings.map((warning: string, idx: number) => (
                    <li key={idx}>• {warning}</li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-6">
          <h4 className="font-medium text-blue-900 mb-2">使用说明</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• 输入包含"主播"、"直播"等关键词的发票信息</li>
            <li>• 点击"开始测试审核"按钮</li>
            <li>• 查看审核结果和匹配的税法规定</li>
            <li>• 打开浏览器控制台查看详细日志</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}

export default AuditTestPage
