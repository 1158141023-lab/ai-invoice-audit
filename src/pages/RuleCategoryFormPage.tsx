import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, AlertCircle, Info } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

const RuleCategoryFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  // 表单数据
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    sortOrder: 0,
    isActive: true,
    createdBy: '',
    createdAt: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // 加载分类数据（编辑模式）
  useEffect(() => {
    if (isEditMode && id) {
      loadCategoryData();
    }
  }, [id]);

  const loadCategoryData = async () => {
    try {
      setLoading(true);
      // TODO: 从API加载分类数据
      // const data = await api.ruleCategories.getById(id);
      // setFormData({
      //   name: data.name,
      //   description: data.description,
      //   sortOrder: data.sort_order,
      //   isActive: data.is_active,
      // });
      
      // 模拟数据
      setTimeout(() => {
        setFormData({
          name: '金额验证类',
          description: '用于验证发票金额相关的规则分类',
          sortOrder: 10,
          isActive: true,
          createdBy: '张三',
          createdAt: '2025-01-15 10:30:00',
        });
        setLoading(false);
      }, 500);
    } catch (error) {
      console.error('加载分类数据失败:', error);
      setError('加载分类数据失败');
      setLoading(false);
    }
  };

  // 表单验证
  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('请输入分类名称');
      return false;
    }
    if (formData.name.trim().length < 2) {
      setError('分类名称至少2个字符');
      return false;
    }
    if (formData.name.trim().length > 50) {
      setError('分类名称不能超过50个字符');
      return false;
    }
    if (!formData.description.trim()) {
      setError('请输入分类描述');
      return false;
    }
    if (formData.sortOrder < 0) {
      setError('排序值不能为负数');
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

      const submitData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        sort_order: formData.sortOrder,
        is_active: formData.isActive,
      };

      if (isEditMode && id) {
        // TODO: 更新分类 API
        // await api.ruleCategories.update(id, submitData);
        console.log('更新分类:', submitData);
      } else {
        // TODO: 创建分类 API
        // await api.ruleCategories.create(submitData);
        console.log('创建分类:', submitData);
      }

      // 模拟API调用
      setTimeout(() => {
        navigate('/rule-categories');
      }, 500);
    } catch (error: any) {
      console.error('保存失败:', error);
      setError(error.message || '保存失败，请重试');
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
      <div className="max-w-4xl mx-auto px-6">
        {/* 页面头部 */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate('/rule-categories')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回列表
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEditMode ? '编辑规则分类' : '新增规则分类'}
          </h1>
          <p className="text-gray-500 mt-1">
            {isEditMode ? '修改规则分类信息' : '创建新的规则分类'}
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

        {/* 提示信息 */}
        <Card className="mb-6 p-4 bg-blue-50 border-blue-200">
          <div className="flex items-start gap-2 text-blue-800">
            <Info className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium mb-1">分类命名建议：</p>
              <ul className="list-disc list-inside space-y-1">
                <li>使用简洁明确的名称，如"金额验证类"、"信息完整性类"</li>
                <li>避免使用过长或模糊的名称</li>
                <li>分类名称在系统中必须唯一</li>
                <li>建议使用"XX类"或"XX规则"的命名格式</li>
              </ul>
            </div>
          </div>
        </Card>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 基本信息 */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">基本信息</h2>
            <div className="space-y-4">
              {/* 创建人信息（仅编辑模式） */}
              {isEditMode && formData.createdBy && (
                <div className="bg-gray-50 px-4 py-3 rounded-lg border border-gray-200">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-4">
                      <div>
                        <span className="text-gray-500">创建人：</span>
                        <span className="font-medium text-gray-900">{formData.createdBy}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">创建时间：</span>
                        <span className="text-gray-700">{formData.createdAt}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  分类名称 <span className="text-red-500">*</span>
                </label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="请输入分类名称，如：金额验证类"
                  maxLength={50}
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  {formData.name.length}/50 字符
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  分类描述 <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="请详细描述该分类的用途和包含的规则类型..."
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  详细说明该分类的作用范围和适用场景
                </p>
              </div>
            </div>
          </Card>

          {/* 显示设置 */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">显示设置</h2>
            <div className="space-y-6">
              {/* 排序 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  排序值
                  <span className="text-gray-500 text-xs ml-2">（数值越小越靠前）</span>
                </label>
                <Input
                  type="number"
                  min="0"
                  max="999"
                  value={formData.sortOrder}
                  onChange={(e) => setFormData({ ...formData, sortOrder: parseInt(e.target.value) || 0 })}
                />
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1">
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                      <span>最前</span>
                      <span>居中</span>
                      <span>最后</span>
                    </div>
                    <div className="bg-gradient-to-r from-blue-500 via-purple-500 to-red-500 h-2 rounded-full relative">
                      <div
                        className="absolute w-4 h-4 bg-white border-2 border-gray-700 rounded-full -top-1 transform -translate-x-1/2"
                        style={{
                          left: `${Math.min((formData.sortOrder / 100) * 100, 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                  <span className="text-sm font-medium text-gray-700 w-12 text-right">
                    {formData.sortOrder}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  💡 建议：基础验证(0-10)、金额验证(10-20)、业务规则(20-30)等
                </p>
              </div>

              {/* 状态 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  分类状态
                </label>
                <div className="flex items-center gap-6">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      checked={formData.isActive}
                      onChange={() => setFormData({ ...formData, isActive: true })}
                      className="w-4 h-4"
                    />
                    <div className="flex items-center gap-2">
                      <Badge variant="success">启用</Badge>
                      <span className="text-sm text-gray-600">分类可用，规则可关联此分类</span>
                    </div>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      checked={!formData.isActive}
                      onChange={() => setFormData({ ...formData, isActive: false })}
                      className="w-4 h-4"
                    />
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">禁用</Badge>
                      <span className="text-sm text-gray-600">分类不可用，隐藏此分类</span>
                    </div>
                  </label>
                </div>
              </div>
            </div>
          </Card>

          {/* 使用说明 */}
          <Card className="p-6 bg-gray-50">
            <h2 className="text-lg font-semibold mb-3">使用说明</h2>
            <div className="space-y-3 text-sm text-gray-700">
              <div className="flex items-start gap-2">
                <span className="font-medium text-blue-600 flex-shrink-0">1️⃣</span>
                <p>
                  <span className="font-medium">分类名称：</span>
                  建议使用"XX类"、"XX规则"的格式命名，便于识别和管理
                </p>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-medium text-blue-600 flex-shrink-0">2️⃣</span>
                <p>
                  <span className="font-medium">排序值：</span>
                  用于控制分类在列表中的显示顺序，数值越小越靠前
                </p>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-medium text-blue-600 flex-shrink-0">3️⃣</span>
                <p>
                  <span className="font-medium">状态管理：</span>
                  禁用的分类不会在规则配置时显示，但不影响已关联的规则
                </p>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-medium text-blue-600 flex-shrink-0">4️⃣</span>
                <p>
                  <span className="font-medium">删除限制：</span>
                  如果分类下有关联规则，需要先删除或转移规则才能删除分类
                </p>
              </div>
            </div>
          </Card>

          {/* 操作按钮 */}
          <div className="flex justify-end gap-3 pb-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/rule-categories')}
              disabled={loading}
            >
              取消
            </Button>
            <Button type="submit" disabled={loading}>
              <Save className="h-4 w-4 mr-2" />
              {loading ? '保存中...' : (isEditMode ? '保存修改' : '创建分类')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RuleCategoryFormPage;
