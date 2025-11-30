import { useNavigate } from 'react-router-dom'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Plus, Edit, Copy, Trash2 } from 'lucide-react'
import { mockRules } from '@/data/mockData'

const RuleConfigPage = () => {
  const navigate = useNavigate();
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
              <TableHead>优先级</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>创建人</TableHead>
              <TableHead>操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockRules.map((rule) => (
              <TableRow key={rule.id}>
                <TableCell>
                  <Badge variant="outline">{rule.category}</Badge>
                </TableCell>
                <TableCell className="font-medium">{rule.name}</TableCell>
                <TableCell className="max-w-xs truncate">{rule.description}</TableCell>
                <TableCell>{rule.priority}</TableCell>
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
                      title="删除"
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
    </div>
  )
}

export default RuleConfigPage
