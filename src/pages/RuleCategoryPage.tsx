import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Plus } from 'lucide-react'

const RuleCategoryPage = () => {
  const categories = [
    '基础验证类',
    '金额合规类',
    '发票信息类',
    '业务规则类',
    '合规性控制类',
    '日常生活开支类',
    '高风险控制类',
    '补充材料类',
    '审批合同类'
  ]

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">规则分类配置</h1>
          <p className="text-gray-600 mt-1">管理审核规则的分类</p>
        </div>
        <Button>
          <Plus size={18} className="mr-2" />
          新增分类
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((category, idx) => (
          <Card key={idx}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="font-medium text-gray-900">{category}</div>
                <Button variant="ghost" size="sm">编辑</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

export default RuleCategoryPage
