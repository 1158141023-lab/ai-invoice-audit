import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Plus, Edit, Copy, Trash2 } from 'lucide-react'
import { useRuleStore } from '@/store/ruleStore'

const RuleConfigPage = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 10
  
  const { rules, initRules, deleteRule } = useRuleStore();

  // 初始化规则数据
  useEffect(() => {
    initRules();
  }, [initRules]);
  
  // 按创建时间排序（最新的在前）
  const sortedRules = [...rules].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
  const totalCount = sortedRules.length
  const paginatedRules = sortedRules.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const handleDelete = (id: string) => {
    if (window.confirm('确定要删除该规则吗？')) {
      deleteRule(id);
    }
  };
  
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">审核规则配置</h1>
          <p className="text-gray-600 mt-1">管理发票审核规则</p>
        </div>
        <Button onClick={() => navigate('/rules/new')}>
          <Plus size={18} className="mr-2" />
          新增规则
        </Button>
      </div>

      <div className="bg-white rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>规则分类</TableHead>
              <TableHead>规则名称</TableHead>
              <TableHead>描述</TableHead>
              <TableHead>初审节点</TableHead>
              <TableHead>复审节点</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>创建人</TableHead>
              <TableHead>操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedRules.map((rule) => (
              <TableRow key={rule.id}>
                <TableCell>
                  <Badge variant="outline">{rule.category}</Badge>
                </TableCell>
                <TableCell className="font-medium">{rule.name}</TableCell>
                <TableCell className="max-w-xs truncate">{rule.description}</TableCell>
                <TableCell>
                  {rule.firstReviewNode ? (
                    <Badge variant="default" className="text-xs">{rule.firstReviewNode}</Badge>
                  ) : (
                    <span className="text-gray-400 text-xs">未设置</span>
                  )}
                </TableCell>
                <TableCell>
                  {rule.secondReviewNode ? (
                    <Badge variant="default" className="text-xs">{rule.secondReviewNode}</Badge>
                  ) : (
                    <span className="text-gray-400 text-xs">未设置</span>
                  )}
                </TableCell>
                <TableCell>
                  <Badge variant={rule.isActive ? 'success' : 'secondary'}>
                    {rule.isActive ? '启用' : '禁用'}
                  </Badge>
                </TableCell>
                <TableCell>{rule.createdByName}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => navigate(`/rules/edit/${rule.id}`)}
                      title="编辑"
                    >
                      <Edit size={16} />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      title="复制"
                    >
                      <Copy size={16} />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleDelete(rule.id)}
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

export default RuleConfigPage
