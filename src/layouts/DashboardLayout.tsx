import { useState, useEffect } from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, Upload, FileText, AlertCircle, Settings, Users, 
  History, BarChart3, Menu, ChevronLeft, Search, Bell, User, LogOut,
  Folder, Shield, UserCog, UserCheck, Tag, FileSpreadsheet, BookOpen, Database,
  ExternalLink, CheckCircle, XCircle, AlertOctagon, AlertTriangle, ListChecks, FolderOpen, Layers, Bot
} from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useETaxStore } from '@/store/etaxStore'
import { cn } from '@/lib/utils'
import ETaxLoginDialog from '@/components/ETaxLoginDialog'

const DashboardLayout = () => {
  const [collapsed, setCollapsed] = useState(false)
  const [showETaxLogin, setShowETaxLogin] = useState(false)
  const [checkingStatus, setCheckingStatus] = useState(false)
  const location = useLocation()
  const { user, logout } = useAuthStore()
  const { isLoggedIn, loginInfo, logout: etaxLogout, checkLoginStatus } = useETaxStore()

  const menuItems = [
    { path: '/', icon: LayoutDashboard, label: '首页', exact: true },
    {
      label: '风险管理',
      icon: Folder,
      children: [
        { path: '/invoice-collection', label: '发票归集' },
        { path: '/upload', label: '发票上传' },
        { path: '/invoices', label: '发票列表' },
        { path: '/exceptions', label: '异常处理' },
      ],
    },
    {
      label: '审核配置',
      icon: Settings,
      children: [
        { path: '/rules', label: '审核规则配置' },
        { path: '/rule-categories', label: '规则分类配置' },
      ],
    },
    {
      label: '成本分类配置',
      icon: Layers,
      children: [
        { path: '/expense-categories', label: '费用分类' },
        { path: '/expense-mapping', label: '费用归类明细' },
      ],
    },
    {
      label: '风险维度管理',
      icon: AlertTriangle,
      children: [
        { path: '/risk-enterprises', label: '风险企业管理' },
        { path: '/invoice-content-risk', label: '开票内容风险管理' },
        { path: '/whitelist-management', label: '白名单管理' },
      ],
    },
    {
      label: '材料归档库',
      icon: FolderOpen,
      path: '/materials',
      exact: true
    },
    {
      label: '工作室财务概览',
      icon: FileSpreadsheet,
      path: '/studio-tax-deductions',
      exact: true
    },
    {
      label: 'RPA 任务管理',
      icon: Bot,
      children: [
        { path: '/rpa/accounts', label: '账号情况管理' },
        { path: '/rpa/tasks', label: 'RPA 任务管理' },
      ],
    },
    {
      label: '财税法律法规库',
      icon: BookOpen,
      path: '/tax-regulations',
      exact: true
    },
    {
      label: '数据统计分析',
      icon: BarChart3,
      children: [
        { path: '/statistics', label: '统计分析' },
        { path: '/records', label: '审核记录查询' },
      ],
    },
    {
      label: '用户权限管理',
      icon: Users,
      children: [
        { path: '/users/accounts', label: '用户账号管理' },
        { path: '/users/roles', label: '用户角色管理' },
      ],
    },
  ]

  const isActive = (path: string, exact?: boolean) => {
    if (exact) {
      return location.pathname === path
    }
    return location.pathname.startsWith(path)
  }

  // 检查电子税务局登录状态
  const handleCheckETaxStatus = async () => {
    setCheckingStatus(true)
    try {
      await checkLoginStatus()
    } finally {
      setCheckingStatus(false)
    }
  }

  // 组件挂载时检查登录状态
  useEffect(() => {
    handleCheckETaxStatus()
    
    // 每5分钟自动检查一次
    const interval = setInterval(() => {
      handleCheckETaxStatus()
    }, 5 * 60 * 1000)
    
    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* 顶部导航栏 */}
      <header className="h-[60px] bg-white border-b border-gray-200 flex items-center justify-between px-4 fixed top-0 left-0 right-0 z-50">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-2 hover:bg-gray-100 rounded-md"
          >
            {collapsed ? <Menu size={20} /> : <ChevronLeft size={20} />}
          </button>
          <h1 className="text-xl font-bold text-primary">云票</h1>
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
          
          {/* 电子税务局登录入口 */}
          <div className="relative group">
            <button
              onClick={() => !isLoggedIn && setShowETaxLogin(true)}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md transition-colors",
                isLoggedIn 
                  ? "text-white bg-green-600 hover:bg-green-700"
                  : "text-white bg-blue-600 hover:bg-blue-700"
              )}
              title={isLoggedIn ? `已登录: ${loginInfo?.province} - ${loginInfo?.taxId}` : "点击登录电子税务局"}
            >
              {checkingStatus ? (
                <span className="inline-block animate-spin">⏳</span>
              ) : isLoggedIn ? (
                <CheckCircle size={16} />
              ) : (
                <ExternalLink size={16} />
              )}
              <span>{isLoggedIn ? '已登录' : '电子税务局登录'}</span>
            </button>
            
            {/* 登录状态下拉菜单 */}
            {isLoggedIn && (
              <div className="absolute right-0 top-full mt-1 w-64 bg-white rounded-md shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                <div className="p-3 border-b border-gray-200">
                  <div className="text-xs text-gray-500 mb-1">登录信息</div>
                  <div className="text-sm font-medium text-gray-900">{loginInfo?.province}</div>
                  <div className="text-xs text-gray-600 font-mono mt-1">{loginInfo?.taxId}</div>
                  <div className="text-xs text-gray-500 mt-1">
                    {loginInfo?.loginMode === 'enterprise' ? '企业业务' : '代理业务'}
                  </div>
                  {loginInfo?.loginTime && (
                    <div className="text-xs text-gray-400 mt-1">
                      登录时间: {new Date(loginInfo.loginTime).toLocaleString('zh-CN')}
                    </div>
                  )}
                </div>
                <div className="p-2">
                  <button
                    onClick={handleCheckETaxStatus}
                    disabled={checkingStatus}
                    className="w-full px-3 py-2 text-sm text-left text-gray-700 hover:bg-gray-100 rounded flex items-center gap-2"
                  >
                    <ExternalLink size={14} />
                    刷新状态
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('确定要退出电子税务局登录吗？')) {
                        etaxLogout()
                      }
                    }}
                    className="w-full px-3 py-2 text-sm text-left text-red-600 hover:bg-red-50 rounded flex items-center gap-2"
                  >
                    <LogOut size={14} />
                    退出登录
                  </button>
                </div>
              </div>
            )}
          </div>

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
                          "flex items-center px-3 py-2 rounded-md text-sm transition-colors ml-8",
                          isActive(child.path)
                            ? "bg-primary text-white"
                            : "text-gray-700 hover:bg-gray-100"
                        )}
                      >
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

      {/* 电子税务局登录弹窗 */}
      <ETaxLoginDialog
        open={showETaxLogin}
        onOpenChange={setShowETaxLogin}
        onSuccess={() => {
          console.log('电子税务局登录成功')
          handleCheckETaxStatus()
        }}
      />
    </div>
  )
}

export default DashboardLayout
