import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Download, Filter, AlertTriangle, Eye, FileWarning, Power, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '../components/ui/Table';
import { api } from '../lib/api';

const RiskEnterprisePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [listTypeFilter, setListTypeFilter] = useState('all');
  const [riskLevelFilter, setRiskLevelFilter] = useState('all');
  const [enterprises, setEnterprises] = useState<any[]>([]);
  const [statistics, setStatistics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 10;

  // 加载数据
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const params: any = {
        page: currentPage,
        limit: pageSize,
      };
      if (listTypeFilter !== 'all') params.listType = listTypeFilter;
      if (riskLevelFilter !== 'all') params.riskLevel = riskLevelFilter;
      if (searchTerm) params.search = searchTerm;

      const [enterpriseData, statsData] = await Promise.all([
        api.riskEnterprises.list(params),
        api.riskEnterprises.getStatistics(),
      ]);

      setEnterprises(enterpriseData.data || []);
      setTotalCount(enterpriseData.pagination?.total || 0);
      setStatistics(statsData);
    } catch (error) {
      console.error('加载数据失败:', error);
    } finally {
      setLoading(false);
    }
  }, [listTypeFilter, riskLevelFilter, searchTerm, currentPage]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // 监听页面可见性，返回时刷新数据
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        loadData();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [loadData]);

  const getListTypeBadge = (listType: string) => {
    const config: Record<string, { variant: any; icon: any }> = {
      '黑名单': { variant: 'destructive', icon: AlertTriangle },
      '灰名单': { variant: 'warning', icon: FileWarning },
      '观察名单': { variant: 'info', icon: Eye },
    };
    const { variant, icon: Icon } = config[listType] || { variant: 'default', icon: AlertTriangle };
    return (
      <Badge variant={variant}>
        <Icon className="h-3 w-3 mr-1" />
        {listType}
      </Badge>
    );
  };

  const getRiskLevelBadge = (level: string) => {
    const variant = level === '高风险' ? 'destructive' : level === '中风险' ? 'warning' : 'success';
    return (
      <Badge variant={variant}>
        {level}
      </Badge>
    );
  };

  // 切换启用/禁用状态
  const handleToggleEnabled = async (enterpriseId: string, currentStatus: boolean) => {
    try {
      await api.riskEnterprises.update(enterpriseId, {
        is_enabled: !currentStatus
      });
      // 刷新列表
      loadData();
    } catch (error) {
      console.error('切换状态失败:', error);
      alert('切换状态失败，请重试');
    }
  };

  // 删除风险企业
  const handleDelete = async (enterpriseId: string, enterpriseName: string) => {
    const confirmed = window.confirm(
      `⚠️ 警告：删除风险企业\n\n` +
      `企业名称：${enterpriseName}\n\n` +
      `该企业存在被审核拦截的记录；删除会导致统计看板的数据缺失。\n\n` +
      `请再三确认是否一定要从系统中删除？\n\n` +
      `此操作不可恢复！`
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.riskEnterprises.delete(enterpriseId);
      alert('删除成功');
      // 刷新列表
      loadData();
    } catch (error) {
      console.error('删除失败:', error);
      alert('删除失败，请重试');
    }
  };


  return (
    <div className="p-6 space-y-6">
      {/* 页面标题 */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">风险企业名单管理</h1>
          <p className="text-gray-500 mt-1">管理黑名单、灰名单和观察名单企业</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            导出列表
          </Button>
          <Button onClick={() => navigate('/risk-enterprises/new')}>
            <Plus className="h-4 w-4 mr-2" />
            新增企业
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">黑名单企业</p>
              <p className="text-2xl font-bold text-red-600 mt-1">
                {statistics?.listTypeCounts?.['黑名单'] || 0}
              </p>
            </div>
            <div className="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">灰名单企业</p>
              <p className="text-2xl font-bold text-orange-600 mt-1">
                {statistics?.listTypeCounts?.['灰名单'] || 0}
              </p>
            </div>
            <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <FileWarning className="h-6 w-6 text-orange-600" />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">观察名单企业</p>
              <p className="text-2xl font-bold text-blue-600 mt-1">
                {statistics?.listTypeCounts?.['观察名单'] || 0}
              </p>
            </div>
            <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Eye className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* 筛选和搜索 */}
      <Card className="p-4">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="搜索企业名称或统一社会信用代码..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <select
            value={listTypeFilter}
            onChange={(e) => setListTypeFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">所有名单类型</option>
            <option value="黑名单">黑名单</option>
            <option value="灰名单">灰名单</option>
            <option value="观察名单">观察名单</option>
          </select>
          <select
            value={riskLevelFilter}
            onChange={(e) => setRiskLevelFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">所有风险等级</option>
            <option value="高风险">高风险</option>
            <option value="中风险">中风险</option>
            <option value="低风险">低风险</option>
          </select>
          <Button variant="outline">
            <Filter className="h-4 w-4 mr-2" />
            更多筛选
          </Button>
        </div>
      </Card>

      {/* 企业列表 */}
      <Card>
        {loading ? (
          <div className="p-8 text-center text-gray-500">
            加载中...
          </div>
        ) : enterprises.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            暂无数据
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>企业名称</TableHead>
                <TableHead>名单类型</TableHead>
                <TableHead>风险等级</TableHead>
                <TableHead>经营状态</TableHead>
                <TableHead>命中次数</TableHead>
                <TableHead>生效状态</TableHead>
                <TableHead>添加时间</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {enterprises.map((enterprise) => (
              <TableRow key={enterprise.id}>
                <TableCell>
                  <div>
                    <div className="font-medium text-gray-900">{enterprise.enterprise_name}</div>
                    <div className="text-sm text-gray-500">{enterprise.unified_credit_code}</div>
                  </div>
                </TableCell>
                <TableCell>{getListTypeBadge(enterprise.list_type)}</TableCell>
                <TableCell>{getRiskLevelBadge(enterprise.risk_level)}</TableCell>
                <TableCell>
                  <span className="text-sm text-gray-700">
                    {enterprise.business_status || '-'}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="text-center">
                    <div className="font-medium">{enterprise.hit_count || 0}次</div>
                    <div className="text-xs text-gray-500">拒绝{enterprise.rejection_count || 0}次</div>
                  </div>
                </TableCell>
                <TableCell>
                  <button
                    onClick={() => handleToggleEnabled(enterprise.enterprise_id, enterprise.is_enabled)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 ${
                      enterprise.is_enabled ? 'bg-green-500' : 'bg-gray-300'
                    }`}
                    title={enterprise.is_enabled ? '点击禁用' : '点击启用'}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        enterprise.is_enabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-gray-600">
                    {enterprise.added_at ? new Date(enterprise.added_at).toLocaleDateString('zh-CN') : '-'}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => navigate(`/risk-enterprises/detail/${enterprise.enterprise_id}`)}
                    >
                      详情
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => navigate(`/risk-enterprises/edit/${enterprise.enterprise_id}`)}
                    >
                      编辑
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleDelete(enterprise.enterprise_id, enterprise.enterprise_name)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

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
          {Array.from({ length: Math.ceil(totalCount / pageSize) || 1 }, (_, i) => i + 1)
            .filter(page => {
              // 显示当前页前后2页
              return page === 1 || 
                     page === Math.ceil(totalCount / pageSize) || 
                     Math.abs(page - currentPage) <= 2;
            })
            .map((page, index, array) => {
              // 添加省略号
              if (index > 0 && array[index - 1] !== page - 1) {
                return (
                  <React.Fragment key={`ellipsis-${page}`}>
                    <span className="px-2 py-1 text-gray-400">...</span>
                    <Button
                      variant={currentPage === page ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </Button>
                  </React.Fragment>
                );
              }
              return (
                <Button
                  key={page}
                  variant={currentPage === page ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </Button>
              );
            })}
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
  );
};

export default RiskEnterprisePage;
