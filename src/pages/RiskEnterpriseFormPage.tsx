import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Plus, X, Upload, AlertCircle } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { api } from '../lib/api';

interface RiskTag {
  tag_id: string;
  tag_code: string;
  tag_name: string;
  tag_category: string;
  risk_level: string;
  risk_score: number;
  tag_color: string;
  auto_action: string;
}

const RiskEnterpriseFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  // 表单数据
  const [formData, setFormData] = useState({
    enterpriseName: '',
    unifiedCreditCode: '',
    taxpayerId: '',
    listType: '黑名单',
    listTypeCode: 'BLACKLIST',
    riskTags: [] as string[],
    primaryRiskTag: '',
    riskLevel: '高风险',
    legalRepresentative: '',
    registeredCapital: '',
    establishmentDate: '',
    businessStatus: '在业',
    industryCategory: '',
    registeredAddress: '',
    contactPhone: '',
    riskDescription: '',
    riskPoints: [] as string[],
    impactScope: '全国',
    dataSource: '人工添加',
    operationReason: '',
    effectiveDate: new Date().toISOString().split('T')[0],
    expireDate: '',
  });

  // 风险点输入
  const [riskPointInput, setRiskPointInput] = useState('');
  
  // 可用标签列表
  const [availableTags, setAvailableTags] = useState<RiskTag[]>([]);
  
  // 加载状态
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // 名单类型配置
  const listTypes = [
    { label: '黑名单', value: '黑名单', code: 'BLACKLIST', level: '高风险', color: 'bg-red-100 text-red-800' },
    { label: '灰名单', value: '灰名单', code: 'GREYLIST', level: '中风险', color: 'bg-orange-100 text-orange-800' },
    { label: '白名单', value: '白名单', code: 'WHITELIST', level: '低风险', color: 'bg-green-100 text-green-800' },
    { label: '观察名单', value: '观察名单', code: 'WATCHLIST', level: '中风险', color: 'bg-blue-100 text-blue-800' },
  ];

  // 经营状态选项
  const businessStatuses = ['在业', '注销', '吊销', '异常'];

  // 影响范围选项
  const impactScopes = ['全国', '北京市', '上海市', '广东省', '特定工作室'];

  // 加载风险标签
  useEffect(() => {
    loadTags();
    if (isEditMode) {
      loadEnterpriseData();
    }
  }, [id]);

  const loadTags = async () => {
    try {
      const tags = await api.riskEnterprises.getTags();
      setAvailableTags(tags);
    } catch (error) {
      console.error('加载标签失败:', error);
    }
  };

  const loadEnterpriseData = async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      const data = await api.riskEnterprises.getById(id);
      
      setFormData({
        enterpriseName: data.enterprise.enterprise_name,
        unifiedCreditCode: data.enterprise.unified_credit_code,
        taxpayerId: data.enterprise.taxpayer_id,
        listType: data.enterprise.list_type,
        listTypeCode: data.enterprise.list_type_code,
        riskTags: data.enterprise.risk_tags || [],
        primaryRiskTag: data.enterprise.primary_risk_tag,
        riskLevel: data.enterprise.risk_level,
        legalRepresentative: data.enterprise.legal_representative || '',
        registeredCapital: data.enterprise.registered_capital || '',
        establishmentDate: data.enterprise.establishment_date || '',
        businessStatus: data.enterprise.business_status || '在业',
        industryCategory: data.enterprise.industry_category || '',
        registeredAddress: data.enterprise.registered_address || '',
        contactPhone: data.enterprise.contact_phone || '',
        riskDescription: data.enterprise.risk_description,
        riskPoints: data.enterprise.risk_points || [],
        impactScope: data.enterprise.impact_scope || '全国',
        dataSource: data.enterprise.data_source || '人工添加',
        operationReason: '',
        effectiveDate: data.enterprise.effective_date?.split('T')[0] || '',
        expireDate: data.enterprise.expire_date?.split('T')[0] || '',
      });
    } catch (error) {
      console.error('加载企业数据失败:', error);
      setError('加载企业数据失败');
    } finally {
      setLoading(false);
    }
  };

  // 处理名单类型变化
  const handleListTypeChange = (value: string) => {
    const selected = listTypes.find(t => t.value === value);
    if (selected) {
      setFormData({
        ...formData,
        listType: selected.value,
        listTypeCode: selected.code,
        riskLevel: selected.level,
      });
    }
  };

  // 切换风险标签
  const toggleRiskTag = (tagCode: string) => {
    const newTags = formData.riskTags.includes(tagCode)
      ? formData.riskTags.filter(t => t !== tagCode)
      : [...formData.riskTags, tagCode];
    
    setFormData({
      ...formData,
      riskTags: newTags,
    });
  };

  // 添加风险点
  const addRiskPoint = () => {
    if (riskPointInput.trim()) {
      setFormData({
        ...formData,
        riskPoints: [...formData.riskPoints, riskPointInput.trim()],
      });
      setRiskPointInput('');
    }
  };

  // 删除风险点
  const removeRiskPoint = (index: number) => {
    setFormData({
      ...formData,
      riskPoints: formData.riskPoints.filter((_, i) => i !== index),
    });
  };

  // 表单验证
  const validateForm = () => {
    if (!formData.enterpriseName.trim()) {
      setError('请输入企业名称');
      return false;
    }
    if (!formData.unifiedCreditCode.trim()) {
      setError('请输入统一社会信用代码');
      return false;
    }
    if (formData.riskTags.length === 0) {
      setError('请至少选择一个风险标签');
      return false;
    }
    if (!formData.primaryRiskTag) {
      setError('请选择主要风险标签');
      return false;
    }
    if (!formData.riskDescription.trim()) {
      setError('请输入风险描述');
      return false;
    }
    if (!formData.operationReason.trim()) {
      setError('请输入操作原因');
      return false;
    }
    return true;
  };

  // 提交表单
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    try {
      setSubmitting(true);

      if (isEditMode && id) {
        await api.riskEnterprises.update(id, formData);
      } else {
        await api.riskEnterprises.create(formData);
      }

      navigate('/risk-enterprises');
    } catch (error: any) {
      console.error('保存失败:', error);
      setError(error.message || '保存失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  // 按分类筛选标签
  const getTagsByCategory = (category: string) => {
    return availableTags.filter(tag => tag.tag_category === category);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-6">
      <div className="max-w-5xl mx-auto px-6">
        {/* 页面头部 */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate('/risk-enterprises')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回列表
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEditMode ? '编辑风险企业' : '新增风险企业'}
          </h1>
          <p className="text-gray-500 mt-1">
            {isEditMode ? '修改企业风险信息' : '添加新的风险企业到名单库'}
          </p>
        </div>

        {/* 错误提示 */}
        {error && (
          <Card className="mb-6 p-4 bg-red-50 border-red-200">
            <div className="flex items-center gap-2 text-red-800">
              <AlertCircle className="h-5 w-5" />
              <span>{error}</span>
            </div>
          </Card>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 基本信息 */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">基本信息</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  企业名称 <span className="text-red-500">*</span>
                </label>
                <Input
                  value={formData.enterpriseName}
                  onChange={(e) => setFormData({ ...formData, enterpriseName: e.target.value })}
                  placeholder="请输入企业名称"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  统一社会信用代码 <span className="text-red-500">*</span>
                </label>
                <Input
                  value={formData.unifiedCreditCode}
                  onChange={(e) => setFormData({ ...formData, unifiedCreditCode: e.target.value })}
                  placeholder="18位统一社会信用代码"
                  maxLength={18}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  纳税人识别号
                </label>
                <Input
                  value={formData.taxpayerId}
                  onChange={(e) => setFormData({ ...formData, taxpayerId: e.target.value })}
                  placeholder="纳税人识别号（默认同信用代码）"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  法定代表人
                </label>
                <Input
                  value={formData.legalRepresentative}
                  onChange={(e) => setFormData({ ...formData, legalRepresentative: e.target.value })}
                  placeholder="请输入法定代表人"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  注册资本（万元）
                </label>
                <Input
                  type="number"
                  value={formData.registeredCapital}
                  onChange={(e) => setFormData({ ...formData, registeredCapital: e.target.value })}
                  placeholder="请输入注册资本"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  成立日期
                </label>
                <Input
                  type="date"
                  value={formData.establishmentDate}
                  onChange={(e) => setFormData({ ...formData, establishmentDate: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  经营状态
                </label>
                <select
                  value={formData.businessStatus}
                  onChange={(e) => setFormData({ ...formData, businessStatus: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {businessStatuses.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  行业分类
                </label>
                <Input
                  value={formData.industryCategory}
                  onChange={(e) => setFormData({ ...formData, industryCategory: e.target.value })}
                  placeholder="请输入行业分类"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  注册地址
                </label>
                <Input
                  value={formData.registeredAddress}
                  onChange={(e) => setFormData({ ...formData, registeredAddress: e.target.value })}
                  placeholder="请输入注册地址"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  联系电话
                </label>
                <Input
                  value={formData.contactPhone}
                  onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                  placeholder="请输入联系电话"
                />
              </div>
            </div>
          </Card>

          {/* 风险分类 */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">风险分类</h2>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                名单类型 <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-4 gap-3">
                {listTypes.map(type => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => handleListTypeChange(type.value)}
                    className={`
                      px-4 py-3 rounded-lg border-2 transition-all
                      ${formData.listType === type.value
                        ? `${type.color} border-current font-medium`
                        : 'bg-white border-gray-200 hover:border-gray-300'
                      }
                    `}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                风险标签 <span className="text-red-500">*</span>
                <span className="text-gray-500 text-xs ml-2">（可多选）</span>
              </label>
              
              {['名单类型', '业务风险', '合规风险', '行业特征', '频次异常', '信用评级'].map(category => {
                const tags = getTagsByCategory(category);
                if (tags.length === 0) return null;
                
                return (
                  <div key={category} className="mb-4">
                    <div className="text-sm text-gray-600 mb-2">{category}</div>
                    <div className="flex flex-wrap gap-2">
                      {tags.map(tag => (
                        <button
                          key={tag.tag_code}
                          type="button"
                          onClick={() => toggleRiskTag(tag.tag_code)}
                          className={`
                            px-3 py-1.5 rounded-md text-sm transition-all
                            ${formData.riskTags.includes(tag.tag_code)
                              ? 'bg-blue-600 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }
                          `}
                        >
                          {tag.tag_name} ({tag.risk_score}分)
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                主要风险标签 <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.primaryRiskTag}
                onChange={(e) => setFormData({ ...formData, primaryRiskTag: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">请选择主要风险标签</option>
                {formData.riskTags.map(tagCode => {
                  const tag = availableTags.find(t => t.tag_code === tagCode);
                  return tag ? (
                    <option key={tag.tag_code} value={tag.tag_name}>
                      {tag.tag_name}
                    </option>
                  ) : null;
                })}
              </select>
            </div>
          </Card>

          {/* 风险信息 */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">风险信息</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  风险描述 <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={formData.riskDescription}
                  onChange={(e) => setFormData({ ...formData, riskDescription: e.target.value })}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="请详细描述企业的风险情况..."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  风险点清单
                </label>
                <div className="flex gap-2 mb-2">
                  <Input
                    value={riskPointInput}
                    onChange={(e) => setRiskPointInput(e.target.value)}
                    placeholder="输入风险点后按回车添加"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addRiskPoint();
                      }
                    }}
                  />
                  <Button type="button" onClick={addRiskPoint}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                {formData.riskPoints.length > 0 && (
                  <div className="space-y-2">
                    {formData.riskPoints.map((point, index) => (
                      <div key={index} className="flex items-center gap-2 bg-gray-50 p-2 rounded">
                        <span className="flex-1 text-sm">{point}</span>
                        <button
                          type="button"
                          onClick={() => removeRiskPoint(index)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  影响范围
                </label>
                <select
                  value={formData.impactScope}
                  onChange={(e) => setFormData({ ...formData, impactScope: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {impactScopes.map(scope => (
                    <option key={scope} value={scope}>{scope}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  数据来源
                </label>
                <Input
                  value={formData.dataSource}
                  onChange={(e) => setFormData({ ...formData, dataSource: e.target.value })}
                  placeholder="如：税务稽查公告、工商数据等"
                />
              </div>
            </div>
          </Card>

          {/* 生效时间 */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">生效时间</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  生效日期 <span className="text-red-500">*</span>
                </label>
                <Input
                  type="date"
                  value={formData.effectiveDate}
                  onChange={(e) => setFormData({ ...formData, effectiveDate: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  失效日期
                  <span className="text-gray-500 text-xs ml-2">（留空表示永久）</span>
                </label>
                <Input
                  type="date"
                  value={formData.expireDate}
                  onChange={(e) => setFormData({ ...formData, expireDate: e.target.value })}
                />
              </div>
            </div>
          </Card>

          {/* 操作原因 */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">操作说明</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                操作原因 <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formData.operationReason}
                onChange={(e) => setFormData({ ...formData, operationReason: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="请说明添加/修改该企业的原因..."
                required
              />
            </div>
          </Card>

          {/* 操作按钮 */}
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/risk-enterprises')}
              disabled={submitting}
            >
              取消
            </Button>
            <Button type="submit" disabled={submitting}>
              <Save className="h-4 w-4 mr-2" />
              {submitting ? '保存中...' : (isEditMode ? '保存修改' : '添加企业')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RiskEnterpriseFormPage;
