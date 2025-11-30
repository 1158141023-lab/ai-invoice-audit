import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, AlertCircle, Info, Eye, EyeOff } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

const UserAccountFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  // 表单数据
  const [formData, setFormData] = useState({
    username: '',
    realName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: '',
    department: '',
    isActive: true,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // 角色选项
  const roles = [
    { value: 'admin', label: '管理员', description: '系统最高权限' },
    { value: 'auditor', label: '审核员', description: '负责发票审核和规则配置' },
    { value: 'finance_manager', label: '财务主管', description: '可以查看和审批发票' },
    { value: 'finance_basic', label: '基础财务', description: '只能上传和查看发票' },
  ];

  // 加载用户数据（编辑模式）
  useEffect(() => {
    if (isEditMode && id) {
      loadUserData();
    }
  }, [id]);

  const loadUserData = async () => {
    try {
      setLoading(true);
      // TODO: 从API加载用户数据
      // const data = await api.users.getById(id);
      
      // 模拟数据
      setTimeout(() => {
        setFormData({
          username: 'zhangsan',
          realName: '张三',
          email: 'zhangsan@example.com',
          phone: '13800138000',
          password: '',
          confirmPassword: '',
          role: 'auditor',
          department: '财务部',
          isActive: true,
        });
        setLoading(false);
      }, 500);
    } catch (error) {
      console.error('加载用户数据失败:', error);
      setError('加载用户数据失败');
      setLoading(false);
    }
  };

  // 表单验证
  const validateForm = () => {
    // 用户名验证
    if (!formData.username.trim()) {
      setError('请输入用户名');
      return false;
    }
    if (formData.username.length < 3) {
      setError('用户名至少3个字符');
      return false;
    }
    if (formData.username.length > 20) {
      setError('用户名不能超过20个字符');
      return false;
    }
    if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      setError('用户名只能包含字母、数字和下划线');
      return false;
    }

    // 真实姓名验证
    if (!formData.realName.trim()) {
      setError('请输入真实姓名');
      return false;
    }
    if (formData.realName.length < 2) {
      setError('真实姓名至少2个字符');
      return false;
    }

    // 邮箱验证
    if (!formData.email.trim()) {
      setError('请输入邮箱地址');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('请输入有效的邮箱地址');
      return false;
    }

    // 手机号验证（可选）
    if (formData.phone && !/^1[3-9]\d{9}$/.test(formData.phone)) {
      setError('请输入有效的手机号码');
      return false;
    }

    // 密码验证（新增时必填）
    if (!isEditMode) {
      if (!formData.password) {
        setError('请输入密码');
        return false;
      }
      if (formData.password.length < 6) {
        setError('密码至少6个字符');
        return false;
      }
      if (formData.password !== formData.confirmPassword) {
        setError('两次输入的密码不一致');
        return false;
      }
    } else {
      // 编辑模式，如果填写了密码则验证
      if (formData.password) {
        if (formData.password.length < 6) {
          setError('密码至少6个字符');
          return false;
        }
        if (formData.password !== formData.confirmPassword) {
          setError('两次输入的密码不一致');
          return false;
        }
      }
    }

    // 角色验证
    if (!formData.role) {
      setError('请选择用户角色');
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

      const submitData: any = {
        username: formData.username.trim(),
        real_name: formData.realName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        role: formData.role,
        department: formData.department.trim(),
        is_active: formData.isActive,
      };

      // 新增时或修改密码时包含密码
      if (!isEditMode || formData.password) {
        submitData.password = formData.password;
      }

      if (isEditMode && id) {
        // TODO: 更新用户 API
        console.log('更新用户:', submitData);
      } else {
        // TODO: 创建用户 API
        console.log('创建用户:', submitData);
      }

      // 模拟API调用
      setTimeout(() => {
        navigate('/users/accounts');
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
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate('/users/accounts')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回列表
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEditMode ? '编辑用户账号' : '新增用户账号'}
          </h1>
          <p className="text-gray-500 mt-1">
            {isEditMode ? '修改用户账号信息' : '创建新的用户账号'}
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
              <p className="font-medium mb-1">账号创建规范：</p>
              <ul className="list-disc list-inside space-y-1">
                <li>用户名只能包含字母、数字和下划线，3-20个字符</li>
                <li>密码至少6个字符，建议包含字母和数字</li>
                <li>邮箱用于接收系统通知和密码重置</li>
                <li>请根据实际职责分配合适的角色</li>
              </ul>
            </div>
          </div>
        </Card>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 基本信息 */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">基本信息</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    用户名 <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    placeholder="请输入用户名，如：zhangsan"
                    maxLength={20}
                    disabled={isEditMode} // 编辑模式不允许修改用户名
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {isEditMode ? '用户名不可修改' : '只能包含字母、数字和下划线'}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    真实姓名 <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={formData.realName}
                    onChange={(e) => setFormData({ ...formData, realName: e.target.value })}
                    placeholder="请输入真实姓名"
                    maxLength={20}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    邮箱地址 <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="user@example.com"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    手机号码
                  </label>
                  <Input
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="请输入手机号码（可选）"
                    maxLength={11}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  所属部门
                </label>
                <Input
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  placeholder="请输入所属部门，如：财务部"
                  maxLength={50}
                />
              </div>
            </div>
          </Card>

          {/* 密码设置 */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">
              {isEditMode ? '密码修改（留空表示不修改）' : '密码设置'}
            </h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {isEditMode ? '新密码' : '密码'} {!isEditMode && <span className="text-red-500">*</span>}
                  </label>
                  <div className="relative">
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder={isEditMode ? '留空表示不修改密码' : '请输入密码（至少6位）'}
                      required={!isEditMode}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    确认密码 {!isEditMode && <span className="text-red-500">*</span>}
                  </label>
                  <div className="relative">
                    <Input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                      placeholder="请再次输入密码"
                      required={!isEditMode}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    >
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <p className="text-sm text-yellow-800">
                  💡 密码建议：使用字母、数字组合，建议8位以上，定期更换密码
                </p>
              </div>
            </div>
          </Card>

          {/* 角色权限 */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">角色权限</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  用户角色 <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {roles.map((role) => (
                    <label
                      key={role.value}
                      className={`
                        flex items-start gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all
                        ${formData.role === role.value 
                          ? 'border-blue-500 bg-blue-50' 
                          : 'border-gray-200 hover:border-gray-300'
                        }
                      `}
                    >
                      <input
                        type="radio"
                        name="role"
                        value={role.value}
                        checked={formData.role === role.value}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                        className="mt-1"
                        required
                      />
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">{role.label}</div>
                        <div className="text-sm text-gray-600 mt-1">{role.description}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  账号状态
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
                      <span className="text-sm text-gray-600">用户可正常登录使用系统</span>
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
                      <span className="text-sm text-gray-600">用户无法登录系统</span>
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
                  <span className="font-medium">管理员：</span>
                  拥有系统最高权限，可以管理所有功能，包括用户管理、系统配置等
                </p>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-medium text-blue-600 flex-shrink-0">2️⃣</span>
                <p>
                  <span className="font-medium">审核员：</span>
                  负责发票审核、规则配置、统计查看等核心业务功能
                </p>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-medium text-blue-600 flex-shrink-0">3️⃣</span>
                <p>
                  <span className="font-medium">财务主管：</span>
                  可以查看、审批发票，查看统计报表，但不能配置规则
                </p>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-medium text-blue-600 flex-shrink-0">4️⃣</span>
                <p>
                  <span className="font-medium">基础财务：</span>
                  只能上传和查看发票，权限最低，适合普通财务人员
                </p>
              </div>
            </div>
          </Card>

          {/* 提交按钮 */}
          <div className="flex justify-end gap-3 pb-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/users/accounts')}
              disabled={loading}
            >
              取消
            </Button>
            <Button type="submit" disabled={loading}>
              <Save className="h-4 w-4 mr-2" />
              {loading ? '保存中...' : (isEditMode ? '保存修改' : '创建账号')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserAccountFormPage;
