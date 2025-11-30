import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, AlertCircle } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { mockRuleCategories } from '../data/mockData';
import { useRuleStore } from '../store/ruleStore';
import { useAuthStore } from '../store/authStore';

const RuleFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;
  
  const { addRule, updateRule, getRuleById } = useRuleStore();
  const { user } = useAuthStore();

  // 表单数据
  const [formData, setFormData] = useState({
    category: '',
    name: '',
    description: '',
    ruleConditionDescription: '',
    expenseCategories: [] as string[],
    isActive: true,
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);

  // 费用分类选项
  const expenseCategoryOptions = [
    '办公用品',
    '差旅费',
    '业务招待费',
    '通讯费',
    '交通费',
    '租赁费',
    '水电费',
    '物业费',
    '咨询服务费',
    '培训费',
    '广告宣传费',
    '维修费',
    '其他',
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
    try {
      setLoading(true);
      if (id) {
        const rule = getRuleById(id);
        if (rule) {
          setFormData({
            category: rule.category,
            name: rule.name,
            description: rule.description,
            ruleConditionDescription: rule.description, // 使用description作为ruleConditionDescription
            expenseCategories: [], // 如果有存储这个字段，从 rule 中获取
            isActive: rule.isActive,
          });
        } else {
          setError('规则不存在');
        }
      }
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
    if (formData.expenseCategories.length === 0) {
      setError('请至少选择一个适用的费用分类');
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
        name: formData.name,
        category: formData.category,
        description: formData.description,
        conditions: [], // 暂时使用空数组，后续可以根据ruleConditionDescription解析
        priority: 50, // 默认优先级
        isActive: formData.isActive,
        createdBy: user?.id || '1',
        createdByName: user?.username || '用户',
      };

      if (isEditMode && id) {
        updateRule(id, submitData);
        console.log('更新规则:', submitData);
      } else {
        addRule(submitData);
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

  // AI智能转译功能
  const handleAutoTranslate = async () => {
    if (!formData.description.trim()) {
      setError('请先输入规则描述');
      return;
    }

    try {
      setTranslating(true);
      setError('');

      // 模拟 AI 转译过程（可以后续替换为真实的 AI API）
      await new Promise(resolve => setTimeout(resolve, 1500));

      // 智能解析规则描述，生成结构化判断条件
      const translatedCondition = generateConditionFromDescription(formData.description);
      
      setFormData({
        ...formData,
        ruleConditionDescription: translatedCondition
      });
    } catch (error: any) {
      console.error('转译失败:', error);
      setError('转译失败，请重试');
    } finally {
      setTranslating(false);
    }
  };

  // 根据描述生成判断条件
  const generateConditionFromDescription = (description: string): string => {
    const desc = description.toLowerCase();
    let conditions: string[] = [];

    // 解析关键词并生成条件
    
    // 金额相关
    if (desc.includes('金额') || desc.includes('价格') || desc.includes('大于') || desc.includes('超过')) {
      const amountMatch = desc.match(/(\d+)/);
      const amount = amountMatch ? amountMatch[1] : '10000';
      conditions.push(`发票金额 > ${amount}元`);
    }

    // 风险企业相关
    if (desc.includes('风险') || desc.includes('黑名单') || desc.includes('灰名单')) {
      conditions.push('销售方在风险企业名单中');
    }

    // 发票类型相关
    if (desc.includes('增值税专用发票')) {
      conditions.push('发票类型 = 增值税专用发票');
    } else if (desc.includes('电子发票')) {
      conditions.push('发票类型 = 电子发票');
    }

    // 税额相关
    if (desc.includes('税额')) {
      conditions.push('税额符合规定比例');
    }

    // 审批相关
    if (desc.includes('审批') || desc.includes('复核')) {
      conditions.push('需要人工审批');
    }

    // 差旅费相关
    if (desc.includes('差旅')) {
      conditions.push('费用类型 = 差旅费');
    }

    // 招待费相关
    if (desc.includes('招待') || desc.includes('业务招待')) {
      conditions.push('费用类型 = 业务招待费');
    }

    // 限额相关
    if (desc.includes('限额')) {
      conditions.push('检查是否超过预算限额');
    }

    // 如果没有解析出条件，生成通用模板
    if (conditions.length === 0) {
      conditions = [
        '根据规则描述设置具体判断条件',
        '字段条件：[请根据实际需求填写]',
        '阈值条件：[请根据实际需求填写]'
      ];
    }

    // 格式化输出
    return conditions.map((cond, index) => `${index + 1}. ${cond}`).join('\n');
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

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  适用的费用分类 <span className="text-red-500">*</span>
                  <span className="text-gray-500 text-xs ml-2">(可多选)</span>
                </label>
                <div className="border border-gray-300 rounded-lg p-3 max-h-48 overflow-y-auto bg-gray-50">
                  <div className="grid grid-cols-3 gap-2">
                    {expenseCategoryOptions.map(option => (
                      <label key={option} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                        <input
                          type="checkbox"
                          checked={formData.expenseCategories.includes(option)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFormData({
                                ...formData,
                                expenseCategories: [...formData.expenseCategories, option]
                              });
                            } else {
                              setFormData({
                                ...formData,
                                expenseCategories: formData.expenseCategories.filter(c => c !== option)
                              });
                            }
                          }}
                          className="w-4 h-4 text-blue-600"
                        />
                        <span className="text-sm text-gray-700">{option}</span>
                      </label>
                    ))}
                  </div>
                </div>
                {formData.expenseCategories.length === 0 ? (
                  <p className="text-xs text-red-500 mt-2">
                    ⚠️ 请至少选择一个费用分类
                  </p>
                ) : (
                  <div className="mt-2">
                    <p className="text-xs text-gray-500 mb-2">
                      已选择 {formData.expenseCategories.length} 个分类：
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {formData.expenseCategories.map(cat => (
                        <Badge key={cat} variant="default" className="text-xs">
                          {cat}
                          <button
                            type="button"
                            onClick={() => setFormData({
                              ...formData,
                              expenseCategories: formData.expenseCategories.filter(c => c !== cat)
                            })}
                            className="ml-1 hover:text-red-600"
                          >
                            ×
                          </button>
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* 规则判断条件 */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">规则判断条件 <span className="text-red-500">*</span></h2>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAutoTranslate}
                disabled={translating || !formData.description.trim()}
                className="flex items-center gap-2"
              >
                {translating ? (
                  <>
                    <span className="animate-spin">⏳</span>
                    AI转译中...
                  </>
                ) : (
                  <>
                    <span>✨</span>
                    AI智能转译
                  </>
                )}
              </Button>
            </div>
            <p className="text-sm text-gray-500 mb-4">
              描述规则的具体判断条件和逻辑，或点击“AI智能转译”按钮根据上方规则描述自动生成
            </p>
            <textarea
              value={formData.ruleConditionDescription}
              onChange={(e) => setFormData({ ...formData, ruleConditionDescription: e.target.value })}
              rows={6}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="例如：&#10;1. 发票金额大于10000元&#10;2. 销售方在风险名单中&#10;3. 发票类型为增值税专用发票且税额超过限额"
              required
            />
            <div className="mt-2 flex items-start gap-2 text-xs text-gray-500">
              <span>💡</span>
              <div>
                <p>提示：请详细描述规则的判断逻辑，包括字段、条件和阈值等信息</p>
                <p className="mt-1 text-blue-600">
                  ✨ 使用AI转译：先在上方填写规则描述，然后点击“AI智能转译”按钮，系统将自动解析并生成结构化的判断条件
                </p>
              </div>
            </div>
          </Card>

          {/* 规则状态 */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">规则状态</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                设置规则是否生效
              </label>
              <div className="flex items-center gap-4">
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
