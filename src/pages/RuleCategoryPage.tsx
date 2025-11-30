import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { Plus, Edit, Trash2, MoveUp, MoveDown } from 'lucide-react'

const RuleCategoryPage = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 10
  
  // 模拟分类数据，包含更多信息
  const allCategories = [
    { id: '1', name: '基础验证类', description: '基本的发票信息验证规则', sortOrder: 10, ruleCount: 5, isActive: true, createdBy: '张三', createdAt: '2025-01-15' },
    { id: '2', name: '金额合规类', description: '金额相关的审核规则', sortOrder: 20, ruleCount: 8, isActive: true, createdBy: '张三', createdAt: '2025-01-15' },
    { id: '3', name: '发票信息类', description: '发票信息完整性检查', sortOrder: 30, ruleCount: 6, isActive: true, createdBy: '李四', createdAt: '2025-01-16' },
    { id: '4', name: '业务规则类', description: '业务逻辑相关规则', sortOrder: 40, ruleCount: 4, isActive: true, createdBy: '李四', createdAt: '2025-01-16' },
    { id: '5', name: '合规性控制类', description: '合规性检查规则', sortOrder: 50, ruleCount: 7, isActive: true, createdBy: '王五', createdAt: '2025-01-17' },
    { id: '6', name: '日常生活开支类', description: '日常开支审核规则', sortOrder: 60, ruleCount: 3, isActive: false, createdBy: '王五', createdAt: '2025-01-18' },
    { id: '7', name: '高风险控制类', description: '高风险发票控制规则', sortOrder: 5, ruleCount: 9, isActive: true, createdBy: '管理员', createdAt: '2025-01-18' },
    { id: '8', name: '补充材料类', description: '补充材料相关规则', sortOrder: 70, ruleCount: 2, isActive: true, createdBy: '赵六', createdAt: '2025-01-19' },
    { id: '9', name: '审批合同类', description: '审批和合同相关规则', sortOrder: 80, ruleCount: 5, isActive: true, createdBy: '赵六', createdAt: '2025-01-20' },
  ].sort((a, b) => a.sortOrder - b.sortOrder)
  
  const totalCount = allCategories.length
  const categories = allCategories.slice((currentPage - 1) * pageSize, currentPage * pageSize)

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

      <div className="bg-white rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">排序</TableHead>
              <TableHead>分类名称</TableHead>
              <TableHead>描述</TableHead>
              <TableHead className="w-24">规则数量</TableHead>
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
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-medium text-gray-600">{category.sortOrder}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="font-medium text-gray-900">{category.name}</div>
                </TableCell>
                <TableCell>
                  <div className="text-sm text-gray-600 max-w-md truncate">
                    {category.description}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-center">
                    <Badge variant="outline" className="font-medium">
                      {category.ruleCount}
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
                      onClick={() => navigate(`/rule-categories/edit/${category.id}`)}
                      title="编辑"
                    >
                      <Edit size={16} />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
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

export default RuleCategoryPage
