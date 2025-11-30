import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, AlertCircle } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { mockRuleCategories } from '../data/mockData';

const RuleFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  // 表单数据
  const [formData, setFormData] = useState({
    category: '',
    name: '',
    description: '',
    ruleConditionDescription: '',
    priority: 50,
    isActive: true,
    action: 'flag' as 'flag' | 'reject' | 'approve' | 'review',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);

  // 触发动作选项
  const actions = [
    { value: 'flag', label: '标记提醒', color: 'bg-blue-100 text-blue-800', desc: '标记但不影响审核' },
    { value: 'review', label: '人工复核', color: 'bg-orange-100 text-orange-800', desc: '转入人工审核队列' },
    { value: 'reject', label: '自动拒绝', color: 'bg-red-100 text-red-800', desc: '直接拒绝发票' },
    { value: 'approve', label: '自动通过', color: 'bg-green-100 text-green-800', desc: '直接通过发票' },
  ];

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
    if (!formData.ruleConditionDescription.trim()) {
      setError('请输入规则判断条件');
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

          {/* 规则判断条件 */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">规则判断条件 <span className="text-red-500">*</span></h2>
            <p className="text-sm text-gray-500 mb-4">描述规则的具体判断条件和逻辑</p>
            <textarea
              value={formData.ruleConditionDescription}
              onChange={(e) => setFormData({ ...formData, ruleConditionDescription: e.target.value })}
              rows={6}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="例如：&#10;1. 发票金额大于10000元&#10;2. 销售方在风险名单中&#10;3. 发票类型为增值税专用发票且税额超过限额"
              required
            />
            <p className="text-xs text-gray-500 mt-2">
              💡 提示：请详细描述规则的判断逻辑，包括字段、条件和阈值等信息
            </p>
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
