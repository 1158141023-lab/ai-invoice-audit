import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Plus, Edit, Copy, Trash2, CheckCircle } from 'lucide-react'
import { useRuleStore } from '@/store/ruleStore'
import { useAuthStore } from '@/store/authStore'
import type { AuditStatus } from '@/types'

const RuleConfigPage = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1)
  const [activeTab, setActiveTab] = useState<'全部' | AuditStatus>('全部')
  const pageSize = 10
  
  const { rules, initRules, deleteRule, auditRule } = useRuleStore();
  const { user } = useAuthStore();

  // 初始化规则数据
  useEffect(() => {
    initRules();
  }, [initRules]);
  
  // 按审核状态筛选
  const filteredRules = activeTab === '全部' 
    ? rules 
    : rules.filter(rule => rule.auditStatus === activeTab)
  
  // 按创建时间排序（最新的在前）
  const sortedRules = [...filteredRules].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
  const totalCount = sortedRules.length
  const paginatedRules = sortedRules.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  
  // 切换Tab时重置到第一页
  useEffect(() => {
    setCurrentPage(1)
  }, [activeTab])

  const handleDelete = (id: string) => {
    if (window.confirm('确定要删除该规则吗？')) {
      deleteRule(id);
    }
  };

  // 处理审核操作
  const handleAudit = (id: string, currentStatus: AuditStatus) => {
    let nextStatus: '待复审' | '完成';
    let message: string;

    if (currentStatus === '待初审') {
      nextStatus = '待复审';
      message = '确认通过初审，将规则状态更改为"待复审"？';
    } else if (currentStatus === '待复审') {
      nextStatus = '完成';
      message = '确认通过复审，将规则状态更改为"完成"？';
    } else {
      alert('该规则已完成审核');
      return;
    }

    if (window.confirm(message)) {
      auditRule(id, nextStatus);
      alert(`审核成功！规则状态已更新为"${nextStatus}"`);
    }
  };

  // 判断是否可以审核（简化版：所有登录用户都可以审核）
  const canAudit = (rule: any) => {
    return user && rule.auditStatus !== '完成';
  };
  
  // 计算各状态的数量
  const statusCounts = {
    '全部': rules.length,
    '待初审': rules.filter(r => r.auditStatus === '待初审').length,
    '待复审': rules.filter(r => r.auditStatus === '待复审').length,
    '完成': rules.filter(r => r.auditStatus === '完成').length,
  }
  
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

      {/* 审核状态Tab页签 */}
      <div className="bg-white rounded-lg border">
        <div className="flex border-b">
          <button
            onClick={() => setActiveTab('全部')}
            className={`
              px-6 py-3 text-sm font-medium border-b-2 transition-colors
              ${activeTab === '全部'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
              }
            `}
          >
            全部
            <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-600">
              {statusCounts['全部']}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('待初审')}
            className={`
              px-6 py-3 text-sm font-medium border-b-2 transition-colors
              ${activeTab === '待初审'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
              }
            `}
          >
            待初审
            <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-blue-100 text-blue-700">
              {statusCounts['待初审']}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('待复审')}
            className={`
              px-6 py-3 text-sm font-medium border-b-2 transition-colors
              ${activeTab === '待复审'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
              }
            `}
          >
            待复审
            <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-orange-100 text-orange-700">
              {statusCounts['待复审']}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('完成')}
            className={`
              px-6 py-3 text-sm font-medium border-b-2 transition-colors
              ${activeTab === '完成'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
              }
            `}
          >
            完成
            <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-green-100 text-green-700">
              {statusCounts['完成']}
            </span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>规则分类</TableHead>
              <TableHead>规则名称</TableHead>
              <TableHead>描述</TableHead>
              <TableHead>审核状态</TableHead>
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
                  {rule.auditStatus === '待初审' ? (
                    <Badge className="text-xs bg-blue-100 text-blue-700 border-blue-300">
                      待初审
                    </Badge>
                  ) : rule.auditStatus === '待复审' ? (
                    <Badge className="text-xs bg-orange-100 text-orange-700 border-orange-300">
                      待复审
                    </Badge>
                  ) : (
                    <Badge className="text-xs bg-green-100 text-green-700 border-green-300">
                      完成
                    </Badge>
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
                    {canAudit(rule) && (
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleAudit(rule.id, rule.auditStatus)}
                        title={rule.auditStatus === '待初审' ? '初审通过' : '复审通过'}
                        className="text-green-600 hover:text-green-700 hover:bg-green-50"
                      >
                        <CheckCircle size={16} />
                      </Button>
                    )}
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
