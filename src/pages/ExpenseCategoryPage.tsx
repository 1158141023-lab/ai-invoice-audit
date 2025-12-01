import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { Plus, Edit, Trash2, Tag } from 'lucide-react'

// 模拟费用分类数据
const mockExpenseCategories = [
  { id: '1', name: '租赁费及物业管理费', code: 'RENT_PROPERTY', description: '场地租赁及物业管理相关费用', sortOrder: 10, isActive: true, createdBy: '管理员', createdAt: '2025-01-15', usageCount: 45 },
  { id: '2', name: '咨询服务费', code: 'CONSULTING', description: '咨询顾问服务费用', sortOrder: 20, isActive: true, createdBy: '管理员', createdAt: '2025-01-15', usageCount: 12 },
  { id: '3', name: '主播颜值管理支出', code: 'ANCHOR_APPEARANCE', description: '主播形象管理、美容美发等费用', sortOrder: 30, isActive: true, createdBy: '张三', createdAt: '2025-01-16', usageCount: 38 },
  { id: '4', name: '主播所穿服饰饰品', code: 'ANCHOR_CLOTHING', description: '主播直播用服装饰品采购', sortOrder: 40, isActive: true, createdBy: '张三', createdAt: '2025-01-16', usageCount: 56 },
  { id: '5', name: '主播间装修支出', code: 'STUDIO_DECORATION', description: '直播间装修装饰费用', sortOrder: 50, isActive: true, createdBy: '李四', createdAt: '2025-01-17', usageCount: 23 },
  { id: '6', name: '主播技能提升', code: 'ANCHOR_TRAINING', description: '主播培训、技能提升费用', sortOrder: 60, isActive: true, createdBy: '李四', createdAt: '2025-01-17', usageCount: 19 },
  { id: '7', name: '直播必须硬件设备', code: 'LIVE_HARDWARE', description: '直播硬件设备采购及维护', sortOrder: 70, isActive: true, createdBy: '王五', createdAt: '2025-01-18', usageCount: 42 },
  { id: '8', name: '直播办公家具用品', code: 'OFFICE_FURNITURE', description: '直播办公家具及用品采购', sortOrder: 80, isActive: true, createdBy: '王五', createdAt: '2025-01-18', usageCount: 28 },
  { id: '9', name: '直播办公场地支出', code: 'OFFICE_SPACE', description: '直播办公场地相关支出', sortOrder: 90, isActive: true, createdBy: '赵六', createdAt: '2025-01-19', usageCount: 31 },
  { id: '10', name: '业务招待费', code: 'ENTERTAINMENT', description: '业务接待相关费用', sortOrder: 100, isActive: true, createdBy: '赵六', createdAt: '2025-01-19', usageCount: 15 },
  { id: '11', name: '业务宣传费', code: 'PROMOTION', description: '业务推广宣传费用', sortOrder: 110, isActive: true, createdBy: '管理员', createdAt: '2025-01-20', usageCount: 67 },
  { id: '12', name: '投流支出', code: 'AD_TRAFFIC', description: '广告投放流量购买支出', sortOrder: 120, isActive: true, createdBy: '管理员', createdAt: '2025-01-20', usageCount: 89 },
  { id: '13', name: '其他业务成本', code: 'OTHER_COST', description: '其他业务相关成本支出', sortOrder: 130, isActive: true, createdBy: '张三', createdAt: '2025-01-21', usageCount: 34 },
  { id: '14', name: '萌宠主播相关支出', code: 'PET_ANCHOR', description: '萌宠类主播宠物及相关支出', sortOrder: 140, isActive: true, createdBy: '李四', createdAt: '2025-01-21', usageCount: 22 },
  { id: '15', name: '美食探店相关支出', code: 'FOOD_EXPLORE', description: '美食探店类直播相关支出', sortOrder: 150, isActive: true, createdBy: '王五', createdAt: '2025-01-22', usageCount: 41 },
  { id: '16', name: '差旅费', code: 'TRAVEL', description: '出差交通住宿费用', sortOrder: 160, isActive: true, createdBy: '赵六', createdAt: '2025-01-22', usageCount: 18 },
  { id: '17', name: '办公费', code: 'OFFICE', description: '日常办公用品及费用', sortOrder: 170, isActive: true, createdBy: '管理员', createdAt: '2025-01-23', usageCount: 25 },
]

const ExpenseCategoryPage = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 10
  
  const totalCount = mockExpenseCategories.length
  const categories = mockExpenseCategories.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const handleDelete = (id: string) => {
    if (window.confirm('确定要删除该费用分类吗？')) {
      // TODO: 实现删除逻辑
      console.log('删除分类:', id)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">费用分类配置</h1>
          <p className="text-gray-600 mt-1">管理发票的费用分类</p>
        </div>
        <Button onClick={() => navigate('/expense-categories/new')}>
          <Plus size={18} className="mr-2" />
          新增分类
        </Button>
      </div>

      <div className="bg-white rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>分类名称</TableHead>
              <TableHead>分类编码</TableHead>
              <TableHead>描述</TableHead>
              <TableHead className="w-24">使用次数</TableHead>
              <TableHead className="w-20">状态</TableHead>
              <TableHead className="w-24">创建人</TableHead>
              <TableHead className="w-32">创建时间</TableHead>
              <TableHead className="w-32">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((category) => (
              <TableRow key={category.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Tag size={16} className="text-blue-600" />
                    <div className="font-medium text-gray-900">{category.name}</div>
                  </div>
                </TableCell>
                <TableCell>
                  <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                    {category.code}
                  </code>
                </TableCell>
                <TableCell>
                  <div className="text-sm text-gray-600 max-w-md truncate">
                    {category.description}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-center">
                    <Badge variant="outline" className="font-medium">
                      {category.usageCount}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={category.isActive ? 'success' : 'secondary'}>
                    {category.isActive ? '启用' : '禁用'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-gray-700">{category.createdBy}</span>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-gray-600">{category.createdAt}</span>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => navigate(`/expense-categories/edit/${category.id}`)}
                      title="编辑"
                    >
                      <Edit size={16} />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleDelete(category.id)}
                      title="删除"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* 分页 */}
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-600">
          共 {totalCount} 条记录，每页 {pageSize} 条，当前第 {currentPage}/{Math.ceil(totalCount / pageSize) || 1} 页
        </p>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            上一页
          </Button>
          {Array.from({ length: Math.ceil(totalCount / pageSize) || 1 }, (_, i) => i + 1).map(page => (
            <Button
              key={page}
              variant={currentPage === page ? 'default' : 'outline'}
              size="sm"
              onClick={() => setCurrentPage(page)}
            >
              {page}
            </Button>
          ))}
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setCurrentPage(p => Math.min(Math.ceil(totalCount / pageSize), p + 1))}
            disabled={currentPage >= Math.ceil(totalCount / pageSize)}
          >
            下一页
          </Button>
        </div>
      </div>
    </div>
  )
}

export default ExpenseCategoryPage
