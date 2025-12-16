import { useState } from 'react'
import { Search, Plus, Edit2, Trash2, CheckCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/Table'

interface WhitelistItem {
  id: string
  type: '企业' | '项目类别' | '关键词'
  name: string
  taxpayerId?: string
  description: string
  status: '启用' | '禁用'
  addedDate: string
  addedBy: string
}

// 模拟数据
const mockWhitelistItems: WhitelistItem[] = [
  {
    id: '1',
    type: '企业',
    name: '阿里巴巴（中国）有限公司',
    taxpayerId: '91330000XXXXXXXXXX',
    description: '战略合作伙伴，所有发票自动通过',
    status: '启用',
    addedDate: '2024-01-15',
    addedBy: '管理员'
  },
  {
    id: '2',
    type: '企业',
    name: '腾讯科技（深圳）有限公司',
    taxpayerId: '91440300XXXXXXXXXX',
    description: '核心供应商',
    status: '启用',
    addedDate: '2024-01-16',
    addedBy: '管理员'
  },
  {
    id: '3',
    type: '项目类别',
    name: '软件服务费',
    description: '正常业务范围内的软件服务费用',
    status: '启用',
    addedDate: '2024-01-17',
    addedBy: '管理员'
  },
  {
    id: '4',
    type: '关键词',
    name: '云计算服务',
    description: '云计算相关服务允许入账',
    status: '启用',
    addedDate: '2024-01-18',
    addedBy: '管理员'
  },
]

const WhitelistManagementPage = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [whitelistItems, setWhitelistItems] = useState<WhitelistItem[]>(mockWhitelistItems)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isAdding, setIsAdding] = useState(false)
  const [formData, setFormData] = useState<Partial<WhitelistItem>>({})

  // 筛选数据
  const filteredItems = whitelistItems.filter(item => {
    const matchSearch = !searchTerm || 
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchType = typeFilter === 'all' || item.type === typeFilter
    return matchSearch && matchType
  })

  // 统计数据
  const statistics = {
    total: whitelistItems.length,
    enterprise: whitelistItems.filter(i => i.type === '企业').length,
    category: whitelistItems.filter(i => i.type === '项目类别').length,
    keyword: whitelistItems.filter(i => i.type === '关键词').length,
    enabled: whitelistItems.filter(i => i.status === '启用').length,
  }

  const handleAdd = () => {
    setIsAdding(true)
    setFormData({
      type: '企业',
      name: '',
      description: '',
      status: '启用'
    })
  }

  const handleEdit = (item: WhitelistItem) => {
    setEditingId(item.id)
    setFormData(item)
  }

  const handleSave = () => {
    if (isAdding) {
      const newItem: WhitelistItem = {
        id: Date.now().toString(),
        type: formData.type as any || '企业',
        name: formData.name || '',
        taxpayerId: formData.taxpayerId,
        description: formData.description || '',
        status: formData.status as any || '启用',
        addedDate: new Date().toISOString().split('T')[0],
        addedBy: '管理员'
      }
      // 将新数据插入到数组开头，显示在第一行
      setWhitelistItems([newItem, ...whitelistItems])
      setIsAdding(false)
    } else if (editingId) {
      setWhitelistItems(whitelistItems.map(i => 
        i.id === editingId ? { ...i, ...formData } as WhitelistItem : i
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
    if (confirm('确定要删除该白名单项吗？')) {
      setWhitelistItems(whitelistItems.filter(i => i.id !== id))
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case '企业': return 'bg-blue-100 text-blue-800'
      case '项目类别': return 'bg-green-100 text-green-800'
      case '关键词': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* 页面头部 */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">白名单管理</h1>
        <p className="text-gray-600 mt-1">管理可信企业、项目类别和关键词白名单，白名单内的发票将自动放行</p>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">总白名单项</p>
                <p className="text-2xl font-bold text-gray-900">{statistics.total}</p>
              </div>
              <CheckCircle className="text-gray-400" size={32} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">白名单企业</p>
                <p className="text-2xl font-bold text-blue-600">{statistics.enterprise}</p>
              </div>
              <CheckCircle className="text-blue-400" size={32} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">项目类别</p>
                <p className="text-2xl font-bold text-green-600">{statistics.category}</p>
              </div>
              <CheckCircle className="text-green-400" size={32} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">关键词</p>
                <p className="text-2xl font-bold text-purple-600">{statistics.keyword}</p>
              </div>
              <CheckCircle className="text-purple-400" size={32} />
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
              <CheckCircle className="text-green-400" size={32} />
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
                placeholder="搜索名称或描述..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">全部类型</option>
              <option value="企业">企业</option>
              <option value="项目类别">项目类别</option>
              <option value="关键词">关键词</option>
            </select>
            <Button onClick={handleAdd}>
              <Plus size={18} className="mr-2" />
              添加白名单
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 数据表格 */}
      <Card>
        <CardHeader>
          <CardTitle>白名单列表 ({filteredItems.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16 min-w-16 text-center whitespace-nowrap">序号</TableHead>
                <TableHead className="whitespace-nowrap">类型</TableHead>
                <TableHead>名称</TableHead>
                <TableHead>纳税人识别号</TableHead>
                <TableHead>说明</TableHead>
                <TableHead className="whitespace-nowrap">状态</TableHead>
                <TableHead className="whitespace-nowrap">添加时间</TableHead>
                <TableHead className="whitespace-nowrap">添加人</TableHead>
                <TableHead className="w-32 text-center whitespace-nowrap">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {/* 新增/编辑表单行 */}
              {(isAdding || editingId) && (
                <TableRow className="bg-green-50">
                  <TableCell className="text-center whitespace-nowrap">-</TableCell>
                  <TableCell className="whitespace-nowrap">
                    <select
                      value={formData.type || '企业'}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                      className="w-full h-8 px-2 border border-gray-300 rounded text-sm"
                    >
                      <option value="企业">企业</option>
                      <option value="项目类别">项目类别</option>
                      <option value="关键词">关键词</option>
                    </select>
                  </TableCell>
                  <TableCell>
                    <Input
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="名称"
                      className="h-8"
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      value={formData.taxpayerId || ''}
                      onChange={(e) => setFormData({ ...formData, taxpayerId: e.target.value })}
                      placeholder="纳税人识别号（可选）"
                      className="h-8"
                      disabled={formData.type !== '企业'}
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      value={formData.description || ''}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="说明"
                      className="h-8"
                    />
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
                  <TableCell>
                    <div className="flex gap-2 justify-center">
                      <Button size="sm" onClick={handleSave}>
                        保存
                      </Button>
                      <Button size="sm" variant="outline" onClick={handleCancel}>
                        取消
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )}

              {/* 数据行 */}
              {filteredItems.map((item, index) => (
                <TableRow key={item.id}>
                  <TableCell className="text-center whitespace-nowrap">{index + 1}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    <Badge className={getTypeColor(item.type)}>
                      {item.type}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="font-medium text-gray-900">{item.name}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-gray-700">{item.taxpayerId || '-'}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-gray-600">{item.description}</span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <Badge variant={item.status === '启用' ? 'success' : 'secondary'}>
                      {item.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <span className="text-sm text-gray-600">{item.addedDate}</span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <span className="text-sm text-gray-600">{item.addedBy}</span>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2 justify-center">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEdit(item)}
                      >
                        <Edit2 size={16} />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => handleDelete(item.id)}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}

              {filteredItems.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-gray-500">
                    暂无数据
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* 功能说明 */}
      <Card>
        <CardHeader>
          <CardTitle>功能说明</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm text-gray-700">
            <div>
              <strong className="text-gray-900">1. 白名单类型：</strong>
              <ul className="mt-1 ml-6 space-y-1">
                <li>• <span className="font-medium">企业白名单</span>：信任的供应商，其发票自动通过审核</li>
                <li>• <span className="font-medium">项目类别白名单</span>：允许的发票项目类别</li>
                <li>• <span className="font-medium">关键词白名单</span>：允许的发票内容关键词</li>
              </ul>
            </div>
            <div>
              <strong className="text-gray-900">2. 白名单优先级：</strong>
              <ul className="mt-1 ml-6 space-y-1">
                <li>• 白名单优先级高于黑名单和风险规则</li>
                <li>• 在白名单中的发票将跳过风险检查，直接通过</li>
                <li>• 建议仅将高度可信的企业和业务加入白名单</li>
              </ul>
            </div>
            <div>
              <strong className="text-gray-900">3. 使用建议：</strong>
              <ul className="mt-1 ml-6 space-y-1">
                <li>• 定期审查白名单，确保企业和业务的可信度</li>
                <li>• 对于企业白名单，建议填写纳税人识别号以精确匹配</li>
                <li>• 项目类别和关键词白名单需谨慎设置，避免过度放宽审核标准</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default WhitelistManagementPage
