import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { Plus, Edit, Trash2, Search, FileText } from 'lucide-react'
import { useExpenseMappingStore } from '@/store/expenseMappingStore'

// 移除mock数据，改为从数据库加载
const initialMockExpenseMappings_REMOVED = [
  { 
    id: '1', 
    invoiceContent: '广告费', 
    taxCode: '304050201', 
    expenseCategory: '业务宣传费', 
    financeType: '销售费用', 
    accountSubject: '6601-销售费用-广告宣传费',
    industry: '通用',
    remark: '线上广告投放',
    isActive: true,
    createdBy: '管理员',
    createdAt: '2025-01-15'
  },
  { 
    id: '2', 
    invoiceContent: '直播设备', 
    taxCode: '109050901', 
    expenseCategory: '直播必须硬件设备', 
    financeType: '固定资产', 
    accountSubject: '1601-固定资产-电子设备',
    industry: '直播',
    remark: '摄像头、补光灯等',
    isActive: true,
    createdBy: '张三',
    createdAt: '2025-01-16'
  },
  { 
    id: '3', 
    invoiceContent: '服装费', 
    taxCode: '105010101', 
    expenseCategory: '主播所穿服饰饰品', 
    financeType: '主营业务成本', 
    accountSubject: '5101-主营业务成本-直播成本',
    industry: '直播',
    remark: '直播用服装',
    isActive: true,
    createdBy: '李四',
    createdAt: '2025-01-17'
  },
  { 
    id: '4', 
    invoiceContent: '房屋租赁', 
    taxCode: '304060100', 
    expenseCategory: '租赁费及物业管理费', 
    financeType: '管理费用', 
    accountSubject: '6602-管理费用-租赁费',
    industry: '通用',
    remark: '直播间租赁',
    isActive: true,
    createdBy: '王五',
    createdAt: '2025-01-18'
  },
  { 
    id: '5', 
    invoiceContent: '培训费', 
    taxCode: '304070100', 
    expenseCategory: '主播技能提升', 
    financeType: '管理费用', 
    accountSubject: '6602-管理费用-培训费',
    industry: '直播',
    remark: '主播话术培训',
    isActive: true,
    createdBy: '赵六',
    createdAt: '2025-01-19'
  },
  { 
    id: '6', 
    invoiceContent: '推广费', 
    taxCode: '304050200', 
    expenseCategory: '投流支出', 
    financeType: '销售费用', 
    accountSubject: '6601-销售费用-推广费',
    industry: '直播',
    remark: '抖音、快手投流',
    isActive: true,
    createdBy: '管理员',
    createdAt: '2025-01-20'
  },
  { 
    id: '7', 
    invoiceContent: '餐饮服务', 
    taxCode: '307010100', 
    expenseCategory: '美食探店相关支出', 
    financeType: '主营业务成本', 
    accountSubject: '5101-主营业务成本-探店成本',
    industry: '直播',
    remark: '探店拍摄消费',
    isActive: true,
    createdBy: '张三',
    createdAt: '2025-01-21'
  },
  { 
    id: '8', 
    invoiceContent: '美容美发', 
    taxCode: '307070100', 
    expenseCategory: '主播颜值管理支出', 
    financeType: '销售费用', 
    accountSubject: '6601-销售费用-形象管理费',
    industry: '直播',
    remark: '主播造型管理',
    isActive: true,
    createdBy: '李四',
    createdAt: '2025-01-22'
  },
  { 
    id: '9', 
    invoiceContent: '宠物用品', 
    taxCode: '105010501', 
    expenseCategory: '萌宠主播相关支出', 
    financeType: '主营业务成本', 
    accountSubject: '5101-主营业务成本-萌宠成本',
    industry: '直播',
    remark: '宠物食品、用品',
    isActive: true,
    createdBy: '王五',
    createdAt: '2025-01-23'
  },
  { 
    id: '10', 
    invoiceContent: '办公用品', 
    taxCode: '105010201', 
    expenseCategory: '办公费', 
    financeType: '管理费用', 
    accountSubject: '6602-管理费用-办公费',
    industry: '通用',
    remark: '日常办公耗材',
    isActive: true,
    createdBy: '赵六',
    createdAt: '2025-01-24'
  },
]

const ExpenseMappingPage = () => {
  const navigate = useNavigate()
  const [currentPage, setCurrentPage] = useState(1)
  const [searchKeyword, setSearchKeyword] = useState('')
  const pageSize = 10
  
  const { mappings: allMappings, initMappings, deleteMapping } = useExpenseMappingStore()

  // 初始化数据 - 不再加载mock数据，只从数据库加载
  useEffect(() => {
    initMappings()
  }, [initMappings])

  // 截断备注文本，最多显示10个字符
  const truncateRemark = (text: string, maxLength: number = 10) => {
    if (!text) return ''
    if (text.length <= maxLength) return text
    return text.substring(0, maxLength) + '...'
  }
  
  // 搜索过滤
  const filteredMappings = allMappings.filter(mapping => 
    searchKeyword === '' || 
    mapping.invoiceContent.includes(searchKeyword) ||
    mapping.taxCode.includes(searchKeyword) ||
    mapping.expenseCategory.includes(searchKeyword) ||
    mapping.accountSubject.includes(searchKeyword)
  )
  
  const totalCount = filteredMappings.length
  const mappings = filteredMappings.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const handleDelete = (id: string) => {
    if (window.confirm('确定要删除该费用归类明细吗？')) {
      deleteMapping(id)
    }
  }

  const handleSearch = () => {
    setCurrentPage(1)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">费用归类明细</h1>
          <p className="text-gray-600 mt-1">管理发票内容与费用分类的对应关系</p>
        </div>
        <Button onClick={() => navigate('/expense-mapping/new')}>
          <Plus size={18} className="mr-2" />
          新增归类
        </Button>
      </div>

      {/* 搜索栏 */}
      <div className="bg-white rounded-lg border p-4">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="搜索发票内容、商品和服务分类简称、费用分类、会计科目..."
              className="w-full h-10 pl-10 pr-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <Button onClick={handleSearch}>
            <Search size={18} className="mr-2" />
            搜索
          </Button>
          <Button 
            variant="outline" 
            onClick={() => {
              setSearchKeyword('')
              setCurrentPage(1)
            }}
          >
            重置
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-32">发票内容</TableHead>
              <TableHead className="w-48 whitespace-nowrap">商品和服务分类简称</TableHead>
              <TableHead className="w-36">费用分类</TableHead>
              <TableHead className="w-28">费用类型</TableHead>
              <TableHead className="w-48">会计科目</TableHead>
              <TableHead className="w-24">适用行业</TableHead>
              <TableHead>备注</TableHead>
              <TableHead className="w-20">状态</TableHead>
              <TableHead className="w-24">创建人</TableHead>
              <TableHead className="w-32">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mappings.map((mapping) => (
              <TableRow key={mapping.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <FileText size={16} className="text-blue-600" />
                    <div className="font-medium text-gray-900">{mapping.invoiceContent}</div>
                  </div>
                </TableCell>
                <TableCell>
                  <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                    {mapping.taxCode}
                  </code>
                </TableCell>
                <TableCell>
                  <div className="text-sm text-gray-700">{mapping.expenseCategory}</div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="text-xs">
                    {mapping.financeType}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="text-sm text-gray-600 font-mono">
                    {mapping.accountSubject}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-sm text-gray-700">{mapping.industry}</div>
                </TableCell>
                <TableCell>
                  <div 
                    className="text-sm text-gray-600 cursor-help" 
                    title={mapping.remark}
                  >
                    {truncateRemark(mapping.remark)}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={mapping.isActive ? 'success' : 'secondary'}>
                    {mapping.isActive ? '启用' : '禁用'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-gray-700">{mapping.createdBy}</span>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => navigate(`/expense-mapping/edit/${mapping.id}`)}
                      title="编辑"
                    >
                      <Edit size={16} />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleDelete(mapping.id)}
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

export default ExpenseMappingPage
