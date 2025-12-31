import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, AlertCircle } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { api } from '@/lib/api';

const ExpenseCategoryFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  // 表单数据
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    industry: ['通用'],
    isActive: true,
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // 加载数据（编辑模式）
  useEffect(() => {
    if (isEditMode) {
      loadCategoryData();
    }
  }, [id]);

  const loadCategoryData = async () => {
    try {
      setLoading(true);
      const response = await api.expenseCategories.get(id!);
      if (response.success && response.data) {
        const category = response.data;
        setFormData({
          name: category.name,
          description: category.description,
          industry: Array.isArray(category.industry) ? category.industry : ['通用'],
          isActive: category.is_active,
        });
      } else {
        setError('未找到该费用分类');
      }
    } catch (error) {
      console.error('加载分类失败:', error);
      setError('加载分类数据失败');
    } finally {
      setLoading(false);
    }
  };

  // 表单验证
  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('请输入分类名称');
      return false;
    }
    if (!formData.description.trim()) {
      setError('请输入分类描述');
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
        name: formData.name,
        description: formData.description,
        industry: formData.industry,
        is_active: formData.isActive,
      };
      
      if (isEditMode) {
        // 更新现有分类
        await api.expenseCategories.update(id!, submitData);
        console.log('更新费用分类:', submitData);
      } else {
        // 创建新分类
        await api.expenseCategories.create(submitData);
        console.log('创建费用分类:', submitData);
      }

      navigate('/expense-categories');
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
      <div className="max-w-3xl mx-auto px-6">
        {/* 页面头部 */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate('/expense-categories')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回列表
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEditMode ? '编辑费用分类' : '新增费用分类'}
          </h1>
          <p className="text-gray-500 mt-1">
            {isEditMode ? '修改费用分类信息' : '配置新的费用分类'}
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
                  分类名称 <span className="text-red-500">*</span>
                </label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="请输入分类名称，如：办公用品"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  分类描述 <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="详细描述该分类的用途和适用范围..."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  适用行业 <span className="text-red-500">*</span>
                </label>
                <div className="space-y-2 p-3 border border-gray-300 rounded-lg">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.industry.includes('通用')}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setFormData({ ...formData, industry: [...formData.industry, '通用'] });
                        } else {
                          setFormData({ ...formData, industry: formData.industry.filter(i => i !== '通用') });
                        }
                      }}
                      className="w-4 h-4 rounded border-gray-300"
                    />
                    <span className="text-sm text-gray-700">通用</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.industry.includes('直播')}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setFormData({ ...formData, industry: [...formData.industry, '直播'] });
                        } else {
                          setFormData({ ...formData, industry: formData.industry.filter(i => i !== '直播') });
                        }
                      }}
                      className="w-4 h-4 rounded border-gray-300"
                    />
                    <span className="text-sm text-gray-700">直播</span>
                  </label>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  可选择多个适用行业类型
                </p>
              </div>
            </div>
          </Card>

          {/* 分类状态 */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">分类状态</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                设置分类是否可用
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
                  <span className="text-sm text-gray-600">分类可用</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    checked={!formData.isActive}
                    onChange={() => setFormData({ ...formData, isActive: false })}
                    className="w-4 h-4"
                  />
                  <Badge variant="secondary">禁用</Badge>
                  <span className="text-sm text-gray-600">分类不可用</span>
                </label>
              </div>
            </div>
          </Card>

          {/* 操作按钮 */}
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/expense-categories')}
              disabled={loading}
            >
              取消
            </Button>
            <Button
              type="submit"
              disabled={loading}
            >
              <Save className="h-4 w-4 mr-2" />
              {loading ? '保存中...' : '保存'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ExpenseCategoryFormPage;
