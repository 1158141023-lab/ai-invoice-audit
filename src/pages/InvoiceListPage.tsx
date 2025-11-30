import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Filter, Download } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { mockInvoices } from '@/data/mockData'
import { formatCurrency, formatDateTime } from '@/lib/utils'

const InvoiceListPage = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 10

  const filteredInvoices = mockInvoices.filter(invoice => {
    const matchesSearch = invoice.code.includes(searchTerm) || invoice.number.includes(searchTerm)
    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const totalCount = filteredInvoices.length
  const paginatedInvoices = filteredInvoices.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">发票列表</h1>
          <p className="text-gray-600 mt-1">查看和管理所有发票</p>
        </div>
        <Button variant="outline">
          <Download size={18} className="mr-2" />
          导出列表
        </Button>
      </div>

      <div className="bg-white rounded-lg border p-4">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <Input
              placeholder="搜索发票代码、号码..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <select
            className="px-4 py-2 border rounded-md"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">全部状态</option>
            <option value="pending_review">待审核</option>
            <option value="approved">已通过</option>
            <option value="rejected">已拒绝</option>
            <option value="exception">异常</option>
          </select>
          <Button variant="outline">
            <Filter size={18} className="mr-2" />
            高级筛选
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>发票代码</TableHead>
              <TableHead>发票号码</TableHead>
              <TableHead>发票类型</TableHead>
              <TableHead>金额</TableHead>
              <TableHead>抬头</TableHead>
              <TableHead>开票日期</TableHead>
              <TableHead>审核状态</TableHead>
              <TableHead>操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedInvoices.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableCell className="font-medium">{invoice.code}</TableCell>
                <TableCell>{invoice.number}</TableCell>
                <TableCell>{invoice.type}</TableCell>
                <TableCell>{formatCurrency(invoice.amount)}</TableCell>
                <TableCell>{invoice.purchaserName}</TableCell>
                <TableCell>{invoice.issueDate}</TableCell>
                <TableCell>
                  <Badge variant={
                    invoice.status === 'approved' ? 'success' :
                    invoice.status === 'rejected' ? 'destructive' :
                    invoice.status === 'exception' ? 'warning' : 'default'
                  }>
                    {invoice.status === 'approved' ? '已通过' :
                     invoice.status === 'rejected' ? '不通过' :
                     invoice.status === 'exception' ? '异常' : '待审核'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Link to={`/invoices/${invoice.id}`}>
                      <Button variant="ghost" size="sm">详情</Button>
                    </Link>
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

export default InvoiceListPage
