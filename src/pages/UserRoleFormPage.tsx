import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, AlertCircle, Info, Shield, Check } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

const UserRoleFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  // 表单数据
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    permissions: [] as string[],
    isActive: true,
    isSystem: false,
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // 权限分类和列表
  const permissionCategories = [
    {
      name: '发票管理',
      permissions: [
        { id: 'invoice:upload', name: '发票上传', description: '允许上传新发票' },
        { id: 'invoice:view', name: '发票查看', description: '查看发票列表和详情' },
        { id: 'invoice:edit', name: '发票编辑', description: '修改发票信息' },
        { id: 'invoice:delete', name: '发票删除', description: '删除发票记录' },
        { id: 'invoice:audit', name: '发票审核', description: '审核发票，修改审核状态' },
        { id: 'invoice:approve', name: '发票审批', description: '最终审批通过或拒绝' },
      ],
    },
    {
      name: '异常处理',
      permissions: [
        { id: 'exception:view', name: '异常查看', description: '查看异常发票列表' },
        { id: 'exception:handle', name: '异常处理', description: '处理异常发票' },
        { id: 'exception:resolve', name: '异常解决', description: '标记异常已解决' },
      ],
    },
    {
      name: '规则配置',
      permissions: [
        { id: 'rule:view', name: '规则查看', description: '查看审核规则' },
        { id: 'rule:create', name: '规则创建', description: '创建新的审核规则' },
        { id: 'rule:edit', name: '规则编辑', description: '修改现有规则' },
        { id: 'rule:delete', name: '规则删除', description: '删除审核规则' },
        { id: 'rule:toggle', name: '规则启用/禁用', description: '启用或禁用规则' },
      ],
    },
    {
      name: '分类管理',
      permissions: [
        { id: 'category:view', name: '分类查看', description: '查看规则分类' },
        { id: 'category:create', name: '分类创建', description: '创建新分类' },
        { id: 'category:edit', name: '分类编辑', description: '修改分类信息' },
        { id: 'category:delete', name: '分类删除', description: '删除分类' },
      ],
    },
    {
      name: '风险企业',
      permissions: [
        { id: 'risk:view', name: '风险企业查看', description: '查看风险企业名单' },
        { id: 'risk:create', name: '风险企业添加', description: '添加风险企业' },
        { id: 'risk:edit', name: '风险企业编辑', description: '修改风险企业信息' },
        { id: 'risk:delete', name: '风险企业删除', description: '删除风险企业' },
      ],
    },
    {
      name: '用户管理',
      permissions: [
        { id: 'user:view', name: '用户查看', description: '查看用户列表' },
        { id: 'user:create', name: '用户创建', description: '创建新用户' },
        { id: 'user:edit', name: '用户编辑', description: '修改用户信息' },
        { id: 'user:delete', name: '用户删除', description: '删除用户' },
        { id: 'user:toggle', name: '用户启用/禁用', description: '启用或禁用用户' },
      ],
    },
    {
      name: '角色管理',
      permissions: [
        { id: 'role:view', name: '角色查看', description: '查看角色列表' },
        { id: 'role:create', name: '角色创建', description: '创建新角色' },
        { id: 'role:edit', name: '角色编辑', description: '修改角色信息' },
        { id: 'role:delete', name: '角色删除', description: '删除角色' },
      ],
    },
    {
      name: '统计分析',
      permissions: [
        { id: 'stats:view', name: '统计查看', description: '查看统计报表' },
        { id: 'stats:export', name: '数据导出', description: '导出统计数据' },
      ],
    },
    {
      name: '审核记录',
      permissions: [
        { id: 'record:view', name: '记录查看', description: '查看审核记录' },
        { id: 'record:export', name: '记录导出', description: '导出审核记录' },
      ],
    },
  ];

  // 获取所有权限
  const allPermissions = permissionCategories.flatMap(cat => cat.permissions);

  // 加载角色数据（编辑模式）
  useEffect(() => {
    if (isEditMode && id) {
      loadRoleData();
    }
  }, [id]);

  const loadRoleData = async () => {
    try {
      setLoading(true);
      // TODO: 从API加载角色数据
      // const data = await api.roles.getById(id);
      
      // 模拟数据
      setTimeout(() => {
        setFormData({
          name: '审核员',
          code: 'auditor',
          description: '负责发票审核和规则配置',
          permissions: [
            'invoice:view',
            'invoice:audit',
            'invoice:approve',
            'exception:view',
            'exception:handle',
            'rule:view',
            'rule:create',
            'rule:edit',
            'stats:view',
          ],
          isActive: true,
          isSystem: true,
        });
        setLoading(false);
      }, 500);
    } catch (error) {
      console.error('加载角色数据失败:', error);
      setError('加载角色数据失败');
      setLoading(false);
    }
  };

  // 表单验证
  const validateForm = () => {
    // 角色名称验证
    if (!formData.name.trim()) {
      setError('请输入角色名称');
      return false;
    }
    if (formData.name.length < 2) {
      setError('角色名称至少2个字符');
      return false;
    }
    if (formData.name.length > 20) {
      setError('角色名称不能超过20个字符');
      return false;
    }

    // 角色编码验证
    if (!formData.code.trim()) {
      setError('请输入角色编码');
      return false;
    }
    if (!/^[a-z][a-z0-9_]*$/.test(formData.code)) {
      setError('角色编码只能包含小写字母、数字和下划线，且必须以字母开头');
      return false;
    }

    // 角色描述验证
    if (!formData.description.trim()) {
      setError('请输入角色描述');
      return false;
    }

    // 权限验证
    if (formData.permissions.length === 0) {
      setError('请至少选择一个权限');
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
        code: formData.code.trim(),
        description: formData.description.trim(),
        permissions: formData.permissions,
        is_active: formData.isActive,
      };

      if (isEditMode && id) {
        // TODO: 更新角色 API
        console.log('更新角色:', submitData);
      } else {
        // TODO: 创建角色 API
        console.log('创建角色:', submitData);
      }

      // 模拟API调用
      setTimeout(() => {
        navigate('/users/roles');
      }, 500);
    } catch (error: any) {
      console.error('保存失败:', error);
      setError(error.message || '保存失败，请重试');
      setLoading(false);
    }
  };

  // 切换权限选择
  const togglePermission = (permissionId: string) => {
    setFormData(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permissionId)
        ? prev.permissions.filter(p => p !== permissionId)
        : [...prev.permissions, permissionId]
    }));
  };

  // 全选/取消全选分类
  const toggleCategory = (category: typeof permissionCategories[0]) => {
    const categoryPermissionIds = category.permissions.map(p => p.id);
    const allSelected = categoryPermissionIds.every(id => formData.permissions.includes(id));
    
    if (allSelected) {
      // 取消全选
      setFormData(prev => ({
        ...prev,
        permissions: prev.permissions.filter(p => !categoryPermissionIds.includes(p))
      }));
    } else {
      // 全选
      setFormData(prev => ({
        ...prev,
        permissions: [...new Set([...prev.permissions, ...categoryPermissionIds])]
      }));
    }
  };

  // 判断分类是否全选
  const isCategorySelected = (category: typeof permissionCategories[0]) => {
    return category.permissions.every(p => formData.permissions.includes(p.id));
  };

  // 判断分类是否部分选中
  const isCategoryPartiallySelected = (category: typeof permissionCategories[0]) => {
    const selected = category.permissions.filter(p => formData.permissions.includes(p.id));
    return selected.length > 0 && selected.length < category.permissions.length;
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
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate('/users/roles')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回列表
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEditMode ? '编辑用户角色' : '新增用户角色'}
          </h1>
          <p className="text-gray-500 mt-1">
            {isEditMode ? '修改角色信息和权限配置' : '创建新的用户角色并配置权限'}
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

        {/* 系统角色提示 */}
        {isEditMode && formData.isSystem && (
          <Card className="mb-6 p-4 bg-yellow-50 border-yellow-200">
            <div className="flex items-start gap-2 text-yellow-800">
              <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium mb-1">系统角色提示：</p>
                <p>这是系统内置角色，可以修改权限配置，但不建议修改角色名称和编码。</p>
              </div>
            </div>
          </Card>
        )}

        {/* 提示信息 */}
        <Card className="mb-6 p-4 bg-blue-50 border-blue-200">
          <div className="flex items-start gap-2 text-blue-800">
            <Info className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium mb-1">角色配置建议：</p>
              <ul className="list-disc list-inside space-y-1">
                <li>角色名称应简洁明确，如"财务专员"、"审核主管"</li>
                <li>角色编码使用小写字母和下划线，如"finance_staff"</li>
                <li>按最小权限原则分配权限，避免权限过大</li>
                <li>定期检查和更新角色权限配置</li>
              </ul>
            </div>
          </div>
        </Card>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 基本信息 */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Shield className="h-5 w-5 text-blue-600" />
              基本信息
            </h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    角色名称 <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="请输入角色名称，如：财务专员"
                    maxLength={20}
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {formData.name.length}/20 字符
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    角色编码 <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    placeholder="请输入角色编码，如：finance_staff"
                    disabled={isEditMode && formData.isSystem}
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {isEditMode && formData.isSystem ? '系统角色编码不可修改' : '小写字母、数字、下划线'}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  角色描述 <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="请详细描述该角色的职责和权限范围..."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  角色状态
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
                      <span className="text-sm text-gray-600">角色可用，可分配给用户</span>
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
                      <span className="text-sm text-gray-600">角色不可用，隐藏此角色</span>
                    </div>
                  </label>
                </div>
              </div>
            </div>
          </Card>

          {/* 权限配置 */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Check className="h-5 w-5 text-green-600" />
                权限配置
              </h2>
              <div className="text-sm text-gray-600">
                已选择 <span className="font-medium text-blue-600">{formData.permissions.length}</span> / {allPermissions.length} 项权限
              </div>
            </div>

            <div className="space-y-6">
              {permissionCategories.map((category) => {
                const isAllSelected = isCategorySelected(category);
                const isPartiallySelected = isCategoryPartiallySelected(category);

                return (
                  <div key={category.name} className="border border-gray-200 rounded-lg p-4">
                    {/* 分类标题 */}
                    <div className="flex items-center justify-between mb-3">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <div className="relative">
                          <input
                            type="checkbox"
                            checked={isAllSelected}
                            onChange={() => toggleCategory(category)}
                            className="w-5 h-5"
                          />
                          {isPartiallySelected && !isAllSelected && (
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                              <div className="w-2 h-2 bg-blue-600 rounded-sm"></div>
                            </div>
                          )}
                        </div>
                        <span className="font-medium text-gray-900">{category.name}</span>
                        <Badge variant="outline" className="text-xs">
                          {category.permissions.filter(p => formData.permissions.includes(p.id)).length} / {category.permissions.length}
                        </Badge>
                      </label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleCategory(category)}
                      >
                        {isAllSelected ? '取消全选' : '全选'}
                      </Button>
                    </div>

                    {/* 权限列表 */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 ml-8">
                      {category.permissions.map((permission) => (
                        <label
                          key={permission.id}
                          className={`
                            flex items-start gap-3 p-3 border rounded-lg cursor-pointer transition-all
                            ${formData.permissions.includes(permission.id)
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                            }
                          `}
                        >
                          <input
                            type="checkbox"
                            checked={formData.permissions.includes(permission.id)}
                            onChange={() => togglePermission(permission.id)}
                            className="mt-1 w-4 h-4"
                          />
                          <div className="flex-1">
                            <div className="font-medium text-sm text-gray-900">
                              {permission.name}
                            </div>
                            <div className="text-xs text-gray-600 mt-0.5">
                              {permission.description}
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* 权限说明 */}
          <Card className="p-6 bg-gray-50">
            <h2 className="text-lg font-semibold mb-3">权限说明</h2>
            <div className="space-y-3 text-sm text-gray-700">
              <div className="flex items-start gap-2">
                <span className="font-medium text-blue-600 flex-shrink-0">💡</span>
                <p>
                  <span className="font-medium">最小权限原则：</span>
                  只分配角色执行工作所需的最小权限集，避免权限滥用
                </p>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-medium text-blue-600 flex-shrink-0">🔒</span>
                <p>
                  <span className="font-medium">权限分层：</span>
                  查看 &lt; 编辑 &lt; 删除，审核 &lt; 审批，合理配置权限层级
                </p>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-medium text-blue-600 flex-shrink-0">⚠️</span>
                <p>
                  <span className="font-medium">敏感权限：</span>
                  用户删除、角色删除等敏感操作应谨慎分配，建议仅管理员拥有
                </p>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-medium text-blue-600 flex-shrink-0">🔄</span>
                <p>
                  <span className="font-medium">定期审查：</span>
                  建议定期审查角色权限配置，及时调整不合理的权限分配
                </p>
              </div>
            </div>
          </Card>

          {/* 提交按钮 */}
          <div className="flex justify-end gap-3 pb-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/users/roles')}
              disabled={loading}
            >
              取消
            </Button>
            <Button type="submit" disabled={loading}>
              <Save className="h-4 w-4 mr-2" />
              {loading ? '保存中...' : (isEditMode ? '保存修改' : '创建角色')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserRoleFormPage;
