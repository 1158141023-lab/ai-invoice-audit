import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { Plus, Edit, Trash2, MoveUp, MoveDown } from 'lucide-react'
import { api } from '@/lib/api'

interface RuleCategory {
  id: string;
  name: string;
  description: string;
  sort_order: number;
  rule_count?: number;
  is_active: boolean;
  created_at: string;
}

const RuleCategoryPage = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1)
  const [categories, setCategories] = useState<RuleCategory[]>([])
  const pageSize = 10
  
  // 从API加载规则分类数据
  useEffect(() => {
    const loadCategories = async () => {
      try {
        console.log('📡 正在从API加载规则分类...')
        const response = await api.ruleCategories.list()
        console.log('✅ 规则分类数据:', response)
        
        if (response.success && response.data) {
          setCategories(response.data)
          console.log(`📊 已加载 ${response.data.length} 个规则分类`)
        } else {
          console.error('❌ API返回数据格式错误:', response)
          setCategories([])
        }
      } catch (error) {
        console.error('❌ 加载规则分类失败:', error)
        setCategories([])
      }
    }
    
    loadCategories()
  }, [])
  
  // 按排序字段排序
  const allCategories = [...categories].sort((a, b) => a.sort_order - b.sort_order)
  
  const totalCount = allCategories.length
  const paginatedCategories = allCategories.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  
  // 删除分类
  const handleDelete = async (id: string) => {
    if (confirm('确定要删除该分类吗？')) {
      try {
        await api.ruleCategories.delete(id)
        // 重新加载数据
        const response = await api.ruleCategories.list()
        if (response.success && response.data) {
          setCategories(response.data)
        }
      } catch (error) {
        console.error('删除规则分类失败:', error)
        alert('删除失败，请稍后重试')
      }
    }
  }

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
              <TableHead className="w-20 text-center">序号</TableHead>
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
            {paginatedCategories.map((category, index) => (
              <TableRow key={category.id}>
                <TableCell className="text-center">
                  <span className="text-sm font-medium text-gray-700">{(currentPage - 1) * pageSize + index + 1}</span>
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
                      {category.rule_count || 0}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={category.is_active ? 'success' : 'secondary'}>
                    {category.is_active ? '启用' : '禁用'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-gray-700">-</span>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-gray-600">{category.created_at || '-'}</span>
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
                      onClick={() => handleDelete(category.id)}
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
