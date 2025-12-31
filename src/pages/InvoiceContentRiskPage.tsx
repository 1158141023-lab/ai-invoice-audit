import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Plus, Edit2, Trash2, AlertTriangle, Save, X } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/Table'

interface RiskContent {
  id: string
  projectCategory: string  // 项目类别
  keywords: string[]  // 关键词枚举
  riskLevel: '高' | '中' | '低'
  riskCategory: string  // 风险类别
  description: string
  action: '拦截' | '预警' | '标记'
  status: '启用' | '禁用'
  addedDate: string
  addedBy: string
}

// 模拟数据
const mockRiskContents: RiskContent[] = [
  {
    id: '1',
    projectCategory: '餐饮服务',
    keywords: ['餐饮', '就餐', '聚餐', '用餐'],
    riskLevel: '高',
    riskCategory: '不合规类目',
    description: '主播公司不得开具餐饮服务发票',
    action: '拦截',
    status: '启用',
    addedDate: '2024-01-15',
    addedBy: '管理员'
  },
  {
    id: '2',
    projectCategory: '旅游服务',
    keywords: ['旅游', '观光', '团建', '差旅'],
    riskLevel: '高',
    riskCategory: '不合规类目',
    description: '主播业务范围外服务',
    action: '拦截',
    status: '启用',
    addedDate: '2024-01-15',
    addedBy: '管理员'
  },
  {
    id: '3',
    projectCategory: '住宿服务',
    keywords: ['住宿', '酒店', '宾馆', '客房'],
    riskLevel: '中',
    riskCategory: '敏感类目',
    description: '需核实业务真实性',
    action: '预警',
    status: '启用',
    addedDate: '2024-01-16',
    addedBy: '管理员'
  },
  {
    id: '4',
    projectCategory: '咨询服务',
    keywords: ['咨询费', '咨询服务', '顾问费'],
    riskLevel: '中',
    riskCategory: '模糊类目',
    description: '内容描述不清晰，易被滥用',
    action: '预警',
    status: '启用',
    addedDate: '2024-01-16',
    addedBy: '管理员'
  },
  {
    id: '5',
    projectCategory: '劳务服务',
    keywords: ['劳务费', '人工费', '用工费'],
    riskLevel: '低',
    riskCategory: '关注类目',
    description: '需注意与经营范围的匹配性',
    action: '标记',
    status: '启用',
    addedDate: '2024-01-17',
    addedBy: '管理员'
  },
  {
    id: '6',
    projectCategory: '技术服务',
    keywords: ['技术服务费', '技术支持', '开发费'],
    riskLevel: '低',
    riskCategory: '关注类目',
    description: '需核实具体服务内容',
    action: '标记',
    status: '启用',
    addedDate: '2024-01-17',
    addedBy: '管理员'
  },
  {
    id: '7',
    projectCategory: '广告服务',
    keywords: ['广告费', '推广费', '宣传费', '营销费'],
    riskLevel: '高',
    riskCategory: '虚开风险',
    description: '虚开发票高发类目，需严格审核',
    action: '拦截',
    status: '启用',
    addedDate: '2024-01-18',
    addedBy: '管理员'
  },
]

const InvoiceContentRiskPage = () => {
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [riskLevelFilter, setRiskLevelFilter] = useState<string>('all')
  const [actionFilter, setActionFilter] = useState<string>('all')
  const [riskContents, setRiskContents] = useState<RiskContent[]>(mockRiskContents)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isAdding, setIsAdding] = useState(false)
  const [formData, setFormData] = useState<Partial<RiskContent>>({})

  // 筛选数据
  const filteredContents = riskContents.filter(content => {
    const matchSearch = !searchTerm || 
      content.projectCategory.toLowerCase().includes(searchTerm.toLowerCase()) ||
      content.keywords.some(k => k.toLowerCase().includes(searchTerm.toLowerCase())) ||
      content.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchRiskLevel = riskLevelFilter === 'all' || content.riskLevel === riskLevelFilter
    const matchAction = actionFilter === 'all' || content.action === actionFilter
    return matchSearch && matchRiskLevel && matchAction
  })

  // 统计数据
  const statistics = {
    total: riskContents.length,
    high: riskContents.filter(c => c.riskLevel === '高').length,
    medium: riskContents.filter(c => c.riskLevel === '中').length,
    low: riskContents.filter(c => c.riskLevel === '低').length,
    enabled: riskContents.filter(c => c.status === '启用').length,
  }

  const handleAdd = () => {
    setIsAdding(true)
    setFormData({
      projectCategory: '',
      keywords: [],
      riskLevel: '中',
      riskCategory: '',
      description: '',
      action: '预警',
      status: '启用'
    })
  }

  const handleEdit = (content: RiskContent) => {
    setEditingId(content.id)
    setFormData(content)
  }

  const handleSave = () => {
    if (isAdding) {
      const newContent: RiskContent = {
        id: Date.now().toString(),
        projectCategory: formData.projectCategory || '',
        keywords: formData.keywords || [],
        riskLevel: formData.riskLevel as any || '中',
        riskCategory: formData.riskCategory || '',
        description: formData.description || '',
        action: formData.action as any || '预警',
        status: formData.status as any || '启用',
        addedDate: new Date().toISOString().split('T')[0],
        addedBy: '管理员'
      }
      setRiskContents([...riskContents, newContent])
      setIsAdding(false)
    } else if (editingId) {
      setRiskContents(riskContents.map(c => 
        c.id === editingId ? { ...c, ...formData } as RiskContent : c
      ))
      setEditingId(null)
    }
    setFormData({})
  }

  const handleCancel = () => {
    setIsAdding(false)
    setEditingId(null)
    setFormData({})
  }

  const handleDelete = (id: string) => {
    if (confirm('确定要删除该风险内容吗？')) {
      setRiskContents(riskContents.filter(c => c.id !== id))
    }
  }

  const getRiskLevelColor = (level: string) => {
    switch (level) {
      case '高': return 'bg-red-100 text-red-800 border-red-200'
      case '中': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case '低': return 'bg-blue-100 text-blue-800 border-blue-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getActionColor = (action: string) => {
    switch (action) {
      case '拦截': return 'bg-red-100 text-red-800'
      case '预警': return 'bg-yellow-100 text-yellow-800'
      case '标记': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* 页面头部 */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">开票内容风险管理</h1>
        <p className="text-gray-600 mt-1">管理高风险开票项目类别和关键词，自动识别并拦截不合规发票</p>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">总风险项目</p>
                <p className="text-2xl font-bold text-gray-900">{statistics.total}</p>
              </div>
              <AlertTriangle className="text-gray-400" size={32} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">高风险</p>
                <p className="text-2xl font-bold text-red-600">{statistics.high}</p>
              </div>
              <AlertTriangle className="text-red-400" size={32} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">中风险</p>
                <p className="text-2xl font-bold text-yellow-600">{statistics.medium}</p>
              </div>
              <AlertTriangle className="text-yellow-400" size={32} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">低风险</p>
                <p className="text-2xl font-bold text-blue-600">{statistics.low}</p>
              </div>
              <AlertTriangle className="text-blue-400" size={32} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">已启用</p>
                <p className="text-2xl font-bold text-green-600">{statistics.enabled}</p>
              </div>
              <AlertTriangle className="text-green-400" size={32} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 搜索和筛选 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <Input
                type="text"
                placeholder="搜索项目类别、关键词或描述..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              value={riskLevelFilter}
              onChange={(e) => setRiskLevelFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">全部风险等级</option>
              <option value="高">高风险</option>
              <option value="中">中风险</option>
              <option value="低">低风险</option>
            </select>
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">全部处理动作</option>
              <option value="拦截">拦截</option>
              <option value="预警">预警</option>
              <option value="标记">标记</option>
            </select>
            <Button onClick={handleAdd}>
              <Plus size={18} className="mr-2" />
              添加风险内容
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 数据表格 */}
      <Card>
        <CardHeader>
          <CardTitle>开票内容风险列表 ({filteredContents.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16 min-w-16 text-center whitespace-nowrap">序号</TableHead>
                <TableHead className="whitespace-nowrap">项目类别</TableHead>
                <TableHead className="whitespace-nowrap">关键词</TableHead>
                <TableHead className="whitespace-nowrap">风险等级</TableHead>
                <TableHead className="whitespace-nowrap">风险类别</TableHead>
                <TableHead className="whitespace-nowrap">风险描述</TableHead>
                <TableHead className="whitespace-nowrap">处理动作</TableHead>
                <TableHead className="whitespace-nowrap">状态</TableHead>
                <TableHead className="whitespace-nowrap">添加时间</TableHead>
                <TableHead className="whitespace-nowrap">添加人</TableHead>
                <TableHead className="w-32 text-center whitespace-nowrap">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {/* 新增/编辑表单行 */}
              {(isAdding || editingId) && (
                <TableRow className="bg-blue-50">
                  <TableCell className="text-center whitespace-nowrap">-</TableCell>
                  <TableCell>
                    <Input
                      value={formData.projectCategory || ''}
                      onChange={(e) => setFormData({ ...formData, projectCategory: e.target.value })}
                      placeholder="项目类别"
                      className="h-8"
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      value={(formData.keywords || []).join(', ')}
                      onChange={(e) => setFormData({ ...formData, keywords: e.target.value.split(',').map(k => k.trim()).filter(k => k) })}
                      placeholder="关键词（逗号分隔）"
                      className="h-8"
                    />
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <select
                      value={formData.riskLevel || '中'}
                      onChange={(e) => setFormData({ ...formData, riskLevel: e.target.value as any })}
                      className="w-full h-8 px-2 border border-gray-300 rounded text-sm"
                    >
                      <option value="高">高</option>
                      <option value="中">中</option>
                      <option value="低">低</option>
                    </select>
                  </TableCell>
                  <TableCell>
                    <Input
                      value={formData.riskCategory || ''}
                      onChange={(e) => setFormData({ ...formData, riskCategory: e.target.value })}
                      placeholder="风险类别"
                      className="h-8"
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      value={formData.description || ''}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="风险描述"
                      className="h-8"
                    />
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <select
                      value={formData.action || '预警'}
                      onChange={(e) => setFormData({ ...formData, action: e.target.value as any })}
                      className="w-full h-8 px-2 border border-gray-300 rounded text-sm"
                    >
                      <option value="拦截">拦截</option>
                      <option value="预警">预警</option>
                      <option value="标记">标记</option>
                    </select>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <select
                      value={formData.status || '启用'}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                      className="w-full h-8 px-2 border border-gray-300 rounded text-sm"
                    >
                      <option value="启用">启用</option>
                      <option value="禁用">禁用</option>
                    </select>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">-</TableCell>
                  <TableCell className="whitespace-nowrap">-</TableCell>
                  <TableCell className="whitespace-nowrap text-center">
                    <div className="flex items-center justify-center gap-2">
                      <Button size="sm" onClick={handleSave}>
                        <Save size={14} className="mr-1" />
                        保存
                      </Button>
                      <Button size="sm" variant="outline" onClick={handleCancel}>
                        <X size={14} className="mr-1" />
                        取消
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )}

              {/* 数据行 */}
              {filteredContents.map((content, index) => (
                <TableRow key={content.id}>
                  <TableCell className="text-center whitespace-nowrap">{index + 1}</TableCell>
                  <TableCell>
                    <span className="font-medium text-gray-900">{content.projectCategory}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-gray-700">{content.keywords.join(', ')}</span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded border ${getRiskLevelColor(content.riskLevel)}`}>
                      {content.riskLevel}风险
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-gray-700">{content.riskCategory}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-gray-600">{content.description}</span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <Badge className={getActionColor(content.action)}>
                      {content.action}
                    </Badge>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <Badge variant={content.status === '启用' ? 'success' : 'secondary'}>
                      {content.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <span className="text-sm text-gray-600">{content.addedDate}</span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <span className="text-sm text-gray-600">{content.addedBy}</span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <div className="flex items-center justify-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(content)}
                      >
                        <Edit2 size={14} />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(content.id)}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}

              {filteredContents.length === 0 && (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-8 text-gray-500">
                    暂无数据
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* 使用说明 */}
      <Card>
        <CardHeader>
          <CardTitle>功能说明</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm text-gray-700">
            <div>
              <strong className="text-gray-900">1. 风险等级：</strong>
              <ul className="mt-1 ml-6 space-y-1">
                <li>• <span className="text-red-600 font-medium">高风险</span>：严重违规内容，系统将自动拦截相关发票</li>
                <li>• <span className="text-yellow-600 font-medium">中风险</span>：需要关注的内容，触发后发出预警通知</li>
                <li>• <span className="text-blue-600 font-medium">低风险</span>：一般关注内容，仅做标记提醒</li>
              </ul>
            </div>
            <div>
              <strong className="text-gray-900">2. 处理动作：</strong>
              <ul className="mt-1 ml-6 space-y-1">
                <li>• <strong>拦截</strong>：直接拒绝该发票，不允许通过审核</li>
                <li>• <strong>预警</strong>：发出警告信息，需人工复核后决定</li>
                <li>• <strong>标记</strong>：标记该发票，供后续分析参考</li>
              </ul>
            </div>
            <div>
              <strong className="text-gray-900">3. 项目类别与关键词匹配：</strong>
              <ul className="mt-1 ml-6 space-y-1">
                <li>• <strong>项目类别</strong>：发票的主要业务类型（如餐饮服务、咨询服务）</li>
                <li>• <strong>关键词</strong>：与该项目类别相关的多个具体关键词</li>
                <li>• 系统检测发票的"货物或应税劳务名称"字段，匹配关键词即触发</li>
                <li>• 支持一个项目类别配置多个关键词，提高识别准确率</li>
              </ul>
            </div>
            <div>
              <strong className="text-gray-900">4. 常见风险类别：</strong>
              <ul className="mt-1 ml-6 space-y-1">
                <li>• <strong>不合规类目</strong>：超出企业经营范围的开票内容</li>
                <li>• <strong>虚开风险</strong>：容易发生虚开发票行为的类目</li>
                <li>• <strong>敏感类目</strong>：需要特别关注的业务类型</li>
                <li>• <strong>模糊类目</strong>：描述不清晰、易被滥用的内容</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default InvoiceContentRiskPage
