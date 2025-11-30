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
    firstReviewNode: '',
    secondReviewNode: '',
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

  // 审核节点选项
  const reviewNodeOptions = [
    'AI智能审核',
    '部门主管审核',
    '财务主管审核',
    '总经理审批',
    '财务总监审批',
    '人工复核',
    '风控审核',
    '自动通过',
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
            ruleConditionDescription: rule.ruleConditionDescription || rule.description,
            expenseCategories: rule.expenseCategories || [],
            firstReviewNode: rule.firstReviewNode || '',
            secondReviewNode: rule.secondReviewNode || '',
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
      const submitData: any = {
        name: formData.name,
        category: formData.category,
        description: formData.description,
        ruleConditionDescription: formData.ruleConditionDescription,
        expenseCategories: formData.expenseCategories,
        firstReviewNode: formData.firstReviewNode,
        secondReviewNode: formData.secondReviewNode,
        conditions: [], // 暂时使用空数组
        isActive: formData.isActive,
      };

      if (isEditMode && id) {
        // 编辑模式，不更新创建人信息
        updateRule(id, submitData);
        console.log('更新规则:', submitData);
      } else {
        // 新增模式，添加创建人信息
        submitData.createdBy = user?.id || '1';
        submitData.createdByName = user?.username || '用户';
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

  // 根据描述生成判断条件（增强版，支持多条件智能解析）
  const generateConditionFromDescription = (description: string): string => {
    const desc = description.toLowerCase();
    let conditions: string[] = [];

    // 1. 金额相关条件（支持多个金额阈值）
    const amountPatterns = [
      { regex: /金额.*?大于.*?(\d+)/g, template: (n: string) => `发票金额 > ${n}元` },
      { regex: /金额.*?超过.*?(\d+)/g, template: (n: string) => `发票金额 > ${n}元` },
      { regex: /金额.*?小于.*?(\d+)/g, template: (n: string) => `发票金额 < ${n}元` },
      { regex: /金额.*?不超过.*?(\d+)/g, template: (n: string) => `发票金额 ≤ ${n}元` },
      { regex: /金额.*?介于.*?(\d+).*?(\d+)/g, template: (n1: string, n2: string) => `发票金额介于 ${n1}元 ~ ${n2}元之间` },
      { regex: /单次.*?(\d+)/g, template: (n: string) => `单次金额 > ${n}元` },
    ];

    amountPatterns.forEach(pattern => {
      const matches = [...desc.matchAll(pattern.regex)];
      matches.forEach(match => {
        if (match[2]) {
          conditions.push(pattern.template(match[1], match[2]));
        } else if (match[1]) {
          conditions.push(pattern.template(match[1]));
        }
      });
    });

    // 如果没有匹配到具体金额，但提到了金额相关词汇
    if (conditions.length === 0 && (desc.includes('金额') || desc.includes('价格'))) {
      const generalAmount = desc.match(/(\d+)/);
      if (generalAmount) {
        conditions.push(`发票金额 > ${generalAmount[1]}元`);
      }
    }

    // 2. 费用类型/发票类别
    const categoryMap: { [key: string]: string } = {
      '办公用品': '办公用品',
      '差旅': '差旅费',
      '交通': '交通费',
      '招待': '业务招待费',
      '业务招待': '业务招待费',
      '通讯': '通讯费',
      '电话': '通讯费',
      '网络': '通讯费',
      '租赁': '租赁费',
      '水电': '水电费',
      '物业': '物业费',
      '咨询': '咨询服务费',
      '培训': '培训费',
      '广告': '广告宣传费',
      '宣传': '广告宣传费',
      '维修': '维修费',
    };

    Object.entries(categoryMap).forEach(([keyword, category]) => {
      if (desc.includes(keyword)) {
        conditions.push(`费用类型 = ${category}`);
      }
    });

    // 3. 发票类型
    const invoiceTypes = [
      { keywords: ['增值税专用发票', '专用发票'], type: '增值税专用发票' },
      { keywords: ['增值税普通发票', '普通发票'], type: '增值税普通发票' },
      { keywords: ['电子发票'], type: '电子发票' },
      { keywords: ['纸质发票'], type: '纸质发票' },
    ];

    invoiceTypes.forEach(({ keywords, type }) => {
      if (keywords.some(kw => desc.includes(kw))) {
        conditions.push(`发票类型 = ${type}`);
      }
    });

    // 4. 风险检测
    if (desc.includes('风险') || desc.includes('黑名单') || desc.includes('灰名单')) {
      conditions.push('销售方在风险企业名单中');
    }
    if (desc.includes('白名单')) {
      conditions.push('销售方在白名单中');
    }
    if (desc.includes('观察名单')) {
      conditions.push('销售方在观察名单中');
    }

    // 5. 税额相关
    if (desc.includes('税额') || desc.includes('税率')) {
      if (desc.includes('符合') || desc.includes('正常') || desc.includes('比例')) {
        conditions.push('税额符合规定比例');
      } else {
        conditions.push('检查税额是否异常');
      }
    }

    // 6. 审批流程
    const approvalKeywords = ['审批', '复核', '审核', '主管', '经理', '总监', '财务'];
    if (approvalKeywords.some(kw => desc.includes(kw))) {
      if (desc.includes('主管')) conditions.push('需要主管审批');
      else if (desc.includes('经理')) conditions.push('需要部门经理审批');
      else if (desc.includes('总监') || desc.includes('财务总监')) conditions.push('需要财务总监审批');
      else if (desc.includes('人工')) conditions.push('需要人工审批');
      else conditions.push('需要审批流程');
    }

    // 7. 预算和限额
    if (desc.includes('预算') || desc.includes('限额')) {
      conditions.push('检查是否超过预算限额');
    }
    if (desc.includes('月度限额')) {
      conditions.push('检查是否超过月度限额');
    }
    if (desc.includes('年度限额')) {
      conditions.push('检查是否超过年度限额');
    }

    // 8. 时间相关
    if (desc.includes('过期') || desc.includes('开票日期')) {
      conditions.push('检查发票开票日期是否在有效期内');
    }
    if (desc.includes('当月') || desc.includes('本月')) {
      conditions.push('发票必须为本月开具');
    }

    // 9. 发票要素完整性
    if (desc.includes('抬头') || desc.includes('购买方')) {
      conditions.push('发票抬头必须与企业名称一致');
    }
    if (desc.includes('税号')) {
      conditions.push('纳税人识别号格式正确');
    }
    if (desc.includes('印章') || desc.includes('盖章')) {
      conditions.push('发票需加盖财务专用章');
    }

    // 10. 重复性检查
    if (desc.includes('重复') || desc.includes('已报销')) {
      conditions.push('检查发票是否重复报销');
    }

    // 11. 供应商相关
    if (desc.includes('供应商') || desc.includes('销售方')) {
      conditions.push('验证供应商资质');
    }
    if (desc.includes('合同')) {
      conditions.push('检查是否有对应合同');
    }

    // 12. 特殊场景
    if (desc.includes('连号') || desc.includes('连续')) {
      conditions.push('检查发票号码是否连号');
    }
    if (desc.includes('异地') || desc.includes('跨省')) {
      conditions.push('异地发票需特别审核');
    }

    // 去重
    conditions = Array.from(new Set(conditions));

    // 如果没有解析出任何条件，生成通用模板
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

          {/* 审核节点配置 */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">审核节点配置</h2>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  初审节点
                  <span className="text-gray-500 text-xs ml-2">(规则触发后第一个审核节点)</span>
                </label>
                <select
                  value={formData.firstReviewNode}
                  onChange={(e) => setFormData({ ...formData, firstReviewNode: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">请选择初审节点</option>
                  {reviewNodeOptions.map(node => (
                    <option key={node} value={node}>{node}</option>
                  ))}
                </select>
                {formData.firstReviewNode && (
                  <div className="mt-2">
                    <Badge variant="default" className="text-xs">
                      {formData.firstReviewNode}
                    </Badge>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  复审节点
                  <span className="text-gray-500 text-xs ml-2">(初审后的第二个审核节点)</span>
                </label>
                <select
                  value={formData.secondReviewNode}
                  onChange={(e) => setFormData({ ...formData, secondReviewNode: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">请选择复审节点</option>
                  {reviewNodeOptions.map(node => (
                    <option key={node} value={node}>{node}</option>
                  ))}
                </select>
                {formData.secondReviewNode && (
                  <div className="mt-2">
                    <Badge variant="default" className="text-xs">
                      {formData.secondReviewNode}
                    </Badge>
                  </div>
                )}
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-4">
              💡 提示：可选配置，不选择则跟随系统默认审核流程。初审节点通常为第一层审核，复审节点为更高层级的复核审批。
            </p>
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
