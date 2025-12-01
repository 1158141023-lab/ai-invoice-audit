import { useState } from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, Upload, FileText, AlertCircle, Settings, Users, 
  History, BarChart3, Menu, X, Search, Bell, User, LogOut,
  Folder, Shield, UserCog, UserCheck, Tag, FileSpreadsheet, BookOpen
} from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { cn } from '@/lib/utils'

const DashboardLayout = () => {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()
  const { user, logout } = useAuthStore()

  const menuItems = [
    { path: '/', icon: LayoutDashboard, label: '首页', exact: true },
    {
      label: '发票管理',
      icon: Folder,
      children: [
        { path: '/upload', icon: Upload, label: '发票上传' },
        { path: '/invoices', icon: FileText, label: '发票列表' },
        { path: '/exceptions', icon: AlertCircle, label: '异常处理' },
      ],
    },
    {
      label: '系统设置',
      icon: Settings,
      children: [
        { path: '/rules', icon: Settings, label: '审核规则配置' },
        { path: '/rule-categories', icon: Folder, label: '规则分类配置' },
        { path: '/risk-enterprises', icon: Shield, label: '风险企业管理' },
        { path: '/expense-categories', icon: Tag, label: '费用分类' },
        { path: '/expense-mapping', icon: FileSpreadsheet, label: '费用归类明细' },
        { path: '/tax-regulations', icon: BookOpen, label: '财税法律法规库' },
      ],
    },
    {
      label: '数据统计分析',
      icon: BarChart3,
      children: [
        { path: '/statistics', icon: BarChart3, label: '统计分析' },
        { path: '/records', icon: History, label: '审核记录查询' },
      ],
    },
    {
      label: '用户权限管理',
      icon: Users,
      children: [
        { path: '/users/accounts', icon: UserCog, label: '用户账号管理' },
        { path: '/users/roles', icon: UserCheck, label: '用户角色管理' },
      ],
    },
  ]

  const isActive = (path: string, exact?: boolean) => {
    if (exact) {
      return location.pathname === path
    }
    return location.pathname.startsWith(path)
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* 顶部导航栏 */}
      <header className="h-[60px] bg-white border-b border-gray-200 flex items-center justify-between px-4 fixed top-0 left-0 right-0 z-50">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-2 hover:bg-gray-100 rounded-md"
          >
            {collapsed ? <Menu size={20} /> : <X size={20} />}
          </button>
          <h1 className="text-xl font-bold text-primary">自动化审核</h1>
        </div>

        <div className="flex-1 max-w-md mx-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="搜索发票代码、号码..."
              className="w-full h-9 pl-10 pr-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <div className="flex items-center gap-4 ml-auto">
          <button className="relative p-2 hover:bg-gray-100 rounded-md">
            <Bell size={20} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
          <div className="flex items-center gap-2 border-l pl-4">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white">
              <User size={18} />
            </div>
            <div className="text-sm">
              <div className="font-medium">{user?.username}</div>
              <div className="text-gray-500 text-xs">{user?.role}</div>
            </div>
            <button onClick={logout} className="p-2 hover:bg-gray-100 rounded-md" title="退出登录">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      <div className="flex pt-[60px] h-full">
        {/* 左侧菜单 */}
        <aside
          className={cn(
            "bg-white border-r border-gray-200 transition-all duration-300 overflow-y-auto",
            collapsed ? "w-[56px]" : "w-[240px]"
          )}
        >
          <nav className="p-2">
            {menuItems.map((item, idx) => {
              if ('children' in item) {
                return (
                  <div key={idx} className="mb-1">
                    <div className={cn(
                      "flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-600",
                      collapsed && "justify-center"
                    )}>
                      <item.icon size={20} />
                      {!collapsed && <span>{item.label}</span>}
                    </div>
                    {!collapsed && item.children?.map((child) => (
                      <Link
                        key={child.path}
                        to={child.path}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ml-4",
                          isActive(child.path)
                            ? "bg-primary text-white"
                            : "text-gray-700 hover:bg-gray-100"
                        )}
                      >
                        <child.icon size={18} />
                        <span>{child.label}</span>
                      </Link>
                    ))}
                  </div>
                )
              }

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors mb-1",
                    collapsed && "justify-center",
                    isActive(item.path, item.exact)
                      ? "bg-primary text-white"
                      : "text-gray-700 hover:bg-gray-100"
                  )}
                >
                  <item.icon size={20} />
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              )
            })}
          </nav>
        </aside>

        {/* 主内容区 */}
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout
