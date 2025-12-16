import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { BarChart3, TrendingUp, PieChart as PieChartIcon, AlertTriangle } from 'lucide-react'
import { api } from '@/lib/api'
import type { StatisticsData } from '@/types'

const StatisticsPage = () => {
  const [stats, setStats] = useState<StatisticsData>({
    totalInvoices: 0,
    pendingReview: 0,
    approved: 0,
    rejected: 0,
    exception: 0,
    approvalRate: 0,
    todayUploaded: 0,
    todayReviewed: 0,
    aiVsManualInconsistent: 0,
    inconsistentRate: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStatistics()
  }, [])

  const loadStatistics = async () => {
    try {
      console.log('📊 正在加载统计数据...')
      const response = await api.statistics.getOverview()
      if (response.success && response.data) {
        setStats(response.data)
        console.log('✅ 统计数据加载成功:', response.data)
      }
    } catch (error) {
      console.error('❌ 加载统计数据失败:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">统计分析</h1>
        <p className="text-gray-600 mt-1">查看发票审核数据统计和分析</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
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
            <div className="text-sm text-gray-600 mb-2">审核通过</div>
            <div className="text-3xl font-bold text-green-600">{stats.approved}</div>
            <div className="text-sm text-gray-600 mt-2">
              通过率 {stats.approvalRate}%
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-gray-600 mb-2">待补充发票</div>
            <div className="text-3xl font-bold text-yellow-600">{stats.exception || 0}</div>
            <div className="text-sm text-gray-600 mt-2">
              占比 {stats.totalInvoices > 0 ? ((stats.exception / stats.totalInvoices) * 100).toFixed(2) : 0}%
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-gray-600 mb-2">已拒绝发票</div>
            <div className="text-3xl font-bold text-red-600">{stats.rejected}</div>
            <div className="text-sm text-gray-600 mt-2">
              占比 {stats.totalInvoices > 0 ? ((stats.rejected / stats.totalInvoices) * 100).toFixed(2) : 0}%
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

        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-gray-600 mb-2 flex items-center gap-1">
              <AlertTriangle size={14} className="text-orange-500" />
              AI与人工不一致
            </div>
            <div className="text-3xl font-bold text-orange-600">{stats.aiVsManualInconsistent || 0}</div>
            <div className="text-sm text-gray-600 mt-2">
              不一致率 {stats.inconsistentRate?.toFixed(2) || 0}%
            </div>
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
