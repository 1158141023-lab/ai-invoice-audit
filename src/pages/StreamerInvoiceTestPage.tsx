import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { CheckCircle, XCircle, AlertTriangle, FileText } from 'lucide-react'
import { auditStreamerInvoice } from '@/services/streamerInvoiceAuditService'
import TaxRegulationPanel from '@/components/TaxRegulationPanel'
import type { Invoice } from '@/types'

/**
 * 互联网主播发票审核测试页面
 * 用于演示和测试主播发票自动审核功能
 */
const StreamerInvoiceTestPage = () => {
  const [testInvoice, setTestInvoice] = useState<Partial<Invoice>>({
    id: 'test_' + Date.now(),
    sellerName: '杭州某某网络主播工作室',
    category: '直播推广服务费',
    expenseCategory: '推广宣传费',
    amount: 50000,
    code: '044031900111',
    number: '12345678',
    type: '增值税普通发票',
    issueDate: '2024-12-01',
    purchaserName: '测试企业',
    status: 'pending_review',
    uploadUserId: '1',
    uploadUserName: '测试用户',
    uploadTime: new Date().toISOString()
  })

  const [auditResult, setAuditResult] = useState<ReturnType<typeof auditStreamerInvoice> | null>(null)

  // 预设测试案例
  const testCases = [
    {
      name: '主播工作室发票（应拒绝）',
      data: {
        sellerName: '杭州某某网络主播工作室',
        category: '直播推广服务费',
        expenseCategory: '推广宣传费',
        amount: 50000
      }
    },
    {
      name: 'MCN机构发票（警告）',
      data: {
        sellerName: '北京某某MCN文化传媒有限公司',
        category: '网络营销推广服务费',
        expenseCategory: '广告服务费',
        amount: 100000
      }
    },
    {
      name: '主播形象包装费（应拒绝）',
      data: {
        sellerName: '某某形象设计工作室',
        category: '主播形象包装费',
        expenseCategory: '其他费用',
        amount: 20000
      }
    },
    {
      name: '直播带货推广（应拒绝）',
      data: {
        sellerName: '上海某某网红经纪公司',
        category: '直播带货推广费',
        expenseCategory: '营销费用',
        amount: 80000
      }
    },
    {
      name: '正常企业服务（通过）',
      data: {
        sellerName: '北京某某科技有限公司',
        category: '软件开发服务费',
        expenseCategory: '技术服务费',
        amount: 50000
      }
    }
  ]

  const handleAudit = () => {
    const result = auditStreamerInvoice(testInvoice as Invoice)
    setAuditResult(result)
  }

  const loadTestCase = (testCase: typeof testCases[0]) => {
    setTestInvoice({
      ...testInvoice,
      ...testCase.data
    })
    setAuditResult(null)
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* 页面标题 */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">互联网主播发票审核测试</h1>
        <p className="text-gray-600 mt-1">测试基于财税法规的主播发票自动审核功能</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 左侧：测试输入 */}
        <div className="space-y-6">
          {/* 快速测试案例 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">快速测试案例</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {testCases.map((testCase, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => loadTestCase(testCase)}
                >
                  <FileText size={16} className="mr-2" />
                  {testCase.name}
                </Button>
              ))}
            </CardContent>
          </Card>

          {/* 发票信息输入 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">发票信息</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  销售方名称 *
                </label>
                <Input
                  value={testInvoice.sellerName || ''}
                  onChange={(e) => setTestInvoice({ ...testInvoice, sellerName: e.target.value })}
                  placeholder="如：某某主播工作室"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  开票内容 *
                </label>
                <Input
                  value={testInvoice.category || ''}
                  onChange={(e) => setTestInvoice({ ...testInvoice, category: e.target.value })}
                  placeholder="如：直播推广服务费"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  费用分类
                </label>
                <Input
                  value={testInvoice.expenseCategory || ''}
                  onChange={(e) => setTestInvoice({ ...testInvoice, expenseCategory: e.target.value })}
                  placeholder="如：推广宣传费"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  发票金额（元）*
                </label>
                <Input
                  type="number"
                  value={testInvoice.amount || 0}
                  onChange={(e) => setTestInvoice({ ...testInvoice, amount: Number(e.target.value) })}
                  placeholder="50000"
                />
              </div>

              <Button onClick={handleAudit} className="w-full" size="lg">
                开始审核
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* 右侧：审核结果 */}
        <div className="space-y-6">
          {auditResult && (
            <>
              {/* 审核结论 */}
              <Card className={
                auditResult.passed 
                  ? 'border-2 border-green-200 bg-green-50' 
                  : 'border-2 border-red-200 bg-red-50'
              }>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    {auditResult.passed ? (
                      <CheckCircle className="text-green-600 flex-shrink-0" size={48} />
                    ) : (
                      <XCircle className="text-red-600 flex-shrink-0" size={48} />
                    )}
                    <div className="flex-1">
                      <h3 className={`text-xl font-bold mb-2 ${
                        auditResult.passed ? 'text-green-900' : 'text-red-900'
                      }`}>
                        {auditResult.passed ? '审核通过' : '审核不通过'}
                      </h3>
                      <p className="text-gray-700">
                        {auditResult.passed 
                          ? '该发票符合入账规定，可以继续处理'
                          : '该发票不符合入账规定，建议拒绝'
                        }
                      </p>
                      
                      {/* 统计信息 */}
                      <div className="mt-4 flex gap-3">
                        <Badge variant="outline">
                          匹配法规：{auditResult.matchedRegulations.length}条
                        </Badge>
                        {auditResult.warnings && auditResult.warnings.length > 0 && (
                          <Badge variant="warning">
                            警告：{auditResult.warnings.length}项
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* 警告信息 */}
              {auditResult.warnings && auditResult.warnings.length > 0 && (
                <Card className="border-orange-200 bg-orange-50">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="text-orange-600 flex-shrink-0" size={20} />
                      <div className="flex-1">
                        <h4 className="font-medium text-orange-900 mb-2">审核警告</h4>
                        <ul className="space-y-1 text-sm text-orange-800">
                          {auditResult.warnings.map((warning, index) => (
                            <li key={index}>{warning}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* 税法规定面板 */}
              {(auditResult.matchedRegulations.length > 0 || auditResult.rejectionReason) && (
                <TaxRegulationPanel
                  regulations={auditResult.matchedRegulations}
                  rejectionReason={auditResult.rejectionReason}
                  variant={auditResult.passed ? 'warning' : 'error'}
                />
              )}
            </>
          )}

          {!auditResult && (
            <Card>
              <CardContent className="py-12 text-center text-gray-500">
                <FileText size={48} className="mx-auto mb-4 opacity-50" />
                <p>请输入发票信息并点击"开始审核"</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* 功能说明 */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-lg text-blue-900">功能说明</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-blue-800 space-y-2">
          <p>• 系统已内置 <strong>8条</strong> 与互联网主播相关的财税法规</p>
          <p>• 自动识别包含"主播"、"直播"、"网红"、"MCN"等关键词的发票</p>
          <p>• 根据税法规定自动判断发票是否符合入账条件</p>
          <p>• 为不合规发票生成详细的拒绝原因和法规依据</p>
          <p>• 提供建议操作，指导如何处理不合规发票</p>
        </CardContent>
      </Card>
    </div>
  )
}

export default StreamerInvoiceTestPage
