import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  ArrowLeft, Edit, Trash2, AlertTriangle, Calendar, 
  Building, User, Phone, MapPin, FileText, History, Link as LinkIcon 
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '../components/ui/Table';
import { api } from '../lib/api';

const RiskEnterpriseDetailPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'info' | 'logs' | 'relations'>('info');

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const result = await api.riskEnterprises.getById(id!);
      setData(result);
    } catch (error) {
      console.error('加载数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('确定要删除这个风险企业吗？此操作不可撤销。')) {
      return;
    }

    try {
      await api.riskEnterprises.delete(id!);
      navigate('/risk-enterprises');
    } catch (error) {
      alert('删除失败，请重试');
    }
  };

  const getListTypeBadge = (listType: string) => {
    const config: Record<string, { variant: any; icon: any }> = {
      '黑名单': { variant: 'destructive', icon: AlertTriangle },
      '灰名单': { variant: 'warning', icon: AlertTriangle },
      '白名单': { variant: 'success', icon: AlertTriangle },
      '观察名单': { variant: 'info', icon: AlertTriangle },
    };
    const { variant } = config[listType] || { variant: 'default' };
    return <Badge variant={variant}>{listType}</Badge>;
  };

  const getRiskLevelColor = (level: string) => {
    const colors: Record<string, string> = {
      '高风险': 'text-red-600 bg-red-50',
      '中风险': 'text-orange-600 bg-orange-50',
      '低风险': 'text-green-600 bg-green-50',
    };
    return colors[level] || 'text-gray-600 bg-gray-50';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <div className="text-gray-500 mb-4">未找到企业信息</div>
        <Button onClick={() => navigate('/risk-enterprises')}>返回列表</Button>
      </div>
    );
  }

  const { enterprise, logs, relations } = data;

  return (
    <div className="min-h-screen bg-gray-50 py-6">
      <div className="max-w-7xl mx-auto px-6">
        {/* 头部导航 */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate('/risk-enterprises')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回列表
          </Button>

          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl font-bold text-gray-900">
                  {enterprise.enterprise_name}
                </h1>
                {getListTypeBadge(enterprise.list_type)}
                <Badge variant="outline">{enterprise.status === 'active' ? '生效中' : '已失效'}</Badge>
              </div>
              <p className="text-gray-500">{enterprise.unified_credit_code}</p>
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => navigate(`/risk-enterprises/edit/${id}`)}
              >
                <Edit className="h-4 w-4 mr-2" />
                编辑
              </Button>
              <Button
                variant="outline"
                onClick={handleDelete}
                className="text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                删除
              </Button>
            </div>
          </div>
        </div>

        {/* Tab 导航 */}
        <div className="flex gap-4 border-b mb-6">
          <button
            onClick={() => setActiveTab('info')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'info'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            基本信息
          </button>
          <button
            onClick={() => setActiveTab('relations')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'relations'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            关联记录 ({relations?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'logs'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            操作日志 ({logs?.length || 0})
          </button>
        </div>

        {/* 基本信息 Tab */}
        {activeTab === 'info' && (
          <div className="space-y-6">
            {/* 风险概览 */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4">风险概览</h2>
              <div className="grid grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="text-sm text-gray-600 mb-1">风险等级</div>
                  <div className={`text-2xl font-bold px-3 py-1 rounded-lg inline-block ${getRiskLevelColor(enterprise.risk_level)}`}>
                    {enterprise.risk_level}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-gray-600 mb-1">风险评分</div>
                  <div className="text-2xl font-bold text-gray-900">{enterprise.risk_score}分</div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-gray-600 mb-1">命中次数</div>
                  <div className="text-2xl font-bold text-blue-600">{enterprise.hit_count}次</div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-gray-600 mb-1">拒绝次数</div>
                  <div className="text-2xl font-bold text-red-600">{enterprise.rejection_count}次</div>
                </div>
              </div>

              <div className="mt-6">
                <div className="text-sm font-medium text-gray-700 mb-2">风险标签</div>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className="text-blue-600 border-blue-300">
                    {enterprise.primary_risk_tag}（主要）
                  </Badge>
                  {enterprise.risk_tags?.filter((tag: string) => tag !== enterprise.primary_risk_tag).map((tag: string) => (
                    <Badge key={tag} variant="outline">{tag}</Badge>
                  ))}
                </div>
              </div>
            </Card>

            {/* 企业基本信息 */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Building className="h-5 w-5" />
                企业基本信息
              </h2>
              <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                <div>
                  <div className="text-sm text-gray-600">企业名称</div>
                  <div className="text-base font-medium">{enterprise.enterprise_name}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">统一社会信用代码</div>
                  <div className="text-base font-medium">{enterprise.unified_credit_code}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">纳税人识别号</div>
                  <div className="text-base font-medium">{enterprise.taxpayer_id}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600 flex items-center gap-1">
                    <User className="h-4 w-4" />
                    法定代表人
                  </div>
                  <div className="text-base font-medium">{enterprise.legal_representative || '-'}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">注册资本</div>
                  <div className="text-base font-medium">
                    {enterprise.registered_capital ? `${enterprise.registered_capital}万元` : '-'}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">成立日期</div>
                  <div className="text-base font-medium">{enterprise.establishment_date || '-'}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">经营状态</div>
                  <div className="text-base font-medium">
                    <Badge variant={enterprise.business_status === '在业' ? 'success' : 'destructive'}>
                      {enterprise.business_status}
                    </Badge>
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">行业分类</div>
                  <div className="text-base font-medium">{enterprise.industry_category || '-'}</div>
                </div>
                <div className="col-span-2">
                  <div className="text-sm text-gray-600 flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    注册地址
                  </div>
                  <div className="text-base font-medium">{enterprise.registered_address || '-'}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600 flex items-center gap-1">
                    <Phone className="h-4 w-4" />
                    联系电话
                  </div>
                  <div className="text-base font-medium">{enterprise.contact_phone || '-'}</div>
                </div>
              </div>
            </Card>

            {/* 风险信息 */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                风险信息
              </h2>
              <div className="space-y-4">
                <div>
                  <div className="text-sm font-medium text-gray-700 mb-2">风险描述</div>
                  <div className="text-gray-900 bg-gray-50 p-3 rounded-lg">
                    {enterprise.risk_description}
                  </div>
                </div>

                {enterprise.risk_points && enterprise.risk_points.length > 0 && (
                  <div>
                    <div className="text-sm font-medium text-gray-700 mb-2">风险点清单</div>
                    <ul className="list-disc list-inside space-y-1">
                      {enterprise.risk_points.map((point: string, index: number) => (
                        <li key={index} className="text-gray-700">{point}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-gray-600">影响范围</div>
                    <div className="text-base font-medium">{enterprise.impact_scope}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">数据来源</div>
                    <div className="text-base font-medium">{enterprise.data_source || '-'}</div>
                  </div>
                </div>
              </div>
            </Card>

            {/* 管理信息 */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                管理信息
              </h2>
              <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                <div>
                  <div className="text-sm text-gray-600">添加人</div>
                  <div className="text-base font-medium">{enterprise.added_by} ({enterprise.added_by_role})</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">添加时间</div>
                  <div className="text-base font-medium">{new Date(enterprise.added_at).toLocaleString('zh-CN')}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">生效日期</div>
                  <div className="text-base font-medium">{enterprise.effective_date}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">失效日期</div>
                  <div className="text-base font-medium">{enterprise.expire_date || '永久'}</div>
                </div>
                {enterprise.reviewed_by && (
                  <>
                    <div>
                      <div className="text-sm text-gray-600">复核人</div>
                      <div className="text-base font-medium">{enterprise.reviewed_by}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">复核时间</div>
                      <div className="text-base font-medium">
                        {enterprise.reviewed_at ? new Date(enterprise.reviewed_at).toLocaleString('zh-CN') : '-'}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </Card>
          </div>
        )}

        {/* 关联记录 Tab */}
        {activeTab === 'relations' && (
          <Card>
            {relations && relations.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>关联类型</TableHead>
                    <TableHead>发票信息</TableHead>
                    <TableHead>金额</TableHead>
                    <TableHead>处理结果</TableHead>
                    <TableHead>关联时间</TableHead>
                    <TableHead>处理意见</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {relations.map((relation: any) => (
                    <TableRow key={relation.relation_id}>
                      <TableCell>
                        <Badge variant="outline">{relation.relation_type}</Badge>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{relation.invoice_code}-{relation.invoice_number}</div>
                          <div className="text-sm text-gray-500">{relation.purchaser_name}</div>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        ¥{relation.invoice_amount?.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Badge variant={
                          relation.handle_result === '已拒绝' ? 'destructive' :
                          relation.handle_result === '待审核' ? 'warning' : 'success'
                        }>
                          {relation.handle_result}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {new Date(relation.relation_date).toLocaleString('zh-CN')}
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {relation.handle_comment || '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="p-8 text-center text-gray-500">
                暂无关联记录
              </div>
            )}
          </Card>
        )}

        {/* 操作日志 Tab */}
        {activeTab === 'logs' && (
          <Card>
            {logs && logs.length > 0 ? (
              <div className="divide-y">
                {logs.map((log: any) => (
                  <div key={log.log_id} className="p-4 hover:bg-gray-50">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{log.operation_type}</Badge>
                        <span className="text-sm text-gray-600">
                          {log.operator} ({log.operator_role})
                        </span>
                      </div>
                      <span className="text-sm text-gray-500">
                        {new Date(log.operation_time).toLocaleString('zh-CN')}
                      </span>
                    </div>
                    <div className="text-sm text-gray-700 mb-2">{log.operation_reason}</div>
                    {log.changed_fields && log.changed_fields.length > 0 && (
                      <div className="text-xs text-gray-500">
                        变更字段：{log.changed_fields.join(', ')}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-gray-500">
                暂无操作日志
              </div>
            )}
          </Card>
        )}
      </div>
    </div>
  );
};

export default RiskEnterpriseDetailPage;
