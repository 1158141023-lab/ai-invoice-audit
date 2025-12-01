import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { Plus, Edit, Trash2, Search, BookOpen, Eye } from 'lucide-react'

// 法规类型
type RegulationType = '税法' | '财会准则' | '发票管理' | '行业政策' | '其他'

// 法规状态
type RegulationStatus = '现行有效' | '已废止' | '即将实施'

interface TaxRegulation {
  id: string
  title: string
  type: RegulationType
  code: string
  issuingAuthority: string
  issueDate: string
  effectiveDate: string
  status: RegulationStatus
  summary: string
  content: string
  attachmentUrl?: string
  tags: string[]
  createdBy: string
  createdAt: string
}

// 初始模拟数据
const initialMockRegulations: TaxRegulation[] = [
  {
    id: '1',
    title: '中华人民共和国增值税暂行条例',
    type: '税法',
    code: '国令第691号',
    issuingAuthority: '国务院',
    issueDate: '2017-11-19',
    effectiveDate: '2017-11-19',
    status: '现行有效',
    summary: '为了规范增值税的征收和缴纳，保障国家税收收入，促进国民经济健康发展，制定本条例',
    content: '第一条 在中华人民共和国境内销售货物或者加工、修理修配劳务...',
    tags: ['增值税', '税收法规', '国务院令'],
    createdBy: '管理员',
    createdAt: '2025-01-01'
  },
  {
    id: '2',
    title: '企业会计准则——基本准则',
    type: '财会准则',
    code: '财政部令第33号',
    issuingAuthority: '财政部',
    issueDate: '2006-02-15',
    effectiveDate: '2007-01-01',
    status: '现行有效',
    summary: '为了规范企业会计确认、计量和报告行为，保证会计信息质量',
    content: '第一条 为了规范企业会计确认、计量和报告行为，保证会计信息质量...',
    tags: ['会计准则', '财务报表', '基本准则'],
    createdBy: '张三',
    createdAt: '2025-01-02'
  },
  {
    id: '3',
    title: '网络发票管理办法',
    type: '发票管理',
    code: '国家税务总局令第30号',
    issuingAuthority: '国家税务总局',
    issueDate: '2013-02-25',
    effectiveDate: '2013-04-01',
    status: '现行有效',
    summary: '为了加强网络发票管理，保障国家税收收入，规范网络发票的开具和使用',
    content: '第一条 为了加强网络发票管理，保障国家税收收入...',
    tags: ['发票管理', '网络发票', '电子发票'],
    createdBy: '李四',
    createdAt: '2025-01-03'
  },
  {
    id: '4',
    title: '关于直播行业税收征管的公告',
    type: '行业政策',
    code: '税总公告〔2023〕15号',
    issuingAuthority: '国家税务总局',
    issueDate: '2023-08-15',
    effectiveDate: '2023-09-01',
    status: '现行有效',
    summary: '为规范直播行业税收征管，明确直播带货、网络主播等新业态的税收政策',
    content: '第一条 直播带货活动中，主播取得的收入应当依法纳税...',
    tags: ['直播行业', '网络主播', '新业态税收'],
    createdBy: '王五',
    createdAt: '2025-01-04'
  },
  {
    id: '5',
    title: '小规模纳税人增值税优惠政策',
    type: '税法',
    code: '财税〔2023〕1号',
    issuingAuthority: '财政部 国家税务总局',
    issueDate: '2023-01-01',
    effectiveDate: '2023-01-01',
    status: '现行有效',
    summary: '对月销售额10万元以下的增值税小规模纳税人，免征增值税',
    content: '自2023年1月1日至2027年12月31日，对月销售额10万元以下的增值税小规模纳税人，免征增值税...',
    tags: ['小规模纳税人', '税收优惠', '增值税减免'],
    createdBy: '赵六',
    createdAt: '2025-01-05'
  },
]

const TaxRegulationPage = () => {
  const navigate = useNavigate()
  const [regulations, setRegulations] = useState<TaxRegulation[]>(initialMockRegulations)
  const [currentPage, setCurrentPage] = useState(1)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [filterType, setFilterType] = useState<RegulationType | '全部'>('全部')
  const [filterStatus, setFilterStatus] = useState<RegulationStatus | '全部'>('全部')
  const pageSize = 10

  // 搜索和过滤
  const filteredRegulations = regulations.filter(reg => {
    const matchKeyword = searchKeyword === '' || 
      reg.title.includes(searchKeyword) ||
      reg.code.includes(searchKeyword) ||
      reg.issuingAuthority.includes(searchKeyword) ||
      reg.tags.some(tag => tag.includes(searchKeyword))
    
    const matchType = filterType === '全部' || reg.type === filterType
    const matchStatus = filterStatus === '全部' || reg.status === filterStatus
    
    return matchKeyword && matchType && matchStatus
  })

  const totalCount = filteredRegulations.length
  const displayedRegulations = filteredRegulations.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  const handleDelete = (id: string) => {
    if (window.confirm('确定要删除该法规吗？')) {
      setRegulations(regulations.filter(reg => reg.id !== id))
    }
  }

  const handleSearch = () => {
    setCurrentPage(1)
  }

  const handleReset = () => {
    setSearchKeyword('')
    setFilterType('全部')
    setFilterStatus('全部')
    setCurrentPage(1)
  }

  // 截断摘要文本
  const truncateSummary = (text: string, maxLength: number = 30) => {
    if (!text) return ''
    if (text.length <= maxLength) return text
    return text.substring(0, maxLength) + '...'
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">财税法律法规库</h1>
          <p className="text-sm text-gray-500 mt-1">
            管理和查询财税相关法律法规、会计准则、行业政策等
          </p>
        </div>
        <Button onClick={() => navigate('/tax-regulations/new')}>
          <Plus size={18} className="mr-2" />
          新增法规
        </Button>
      </div>

      {/* 搜索和筛选 */}
      <div className="bg-white p-4 rounded-lg border space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <input
              type="text"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder="搜索法规标题、文号、发布机关、标签..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as RegulationType | '全部')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="全部">全部类型</option>
              <option value="税法">税法</option>
              <option value="财会准则">财会准则</option>
              <option value="发票管理">发票管理</option>
              <option value="行业政策">行业政策</option>
              <option value="其他">其他</option>
            </select>
          </div>
          <div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as RegulationStatus | '全部')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="全部">全部状态</option>
              <option value="现行有效">现行有效</option>
              <option value="已废止">已废止</option>
              <option value="即将实施">即将实施</option>
            </select>
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleSearch}>
            <Search size={18} className="mr-2" />
            搜索
          </Button>
          <Button variant="outline" onClick={handleReset}>
            重置
          </Button>
        </div>
      </div>

      {/* 统计信息 */}
      <div className="flex items-center gap-4 text-sm text-gray-600">
        <span>共找到 <span className="font-semibold text-blue-600">{totalCount}</span> 条法规</span>
        <span>•</span>
        <span>当前显示第 {(currentPage - 1) * pageSize + 1}-{Math.min(currentPage * pageSize, totalCount)} 条</span>
      </div>

      {/* 法规列表 */}
      <div className="bg-white rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-80">法规标题</TableHead>
              <TableHead className="w-24">类型</TableHead>
              <TableHead className="w-32">文号</TableHead>
              <TableHead className="w-32">发布机关</TableHead>
              <TableHead className="w-28">生效日期</TableHead>
              <TableHead className="w-24">状态</TableHead>
              <TableHead className="w-80">摘要</TableHead>
              <TableHead className="w-32">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {displayedRegulations.map((regulation) => (
              <TableRow key={regulation.id}>
                <TableCell>
                  <div className="flex items-start gap-2">
                    <BookOpen size={16} className="text-blue-500 mt-1 flex-shrink-0" />
                    <div>
                      <div className="font-medium text-gray-900">{regulation.title}</div>
                      <div className="flex gap-1 mt-1 flex-wrap">
                        {regulation.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{regulation.type}</Badge>
                </TableCell>
                <TableCell>
                  <div className="text-sm text-gray-600 font-mono">{regulation.code}</div>
                </TableCell>
                <TableCell>
                  <div className="text-sm text-gray-700">{regulation.issuingAuthority}</div>
                </TableCell>
                <TableCell>
                  <div className="text-sm text-gray-600">{regulation.effectiveDate}</div>
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      regulation.status === '现行有效'
                        ? 'success'
                        : regulation.status === '已废止'
                        ? 'secondary'
                        : 'default'
                    }
                  >
                    {regulation.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div 
                    className="text-sm text-gray-600 cursor-help" 
                    title={regulation.summary}
                  >
                    {truncateSummary(regulation.summary)}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => navigate(`/tax-regulations/detail/${regulation.id}`)}
                      title="查看详情"
                    >
                      <Eye size={16} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => navigate(`/tax-regulations/edit/${regulation.id}`)}
                      title="编辑"
                    >
                      <Edit size={16} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(regulation.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      title="删除"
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
      {totalCount > pageSize && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">
            共 {totalCount} 条记录，每页显示 {pageSize} 条
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
            >
              上一页
            </Button>
            <span className="px-4 py-2 text-sm">
              第 {currentPage} / {Math.ceil(totalCount / pageSize)} 页
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage >= Math.ceil(totalCount / pageSize)}
            >
              下一页
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

export default TaxRegulationPage
