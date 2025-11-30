import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { BarChart3, TrendingUp, PieChart as PieChartIcon } from 'lucide-react'
import { mockStatistics } from '@/data/mockData'

const StatisticsPage = () => {
  const stats = mockStatistics

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">统计分析</h1>
        <p className="text-gray-600 mt-1">查看发票审核数据统计和分析</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-gray-600 mb-2">发票总量</div>
            <div className="text-3xl font-bold text-gray-900">{stats.totalInvoices}</div>
            <div className="text-sm text-green-600 mt-2 flex items-center gap-1">
              <TrendingUp size={14} />
              <span>今日 +{stats.todayUploaded}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-gray-600 mb-2">审核通过率</div>
            <div className="text-3xl font-bold text-green-600">{stats.approvalRate}%</div>
            <div className="text-sm text-gray-600 mt-2">共 {stats.approved} 张通过</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-gray-600 mb-2">异常发票</div>
            <div className="text-3xl font-bold text-orange-600">{stats.exception}</div>
            <div className="text-sm text-gray-600 mt-2">
              异常率 {((stats.exception / stats.totalInvoices) * 100).toFixed(2)}%
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-gray-600 mb-2">今日审核量</div>
            <div className="text-3xl font-bold text-primary">{stats.todayReviewed}</div>
            <div className="text-sm text-gray-600 mt-2">待审核 {stats.pendingReview}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 size={20} />
              审核趋势
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center border border-dashed border-gray-300 rounded-lg">
              <div className="text-center text-gray-500">
                <BarChart3 size={48} className="mx-auto mb-2 opacity-50" />
                <p>图表区域</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChartIcon size={20} />
              审核状态分布
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center border border-dashed border-gray-300 rounded-lg">
              <div className="text-center text-gray-500">
                <PieChartIcon size={48} className="mx-auto mb-2 opacity-50" />
                <p>图表区域</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default StatisticsPage
