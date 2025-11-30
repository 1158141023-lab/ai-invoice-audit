import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { Plus, Edit, Trash2, Shield } from 'lucide-react'

const UserRolePage = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  
  // 模拟角色数据
  const [allRoles] = useState([
    { 
      id: '1', 
      name: '管理员', 
      code: 'admin', 
      userCount: 1, 
      description: '系统最高权限，可以管理所有功能',
      permissions: ['所有权限'],
      createdAt: '2025-01-10',
      isSystem: true,
    },
    { 
      id: '2', 
      name: '审核员', 
      code: 'auditor', 
      userCount: 2, 
      description: '负责发票审核和规则配置',
      permissions: ['发票审核', '规则配置', '统计查看'],
      createdAt: '2025-01-10',
      isSystem: true,
    },
    { 
      id: '3', 
      name: '财务主管', 
      code: 'finance_manager', 
      userCount: 1, 
      description: '财务主管，可以查看和审批发票',
      permissions: ['发票查看', '发票审批', '统计查看'],
      createdAt: '2025-01-10',
      isSystem: true,
    },
    { 
      id: '4', 
      name: '基础财务', 
      code: 'finance_basic', 
      userCount: 2, 
      description: '基础财务人员，只能上传和查看发票',
      permissions: ['发票上传', '发票查看'],
      createdAt: '2025-01-10',
      isSystem: true,
    },
    { 
      id: '5', 
      name: '访客', 
      code: 'guest', 
      userCount: 0, 
      description: '临时访客角色，只读权限',
      permissions: ['发票查看'],
      createdAt: '2025-01-20',
      isSystem: false,
    },
  ])

  // 分页数据
  const totalCount = allRoles.length;
  const roles = allRoles.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">用户角色管理</h1>
          <p className="text-gray-600 mt-1">管理用户角色和权限配置</p>
        </div>
        <Button onClick={() => navigate('/users/roles/new')}>
          <Plus size={18} className="mr-2" />
          新增角色
        </Button>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border">
          <div className="text-sm text-gray-600">总角色数</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{roles.length}</div>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <div className="text-sm text-gray-600">系统角色</div>
          <div className="text-2xl font-bold text-blue-600 mt-1">
            {roles.filter(r => r.isSystem).length}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <div className="text-sm text-gray-600">自定义角色</div>
          <div className="text-2xl font-bold text-green-600 mt-1">
            {roles.filter(r => !r.isSystem).length}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <div className="text-sm text-gray-600">已分配用户</div>
          <div className="text-2xl font-bold text-purple-600 mt-1">
            {roles.reduce((sum, r) => sum + r.userCount, 0)}
          </div>
        </div>
      </div>

      {/* 角色列表 */}
      <div className="bg-white rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>角色名称</TableHead>
              <TableHead>角色编码</TableHead>
              <TableHead>描述</TableHead>
              <TableHead>权限</TableHead>
              <TableHead className="w-24">用户数量</TableHead>
              <TableHead className="w-24">类型</TableHead>
              <TableHead className="w-32">创建时间</TableHead>
              <TableHead className="w-32">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {roles.map((role) => (
              <TableRow key={role.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Shield size={16} className="text-blue-600" />
                    <span className="font-medium text-gray-900">{role.name}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <code className="text-sm bg-gray-100 px-2 py-1 rounded">{role.code}</code>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-gray-600">{role.description}</span>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {role.permissions.slice(0, 2).map((perm, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">
                        {perm}
                      </Badge>
                    ))}
                    {role.permissions.length > 2 && (
                      <Badge variant="outline" className="text-xs">
                        +{role.permissions.length - 2}
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-center">
                    <Badge variant="outline" className="font-medium">
                      {role.userCount}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={role.isSystem ? 'default' : 'success'}>
                    {role.isSystem ? '系统' : '自定义'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-gray-600">{role.createdAt}</span>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => navigate(`/users/roles/edit/${role.id}`)}
                      title="编辑"
                    >
                      <Edit size={16} />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      title="删除"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      disabled={role.isSystem}
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* 提示信息 */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-2 text-blue-800">
          <Shield className="h-5 w-5 flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium mb-1">权限说明：</p>
            <ul className="list-disc list-inside space-y-1">
              <li>系统角色不可删除，但可以修改权限</li>
              <li>删除角色前需确保没有用户关联该角色</li>
              <li>自定义角色可以根据业务需求灵活配置权限</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 分页 */}
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-600">
          共 {totalCount} 条记录，每页 {pageSize} 条，当前第 {currentPage}/{Math.ceil(totalCount / pageSize) || 1} 页
        </p>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            上一页
          </Button>
          {Array.from({ length: Math.ceil(totalCount / pageSize) || 1 }, (_, i) => i + 1).map(page => (
            <Button
              key={page}
              variant={currentPage === page ? 'default' : 'outline'}
              size="sm"
              onClick={() => setCurrentPage(page)}
            >
              {page}
            </Button>
          ))}
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setCurrentPage(p => Math.min(Math.ceil(totalCount / pageSize), p + 1))}
            disabled={currentPage >= Math.ceil(totalCount / pageSize)}
          >
            下一页
          </Button>
        </div>
      </div>
    </div>
  )
}

export default UserRolePage
