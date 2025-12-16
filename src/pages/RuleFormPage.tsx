import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, AlertCircle } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { useRuleStore } from '../store/ruleStore';
import { useAuthStore } from '../store/authStore';
import { api } from '../lib/api';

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
    auditStatus: '待初审' as '待初审' | '待复审' | '完成',
    isActive: true,
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);
  const [ruleNumber, setRuleNumber] = useState<string>('');
  const [expenseCategoryOptions, setExpenseCategoryOptions] = useState<string[]>([]);

  // 审核状态选项
  const auditStatusOptions: Array<'待初审' | '待复审' | '完成'> = [
    '待初审',
    '待复审',
    '完成',
  ];

  // 加载规则分类、费用分类和规则编号
  useEffect(() => {
    const init = async () => {
      await loadCategories();
      await loadExpenseCategories();
      if (isEditMode) {
        await loadRuleData();
      } else {
        // 新增模式：生成下一个规则编号
        generateNextRuleNumber();
      }
    };
    init();
  }, [id]);
  
  // 当费用分类选项加载完成后，如果规则的费用分类为空（数据库中为空），则设置为全选
  useEffect(() => {
    if (isEditMode && expenseCategoryOptions.length > 0 && formData.expenseCategories.length === 0) {
      const rule = getRuleById(id!);
      console.log('🔍 检查是否需要设置全选:', {
        规则ID: id,
        规则费用分类: rule?.expenseCategories,
        规则费用分类长度: rule?.expenseCategories?.length,
        当前表单费用分类长度: formData.expenseCategories.length,
        费用分类选项长度: expenseCategoryOptions.length
      });
      
      // 只有当规则本身的费用分类为空时，才设置为全选
      if (rule && (!rule.expenseCategories || rule.expenseCategories.length === 0)) {
        console.log('📋 规则费用分类为空，设置为全选');
        setFormData(prev => ({
          ...prev,
          expenseCategories: [...expenseCategoryOptions]
        }));
      } else if (rule && rule.expenseCategories && rule.expenseCategories.length > 0) {
        // 如果规则有费用分类，但表单中为空（可能是时序问题），则恢复规则的费用分类
        console.log('📋 恢复规则原有的费用分类:', rule.expenseCategories);
        setFormData(prev => ({
          ...prev,
          expenseCategories: [...rule.expenseCategories]
        }));
      }
    }
  }, [expenseCategoryOptions, isEditMode]);
  
  const generateNextRuleNumber = () => {
    const { rules } = useRuleStore.getState();
    const maxNumber = rules.reduce((max, rule) => {
      const num = parseInt(rule.ruleNumber, 10);
      return num > max ? num : max;
    }, 0);
    const nextNumber = String(maxNumber + 1).padStart(3, '0');
    setRuleNumber(nextNumber);
  };

  const loadCategories = async () => {
    // 从API加载规则分类
    try {
      const response = await api.ruleCategories.list();
      if (response.success && response.data) {
        const activeCategories = response.data
          .filter((cat: any) => cat.is_active)
          .sort((a: any, b: any) => a.sort_order - b.sort_order)
          .map((cat: any) => cat.name);
        
        setCategories(activeCategories);
        console.log('📋 已加载 ' + activeCategories.length + ' 个规则分类（来自 API）');
      } else {
        console.log('📭 规则分类为空，请先在"规则分类配置"中添加分类');
        setCategories([]);
      }
    } catch (error) {
      console.error('❌ 加载规则分类失败:', error);
      setCategories([]);
    }
  };

  const loadExpenseCategories = async () => {
    // 从API加载费用分类
    try {
      const response = await api.expenseCategories.active();
      if (response.success && response.data) {
        const categoryNames = response.data
          .sort((a: any, b: any) => a.sort_order - b.sort_order)
          .map((cat: any) => cat.name);
        
        setExpenseCategoryOptions(categoryNames);
        console.log('💰 已加载 ' + categoryNames.length + ' 个费用分类（来自 API）');
      } else {
        console.log('📭 费用分类为空');
        setExpenseCategoryOptions([]);
      }
    } catch (error) {
      console.error('加载费用分类失败:', error);
      setExpenseCategoryOptions([]);
    }
  };

  const loadRuleData = async () => {
    try {
      setLoading(true);
      if (id) {
        const rule = getRuleById(id);
        if (rule) {
          setRuleNumber(rule.ruleNumber);
          
          console.log('🔍 loadRuleData - 规则原始数据:', {
            id: rule.id,
            expenseCategories: rule.expenseCategories,
            expenseCategoriesLength: rule.expenseCategories?.length,
            expenseCategoryOptionsLength: expenseCategoryOptions.length
          });
          
          // 处理费用分类
          let expenseCategories = rule.expenseCategories || [];
          
          // 如果为空数组，等待费用分类选项加载完成后再判断是否全选
          if (expenseCategories.length === 0 && expenseCategoryOptions.length > 0) {
            // 空数组表示全选，设置为所有费用分类
            expenseCategories = [...expenseCategoryOptions];
            console.log('📋 规则费用分类为空，自动设置为全选:', expenseCategories);
          } else {
            console.log('📋 使用规则原有的费用分类:', expenseCategories);
          }
          
          setFormData({
            category: rule.category,
            name: rule.name,
            description: rule.description,
            ruleConditionDescription: rule.ruleConditionDescription || rule.description,
            expenseCategories,
            auditStatus: rule.auditStatus,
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
        auditStatus: formData.auditStatus,
        conditions: [], // 暂时使用空数组
        isActive: formData.isActive,
      };

      console.log('📤 准备提交的数据:', {
        id,
        expenseCategories: submitData.expenseCategories,
        expenseCategoriesLength: submitData.expenseCategories.length
      });

      if (isEditMode && id) {
        // 编辑模式，不更新创建人信息
        await updateRule(id, submitData);
        console.log('✅ 规则更新成功:', submitData);
        alert('规则更新成功！');
      } else {
        // 新增模式，添加创建人信息
        submitData.createdBy = user?.id || '1';
        submitData.createdByName = user?.username || '用户';
        addRule(submitData);
        console.log('✅ 规则创建成功:', submitData);
        alert('规则创建成功！');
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
    <div className="min-h-screen bg-gray-50">
      {/* 固定的页面头部 */}
      <div className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/rules')}
            className="mb-3 text-base font-medium hover:bg-blue-50 hover:text-blue-700"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            返回列表
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEditMode ? '编辑审核规则' : '新增审核规则'}
          </h1>
          <p className="text-gray-500 mt-1">
            {isEditMode ? '修改规则配置信息' : '配置新的发票审核规则'}
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-6">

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
                  规则编号
                </label>
                <div className="flex items-center gap-2">
                  <code className="px-3 py-2 text-sm font-mono bg-gray-100 text-gray-700 rounded-lg border border-gray-300">
                    {ruleNumber || '加载中...'}
                  </code>
                  <span className="text-xs text-gray-500">
                    {isEditMode ? '（不可修改）' : '（系统自动生成）'}
                  </span>
                </div>
              </div>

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
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    适用的费用分类 <span className="text-red-500">*</span>
                    <span className="text-gray-500 text-xs ml-2">(可多选)</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      if (formData.expenseCategories.length === expenseCategoryOptions.length) {
                        // 全部已选中，则取消全选
                        setFormData({ ...formData, expenseCategories: [] });
                      } else {
                        // 否则全选
                        setFormData({ ...formData, expenseCategories: [...expenseCategoryOptions] });
                      }
                    }}
                    className={`px-3 py-1 text-sm font-medium rounded-md border transition-colors ${
                      formData.expenseCategories.length === expenseCategoryOptions.length 
                        ? 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200' 
                        : 'bg-blue-50 text-blue-700 border-blue-300 hover:bg-blue-100'
                    }`}
                  >
                    {formData.expenseCategories.length === expenseCategoryOptions.length ? '✕ 取消全选' : '✓ 全选'}
                  </button>
                </div>
                <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
                  <div className="grid grid-cols-3 gap-3">
                    {expenseCategoryOptions.map(option => (
                      <label key={option} className="flex items-center gap-2 cursor-pointer hover:bg-white p-2 rounded transition-colors">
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

          {/* 审核状态配置 */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">审核状态</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                当前审核状态 <span className="text-red-500">*</span>
              </label>
              
              {isEditMode ? (
                // 编辑模式：只显示当前状态，不可修改
                <div className="p-4 rounded-lg border-2 bg-gray-50 border-gray-300">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Badge className={`
                        text-sm font-medium
                        ${formData.auditStatus === '待初审' 
                          ? 'bg-blue-100 text-blue-700 border-blue-300'
                          : formData.auditStatus === '待复审'
                          ? 'bg-orange-100 text-orange-700 border-orange-300'
                          : 'bg-green-100 text-green-700 border-green-300'
                        }
                      `}>
                        {formData.auditStatus}
                      </Badge>
                      <span className="text-sm text-gray-600">
                        {formData.auditStatus === '待初审' && '等待初审人员审核'}
                        {formData.auditStatus === '待复审' && '等待复审人员审核'}
                        {formData.auditStatus === '完成' && '已完成所有审核流程'}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-3">
                    💡 提示：审核状态通过审核流程自动更新，不支持手动修改。请在规则列表中进行审核操作。
                  </p>
                </div>
              ) : (
                // 新增模式：默认为待初审，不可修改
                <div className="p-4 rounded-lg border-2 bg-blue-50 border-blue-500">
                  <div className="flex items-center gap-3">
                    <Badge className="bg-blue-100 text-blue-700 border-blue-300 text-sm font-medium">
                      待初审
                    </Badge>
                    <span className="text-sm text-blue-700">
                      新建规则将自动设置为"待初审"状态
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-3">
                    💡 提示：规则创建后需要经过初审和复审流程，最终完成审核。
                  </p>
                </div>
              )}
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
