import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Plus, Edit, Trash2 } from 'lucide-react'

const RuleCategoryPage = () => {
  const navigate = useNavigate();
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
        <Button onClick={() => navigate('/rule-categories/new')}>
          <Plus size={18} className="mr-2" />
          新增分类
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((category, idx) => (
          <Card key={idx}>
            <CardContent className="p-6">
              <div className="space-y-3">
                <div className="font-medium text-gray-900 text-lg">{category}</div>
                <div className="text-sm text-gray-500">
                  规则数量: {Math.floor(Math.random() * 10) + 1}
                </div>
                <div className="flex gap-2 pt-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => navigate(`/rule-categories/edit/${idx}`)}
                    className="flex-1"
                  >
                    <Edit size={14} className="mr-1" />
                    编辑
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="text-red-600 hover:bg-red-50"
                    title="删除"
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

export default RuleCategoryPage
