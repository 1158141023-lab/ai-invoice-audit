import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Plus, Edit, Copy, Trash2, CheckCircle, Search } from 'lucide-react'
import { useRuleStore } from '@/store/ruleStore'
import { useAuthStore } from '@/store/authStore'
import type { AuditStatus } from '@/types'

const RuleConfigPage = () => {
  const navigate = useNavigate();
  
  // 从 sessionStorage 恢复筛选条件
  const getStoredFilters = () => {
    try {
      const stored = sessionStorage.getItem('ruleConfigFilters');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('恢复筛选条件失败:', error);
    }
    return {
      activeTab: '全部',
      searchRuleNumber: '',
      searchCategory: '',
      searchRuleName: '',
      currentPage: 1
    };
  };
  
  const storedFilters = getStoredFilters();
  
  const [currentPage, setCurrentPage] = useState(storedFilters.currentPage)
  const [activeTab, setActiveTab] = useState<'全部' | AuditStatus | '禁用'>(storedFilters.activeTab)
  const pageSize = 10
  
  // 搜索条件
  const [searchRuleNumber, setSearchRuleNumber] = useState(storedFilters.searchRuleNumber)
  const [searchCategory, setSearchCategory] = useState(storedFilters.searchCategory)
  const [searchRuleName, setSearchRuleName] = useState(storedFilters.searchRuleName)
  const [ruleCategories, setRuleCategories] = useState<string[]>([])
  
  const { rules, initRules, deleteRule, auditRule, clearRules } = useRuleStore();
  const { user } = useAuthStore();

  // 初始化规则数据和分类选项
  useEffect(() => {
    initRules();
    loadRuleCategories();
  }, [initRules]);
  
  // 保存筛选条件到 sessionStorage
  useEffect(() => {
    const filters = {
      activeTab,
      searchRuleNumber,
      searchCategory,
      searchRuleName,
      currentPage
    };
    sessionStorage.setItem('ruleConfigFilters', JSON.stringify(filters));
  }, [activeTab, searchRuleNumber, searchCategory, searchRuleName, currentPage]);
  
  // 加载规则分类选项（从API）
  const loadRuleCategories = async () => {
    try {
      const { api } = await import('@/lib/api');
      const response = await api.ruleCategories.list();
      if (response.success && response.data) {
        const activeCategories = response.data
          .filter((cat: any) => cat.is_active)
          .sort((a: any, b: any) => a.sort_order - b.sort_order)
          .map((cat: any) => cat.name);
        setRuleCategories(activeCategories);
      }
    } catch (error) {
      console.error('加载规则分类失败:', error);
    }
  };
  
  // 按审核状态、禁用状态和搜索条件筛选
  const filteredRules = rules.filter(rule => {
    // 状态筛选
    let statusMatch = true;
    if (activeTab !== '全部') {
      statusMatch = activeTab === '禁用' 
        ? !rule.isActive 
        : rule.auditStatus === activeTab && rule.isActive;
    }
    
    // 搜索条件筛选
    const ruleNumberMatch = !searchRuleNumber || rule.ruleNumber.includes(searchRuleNumber);
    const categoryMatch = !searchCategory || rule.category === searchCategory;
    const ruleNameMatch = !searchRuleName || rule.name.toLowerCase().includes(searchRuleName.toLowerCase());
    
    return statusMatch && ruleNumberMatch && categoryMatch && ruleNameMatch;
  })
  
  // 按规则编号倒序排列（编号大的在前，新增规则在上方）
  const sortedRules = [...filteredRules].sort((a, b) => {
    const numA = parseInt(a.ruleNumber, 10) || 0;
    const numB = parseInt(b.ruleNumber, 10) || 0;
    return numB - numA; // 倒序，新增的在前
  })
  const totalCount = sortedRules.length
  const paginatedRules = sortedRules.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  
  // 切换Tab或搜索条件变化时重置到第一页
  useEffect(() => {
    setCurrentPage(1)
  }, [activeTab, searchRuleNumber, searchCategory, searchRuleName])
  
  // 重置搜索条件
  const handleResetSearch = () => {
    setSearchRuleNumber('')
    setSearchCategory('')
    setSearchRuleName('')
    setActiveTab('全部')
    setCurrentPage(1)
  }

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
  
  // 计算各状态的数量（只统计启用的规则）
  const activeRules = rules.filter(r => r.isActive)
  const statusCounts = {
    '全部': rules.length,
    '待初审': activeRules.filter(r => r.auditStatus === '待初审').length,
    '待复审': activeRules.filter(r => r.auditStatus === '待复审').length,
    '完成': activeRules.filter(r => r.auditStatus === '完成').length,
    '禁用': rules.filter(r => !r.isActive).length,
  }
  
  // 调试：输出规则统计信息
  console.log('📊 规则统计:', statusCounts)
  console.log('📋 当前Tab:', activeTab, '筛选后数量:', filteredRules.length)
  
  // 检查是否有异常的审核状态值
  const uniqueStatuses = [...new Set(rules.map(r => r.auditStatus))]
  const hasInvalidStatus = uniqueStatuses.some(s => !['待初审', '待复审', '完成'].includes(s as string))
  
  if (hasInvalidStatus) {
    console.warn('⚠️ 发现非标准审核状态:', uniqueStatuses)
    rules.forEach(r => {
      if (!['待初审', '待复审', '完成'].includes(r.auditStatus)) {
        console.warn(`  规则 "${r.name}" 的状态为: "${r.auditStatus}"`)
      }
    })
  }
  
  // 检查统计是否一致（启用的规则 + 禁用的规则 = 全部）
  const expectedTotal = statusCounts['待初审'] + statusCounts['待复审'] + statusCounts['完成'] + statusCounts['禁用']
  if (expectedTotal !== statusCounts['全部']) {
    console.error(`❌ 规则统计不一致! 总数:${statusCounts['全部']}, 各状态总和:${expectedTotal}`)
    console.error('  建议重置规则数据修复此问题')
  }
  
  // 清空所有规则
  const handleClearRules = () => {
    if (window.confirm('确定要清空所有审核规则吗？\n\n⚠️ 此操作将删除所有规则且无法恢复！')) {
      clearRules()
      alert('✅ 所有审核规则已清空！')
    }
  }
  
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">审核规则配置</h1>
          <p className="text-gray-600 mt-1">管理发票审核规则</p>
        </div>
        <div className="flex gap-2">
          {rules.length > 0 && (
            <Button 
              variant="outline" 
              onClick={handleClearRules}
              className="border-red-500 text-red-700 hover:bg-red-50"
            >
              <Trash2 size={18} className="mr-2" />
              清空所有规则
            </Button>
          )}
          <Button onClick={() => navigate('/rules/new')}>
            <Plus size={18} className="mr-2" />
            新增规则
          </Button>
        </div>
      </div>

      {/* 搜索表单 */}
      <div className="bg-white rounded-lg border p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              规则编号
            </label>
            <input
              type="text"
              value={searchRuleNumber}
              onChange={(e) => setSearchRuleNumber(e.target.value)}
              placeholder="输入规则编号"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              规则分类
            </label>
            <select
              value={searchCategory}
              onChange={(e) => setSearchCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">全部分类</option>
              {ruleCategories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              规则名称
            </label>
            <input
              type="text"
              value={searchRuleName}
              onChange={(e) => setSearchRuleName(e.target.value)}
              placeholder="输入规则名称"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div className="flex items-end gap-2">
            <Button 
              onClick={handleResetSearch}
              variant="outline"
              className="flex-1"
            >
              重置
            </Button>
            <Button 
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              <Search size={16} className="mr-2" />
              查询
            </Button>
          </div>
        </div>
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
          <button
            onClick={() => setActiveTab('禁用')}
            className={`
              px-6 py-3 text-sm font-medium border-b-2 transition-colors
              ${activeTab === '禁用'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
              }
            `}
          >
            禁用
            <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-600">
              {statusCounts['禁用']}
            </span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>规则编号</TableHead>
              <TableHead>规则名称</TableHead>
              <TableHead>描述</TableHead>
              <TableHead>规则分类</TableHead>
              <TableHead>审核状态</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>创建人</TableHead>
              <TableHead>操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedRules.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-16">
                  <div className="flex flex-col items-center gap-4">
                    <div className="text-6xl">📋</div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {rules.length === 0 ? '暂无审核规则' : '当前筛选条件下无数据'}
                      </h3>
                      <p className="text-gray-600 mb-4">
                        {rules.length === 0 
                          ? '点击右上角"新增规则"按钮开始添加审核规则'
                          : '请尝试切换其他Tab或调整筛选条件'}
                      </p>
                      {rules.length === 0 && (
                        <Button 
                          onClick={() => navigate('/rules/new')}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          <Plus size={18} className="mr-2" />
                          新增规则
                        </Button>
                      )}
                    </div>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              paginatedRules.map((rule) => (
              <TableRow key={rule.id}>
                <TableCell>
                  <code className="px-2 py-1 text-xs font-mono bg-gray-100 text-gray-700 rounded">
                    {rule.ruleNumber}
                  </code>
                </TableCell>
                <TableCell className="font-medium">{rule.name}</TableCell>
                <TableCell className="max-w-xs truncate">{rule.description}</TableCell>
                <TableCell>
                  <Badge variant="outline">{rule.category}</Badge>
                </TableCell>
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
              ))
            )}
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
