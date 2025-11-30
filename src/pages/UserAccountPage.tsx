import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { Plus, Edit, Trash2, Lock, Unlock } from 'lucide-react'

const UserAccountPage = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  
  // 模拟用户账号数据
  const [allUsers] = useState([
    { id: '1', username: 'admin', realName: '系统管理员', role: '管理员', status: 'active', email: 'admin@example.com', createdAt: '2025-01-10', lastLogin: '2025-11-30 18:30' },
    { id: '2', username: 'zhangsan', realName: '张三', role: '审核员', status: 'active', email: 'zhangsan@example.com', createdAt: '2025-01-15', lastLogin: '2025-11-30 15:20' },
    { id: '3', username: 'lisi', realName: '李四', role: '审核员', status: 'active', email: 'lisi@example.com', createdAt: '2025-01-15', lastLogin: '2025-11-30 14:10' },
    { id: '4', username: 'wangwu', realName: '王五', role: '财务主管', status: 'active', email: 'wangwu@example.com', createdAt: '2025-01-16', lastLogin: '2025-11-30 10:45' },
    { id: '5', username: 'zhaoliu', realName: '赵六', role: '基础财务', status: 'active', email: 'zhaoliu@example.com', createdAt: '2025-01-17', lastLogin: '2025-11-29 16:30' },
    { id: '6', username: 'qianqi', realName: '钱七', role: '基础财务', status: 'inactive', email: 'qianqi@example.com', createdAt: '2025-01-18', lastLogin: '2025-11-25 09:15' },
  ])

  // 分页数据
  const totalCount = allUsers.length;
  const users = allUsers.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const getRoleBadgeColor = (role: string) => {
    const colors: Record<string, 'default' | 'success' | 'warning' | 'outline'> = {
      '管理员': 'default',
      '审核员': 'success',
      '财务主管': 'warning',
      '基础财务': 'outline',
    }
    return colors[role] || 'outline'
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">用户账号管理</h1>
          <p className="text-gray-600 mt-1">管理系统用户账号和权限</p>
        </div>
        <Button onClick={() => navigate('/users/accounts/new')}>
          <Plus size={18} className="mr-2" />
          新增用户
        </Button>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border">
          <div className="text-sm text-gray-600">总用户数</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{users.length}</div>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <div className="text-sm text-gray-600">活跃用户</div>
          <div className="text-2xl font-bold text-green-600 mt-1">
            {users.filter(u => u.status === 'active').length}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <div className="text-sm text-gray-600">禁用用户</div>
          <div className="text-2xl font-bold text-red-600 mt-1">
            {users.filter(u => u.status === 'inactive').length}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <div className="text-sm text-gray-600">管理员</div>
          <div className="text-2xl font-bold text-blue-600 mt-1">
            {users.filter(u => u.role === '管理员').length}
          </div>
        </div>
      </div>

      {/* 用户列表 */}
      <div className="bg-white rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>用户名</TableHead>
              <TableHead>真实姓名</TableHead>
              <TableHead>角色</TableHead>
              <TableHead>邮箱</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>创建时间</TableHead>
              <TableHead>最后登录</TableHead>
              <TableHead className="w-40">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <div className="font-medium text-gray-900">{user.username}</div>
                </TableCell>
                <TableCell>
                  <span className="text-gray-700">{user.realName}</span>
                </TableCell>
                <TableCell>
                  <Badge variant={getRoleBadgeColor(user.role)}>
                    {user.role}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-gray-600">{user.email}</span>
                </TableCell>
                <TableCell>
                  <Badge variant={user.status === 'active' ? 'success' : 'secondary'}>
                    {user.status === 'active' ? '正常' : '禁用'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-gray-600">{user.createdAt}</span>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-gray-600">{user.lastLogin}</span>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => navigate(`/users/accounts/edit/${user.id}`)}
                      title="编辑"
                    >
                      <Edit size={16} />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      title={user.status === 'active' ? '禁用' : '启用'}
                    >
                      {user.status === 'active' ? <Lock size={16} /> : <Unlock size={16} />}
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      title="删除"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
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

export default UserAccountPage
