import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Plus, X, AlertCircle, HelpCircle } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { mockRuleCategories } from '../data/mockData';

interface RuleCondition {
  id: string;
  field: string;
  operator: string;
  value: string;
  dataType: string;
}

const RuleFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  // 表单数据
  const [formData, setFormData] = useState({
    category: '',
    name: '',
    description: '',
    ruleType: 'basic' as 'basic' | 'amount' | 'info' | 'business' | 'compliance',
    priority: 50,
    isActive: true,
    action: 'flag' as 'flag' | 'reject' | 'approve' | 'review',
    conditions: [] as RuleCondition[],
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);

  // 规则类型选项
  const ruleTypes = [
    { value: 'basic', label: '基础规则', desc: '基本的发票信息验证' },
    { value: 'amount', label: '金额规则', desc: '金额相关的审核规则' },
    { value: 'info', label: '信息规则', desc: '发票信息完整性检查' },
    { value: 'business', label: '业务规则', desc: '业务逻辑相关规则' },
    { value: 'compliance', label: '合规规则', desc: '合规性检查规则' },
  ];

  // 触发动作选项
  const actions = [
    { value: 'flag', label: '标记提醒', color: 'bg-blue-100 text-blue-800', desc: '标记但不影响审核' },
    { value: 'review', label: '人工复核', color: 'bg-orange-100 text-orange-800', desc: '转入人工审核队列' },
    { value: 'reject', label: '自动拒绝', color: 'bg-red-100 text-red-800', desc: '直接拒绝发票' },
    { value: 'approve', label: '自动通过', color: 'bg-green-100 text-green-800', desc: '直接通过发票' },
  ];

  // 可选字段
  const availableFields = [
    { value: 'amount', label: '发票金额', dataType: 'number' },
    { value: 'tax_amount', label: '税额', dataType: 'number' },
    { value: 'purchaser_name', label: '购买方名称', dataType: 'string' },
    { value: 'seller_name', label: '销售方名称', dataType: 'string' },
    { value: 'seller_tax_id', label: '销售方税号', dataType: 'string' },
    { value: 'issue_date', label: '开票日期', dataType: 'date' },
    { value: 'invoice_type', label: '发票类型', dataType: 'string' },
    { value: 'supplier_in_risk_list', label: '销售方在风险名单', dataType: 'boolean' },
    { value: 'supplier_risk_level', label: '销售方风险等级', dataType: 'string' },
    { value: 'supplier_risk_score', label: '销售方风险评分', dataType: 'number' },
  ];

  // 操作符选项
  const getOperators = (dataType: string) => {
    switch (dataType) {
      case 'number':
        return [
          { value: 'gt', label: '大于 (>)' },
          { value: 'gte', label: '大于等于 (≥)' },
          { value: 'lt', label: '小于 (<)' },
          { value: 'lte', label: '小于等于 (≤)' },
          { value: 'eq', label: '等于 (=)' },
          { value: 'ne', label: '不等于 (≠)' },
          { value: 'between', label: '介于之间' },
        ];
      case 'string':
        return [
          { value: 'eq', label: '等于' },
          { value: 'ne', label: '不等于' },
          { value: 'contains', label: '包含' },
          { value: 'not_contains', label: '不包含' },
          { value: 'starts_with', label: '开头是' },
          { value: 'ends_with', label: '结尾是' },
          { value: 'regex', label: '正则匹配' },
        ];
      case 'boolean':
        return [
          { value: 'eq', label: '等于' },
        ];
      case 'date':
        return [
          { value: 'gt', label: '晚于' },
          { value: 'lt', label: '早于' },
          { value: 'eq', label: '等于' },
          { value: 'between', label: '介于之间' },
        ];
      default:
        return [];
    }
  };

  // 加载规则分类
  useEffect(() => {
    loadCategories();
    if (isEditMode) {
      loadRuleData();
    }
  }, [id]);

  const loadCategories = async () => {
    // 从规则分类模块加载启用的分类，按sortOrder排序
    const activeCategories = mockRuleCategories
      .filter(cat => cat.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map(cat => cat.name);
    setCategories(activeCategories);
  };

  const loadRuleData = async () => {
    if (!id) return;
    try {
      setLoading(true);
      // TODO: 从API加载规则数据
      // const data = await api.rules.getById(id);
      // setFormData(data);
    } catch (error) {
      console.error('加载规则失败:', error);
      setError('加载规则数据失败');
    } finally {
      setLoading(false);
    }
  };

  // 添加条件
  const addCondition = () => {
    const newCondition: RuleCondition = {
      id: Date.now().toString(),
      field: 'amount',
      operator: 'gt',
      value: '',
      dataType: 'number',
    };
    setFormData({
      ...formData,
      conditions: [...formData.conditions, newCondition],
    });
  };

  // 更新条件
  const updateCondition = (id: string, updates: Partial<RuleCondition>) => {
    setFormData({
      ...formData,
      conditions: formData.conditions.map(cond =>
        cond.id === id ? { ...cond, ...updates } : cond
      ),
    });
  };

  // 删除条件
  const removeCondition = (id: string) => {
    setFormData({
      ...formData,
      conditions: formData.conditions.filter(cond => cond.id !== id),
    });
  };

  // 字段变更时更新数据类型
  const handleFieldChange = (conditionId: string, field: string) => {
    const selectedField = availableFields.find(f => f.value === field);
    if (selectedField) {
      updateCondition(conditionId, {
        field,
        dataType: selectedField.dataType,
        operator: getOperators(selectedField.dataType)[0]?.value || 'eq',
        value: '',
      });
    }
  };

  // 表单验证
  const validateForm = () => {
    if (!formData.category.trim()) {
      setError('请选择规则分类');
      return false;
    }
    if (!formData.name.trim()) {
      setError('请输入规则名称');
      return false;
    }
    if (!formData.description.trim()) {
      setError('请输入规则描述');
      return false;
    }
    if (formData.conditions.length === 0) {
      setError('请至少添加一个规则条件');
      return false;
    }
    // 验证所有条件的值都已填写
    for (const cond of formData.conditions) {
      if (!cond.value.trim()) {
        setError('请填写所有条件的值');
        return false;
      }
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
      setLoading(true);

      // 构建提交数据
      const submitData = {
        ...formData,
        conditions: JSON.stringify(formData.conditions),
      };

      if (isEditMode && id) {
        // TODO: 更新规则 API
        // await api.rules.update(id, submitData);
        console.log('更新规则:', submitData);
      } else {
        // TODO: 创建规则 API
        // await api.rules.create(submitData);
        console.log('创建规则:', submitData);
      }

      navigate('/rules');
    } catch (error: any) {
      console.error('保存失败:', error);
      setError(error.message || '保存失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  // 生成条件描述
  const getConditionDescription = (condition: RuleCondition) => {
    const field = availableFields.find(f => f.value === condition.field);
    const operator = getOperators(condition.dataType).find(op => op.value === condition.operator);
    return `${field?.label || condition.field} ${operator?.label || condition.operator} ${condition.value}`;
  };

  if (loading && isEditMode) {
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
            onClick={() => navigate('/rules')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回列表
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEditMode ? '编辑审核规则' : '新增审核规则'}
          </h1>
          <p className="text-gray-500 mt-1">
            {isEditMode ? '修改规则配置信息' : '配置新的发票审核规则'}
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
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    规则分类 <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">请选择分类</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    规则类型 <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.ruleType}
                    onChange={(e) => setFormData({ ...formData, ruleType: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    {ruleTypes.map(type => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    {ruleTypes.find(t => t.value === formData.ruleType)?.desc}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  规则名称 <span className="text-red-500">*</span>
                </label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="请输入规则名称，如：大额发票检查"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  规则描述 <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="详细描述规则的目的和应用场景..."
                  required
                />
              </div>
            </div>
          </Card>

          {/* 规则条件 */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold">规则条件</h2>
                <p className="text-sm text-gray-500 mt-1">配置规则的触发条件，所有条件需同时满足</p>
              </div>
              <Button type="button" onClick={addCondition} variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                添加条件
              </Button>
            </div>

            {formData.conditions.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <HelpCircle className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                <p>暂无条件，请点击"添加条件"按钮添加</p>
              </div>
            ) : (
              <div className="space-y-4">
                {formData.conditions.map((condition, index) => (
                  <div key={condition.id} className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-medium">
                        {index + 1}
                      </div>
                      
                      <div className="flex-1 grid grid-cols-3 gap-3">
                        {/* 字段选择 */}
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">字段</label>
                          <select
                            value={condition.field}
                            onChange={(e) => handleFieldChange(condition.id, e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            {availableFields.map(field => (
                              <option key={field.value} value={field.value}>
                                {field.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* 操作符选择 */}
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">操作符</label>
                          <select
                            value={condition.operator}
                            onChange={(e) => updateCondition(condition.id, { operator: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            {getOperators(condition.dataType).map(op => (
                              <option key={op.value} value={op.value}>
                                {op.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* 值输入 */}
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">值</label>
                          {condition.dataType === 'boolean' ? (
                            <select
                              value={condition.value}
                              onChange={(e) => updateCondition(condition.id, { value: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                              <option value="">请选择</option>
                              <option value="true">是/True</option>
                              <option value="false">否/False</option>
                            </select>
                          ) : (
                            <Input
                              type={condition.dataType === 'number' ? 'number' : 'text'}
                              value={condition.value}
                              onChange={(e) => updateCondition(condition.id, { value: e.target.value })}
                              placeholder={
                                condition.dataType === 'number' ? '输入数字' :
                                condition.dataType === 'date' ? 'YYYY-MM-DD' :
                                '输入值'
                              }
                              className="text-sm"
                            />
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeCondition(condition.id)}
                        className="flex-shrink-0 text-red-500 hover:text-red-700 mt-6"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>

                    {/* 条件描述 */}
                    <div className="mt-3 ml-11 text-sm text-gray-600 bg-white px-3 py-2 rounded border border-gray-200">
                      <span className="font-medium">条件描述：</span>
                      {getConditionDescription(condition)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* 触发动作 */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">触发动作</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                当规则条件满足时执行的动作 <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                {actions.map(action => (
                  <button
                    key={action.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, action: action.value as any })}
                    className={`
                      p-4 rounded-lg border-2 transition-all text-left
                      ${formData.action === action.value
                        ? `${action.color} border-current font-medium`
                        : 'bg-white border-gray-200 hover:border-gray-300'
                      }
                    `}
                  >
                    <div className="font-medium text-base mb-1">{action.label}</div>
                    <div className="text-sm opacity-75">{action.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {/* 优先级和状态 */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">其他设置</h2>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  优先级
                  <span className="text-gray-500 text-xs ml-2">(0-100，数值越大优先级越高)</span>
                </label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) || 0 })}
                />
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all"
                      style={{ width: `${formData.priority}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium text-gray-700 w-12 text-right">
                    {formData.priority}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  规则状态
                </label>
                <div className="flex items-center gap-4 mt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={formData.isActive}
                      onChange={() => setFormData({ ...formData, isActive: true })}
                      className="w-4 h-4"
                    />
                    <Badge variant="success">启用</Badge>
                    <span className="text-sm text-gray-600">规则生效</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={!formData.isActive}
                      onChange={() => setFormData({ ...formData, isActive: false })}
                      className="w-4 h-4"
                    />
                    <Badge variant="secondary">禁用</Badge>
                    <span className="text-sm text-gray-600">规则不生效</span>
                  </label>
                </div>
              </div>
            </div>
          </Card>

          {/* 操作按钮 */}
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/rules')}
              disabled={loading}
            >
              取消
            </Button>
            <Button type="submit" disabled={loading}>
              <Save className="h-4 w-4 mr-2" />
              {loading ? '保存中...' : (isEditMode ? '保存修改' : '创建规则')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RuleFormPage;
