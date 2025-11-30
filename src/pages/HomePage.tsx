import { Link } from 'react-router-dom'
import { Upload, FileText, AlertCircle, TrendingUp, CheckCircle, XCircle, Clock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { mockStatistics, mockInvoices } from '@/data/mockData'
import { formatCurrency, formatDateTime } from '@/lib/utils'

const HomePage = () => {
  const stats = mockStatistics
  const recentInvoices = mockInvoices.slice(0, 5)

  const statCards = [
    { title: '待审核', value: stats.pendingReview, icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { title: '审核通过', value: stats.approved, icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
    { title: '审核不通过', value: stats.rejected, icon: XCircle, color: 'text-red-600', bg: 'bg-red-50' },
    { title: '异常发票', value: stats.exception, icon: AlertCircle, color: 'text-orange-600', bg: 'bg-orange-50' },
  ]

  return (
    <div className="p-6 space-y-6">
      {/* 页面头部 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">控制台</h1>
          <p className="text-gray-600 mt-1">欢迎使用AI智能审核引擎</p>
        </div>
        <div className="flex gap-3">
          <Link to="/upload">
            <Button>
              <Upload size={18} className="mr-2" />
              上传发票
            </Button>
          </Link>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-full ${stat.bg}`}>
                  <stat.icon className={stat.color} size={24} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 核心指标 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">发票总量</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{stats.totalInvoices}</div>
            <div className="flex items-center gap-2 mt-2 text-sm text-gray-600">
              <TrendingUp size={16} className="text-green-600" />
              <span>今日上传 {stats.todayUploaded} 张</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">审核通过率</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{stats.approvalRate}%</div>
            <div className="flex items-center gap-2 mt-2 text-sm text-gray-600">
              <TrendingUp size={16} className="text-green-600" />
              <span>今日审核 {stats.todayReviewed} 张</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">异常率</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600">
              {((stats.exception / stats.totalInvoices) * 100).toFixed(2)}%
            </div>
            <div className="flex items-center gap-2 mt-2 text-sm text-gray-600">
              <AlertCircle size={16} className="text-orange-600" />
              <span>需要人工复核</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 最近审核记录 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">最近审核记录</CardTitle>
            <Link to="/invoices">
              <Button variant="outline" size="sm">查看全部</Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentInvoices.map((invoice) => (
              <div key={invoice.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                <div className="flex items-center gap-4 flex-1">
                  <FileText className="text-gray-400" size={20} />
                  <div>
                    <div className="font-medium">{invoice.code} - {invoice.number}</div>
                    <div className="text-sm text-gray-600">{invoice.sellerName}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="font-medium">{formatCurrency(invoice.amount)}</div>
                    <div className="text-sm text-gray-600">{formatDateTime(invoice.uploadTime)}</div>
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
                  <Link to={`/invoices/${invoice.id}`}>
                    <Button variant="outline" size="sm">详情</Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default HomePage
