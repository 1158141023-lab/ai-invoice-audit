import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { Plus, Edit, Trash2 } from 'lucide-react'
import { api } from '@/lib/api'

interface ExpenseCategory {
  id: string
  name: string
  description: string
  usage_count: number
  is_active: boolean
  sort_order: number
  created_by: string
  created_at: string
}

const ExpenseCategoryPage = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1)
  const [allCategories, setAllCategories] = useState<ExpenseCategory[]>([])
  const pageSize = 10
  
  // 从API加载费用分类数据
  useEffect(() => {
    loadCategories()
  }, [])
  
  const loadCategories = async () => {
    try {
      console.log('📡 正在从API加载费用分类...')
      const response = await api.expenseCategories.list()
      if (response.success && response.data) {
        // 按 sort_order 排序
        const sorted = response.data.sort((a: ExpenseCategory, b: ExpenseCategory) => a.sort_order - b.sort_order)
        setAllCategories(sorted)
        console.log(`✅ 已加载 ${sorted.length} 条费用分类`)
      } else {
        console.log('📭 费用分类为空')
        setAllCategories([])
      }
    } catch (error) {
      console.error('❌ 加载费用分类失败:', error)
      setAllCategories([])
    }
  }
  
  const totalCount = allCategories.length
  const categories = allCategories.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const handleDelete = async (id: string) => {
    if (window.confirm('确定要删除该费用分类吗？')) {
      try {
        await api.expenseCategories.delete(id)
        // 重新加载数据
        await loadCategories()
        // 如果当前页没有数据了，返回上一页
        if (categories.length === 1 && currentPage > 1) {
          setCurrentPage(currentPage - 1)
        }
      } catch (error) {
        console.error('删除费用分类失败:', error)
        alert('删除失败，请重试')
      }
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
              <TableHead className="whitespace-nowrap">分类名称</TableHead>
              <TableHead className="whitespace-nowrap">描述</TableHead>
              <TableHead className="w-20 whitespace-nowrap">适用行业</TableHead>
              <TableHead className="w-24 whitespace-nowrap">使用次数</TableHead>
              <TableHead className="w-20 whitespace-nowrap">状态</TableHead>
              <TableHead className="w-24 whitespace-nowrap">创建人</TableHead>
              <TableHead className="w-32 whitespace-nowrap">创建时间</TableHead>
              <TableHead className="w-32 whitespace-nowrap">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((category) => (
              <TableRow key={category.id}>
                <TableCell>
                  <div className="font-medium text-gray-900">{category.name}</div>
                </TableCell>
                <TableCell>
                  <div className="text-sm text-gray-600 max-w-md truncate">
                    {category.description}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1 whitespace-nowrap">
                    {Array.isArray(category.industry) ? (
                      category.industry.map((ind, idx) => (
                        <Badge key={idx} variant={ind === '直播' ? 'default' : 'secondary'}>
                          {ind}
                        </Badge>
                      ))
                    ) : (
                      <Badge variant="secondary">通用</Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-center">
                    <Badge variant="outline" className="font-medium">
                      {category.usage_count || 0}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={category.is_active ? 'success' : 'secondary'}>
                    {category.is_active ? '启用' : '禁用'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-gray-700">{category.created_by || '-'}</span>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-gray-600">
                    {category.created_at ? new Date(category.created_at).toLocaleDateString('zh-CN') : '-'}
                  </span>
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
