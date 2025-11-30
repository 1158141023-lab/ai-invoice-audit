import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { mockInvoices } from '@/data/mockData'
import { formatCurrency, formatDateTime } from '@/lib/utils'

const ExceptionPage = () => {
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 10
  
  const allExceptionInvoices = mockInvoices.filter(inv => inv.status === 'exception')
  const totalCount = allExceptionInvoices.length
  const exceptionInvoices = allExceptionInvoices.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">异常发票处理</h1>
          <p className="text-gray-600 mt-1">共 {totalCount} 张异常发票需要处理</p>
        </div>
      </div>

      <div className="bg-white rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>发票代码</TableHead>
              <TableHead>发票号码</TableHead>
              <TableHead>金额</TableHead>
              <TableHead>异常原因</TableHead>
              <TableHead>审核时间</TableHead>
              <TableHead>操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {exceptionInvoices.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableCell className="font-medium">{invoice.code}</TableCell>
                <TableCell>{invoice.number}</TableCell>
                <TableCell>{formatCurrency(invoice.amount)}</TableCell>
                <TableCell>
                  <div className="space-y-1">
                    {invoice.exceptionReasons?.map((reason, idx) => (
                      <Badge key={idx} variant="warning" className="mr-1">
                        {reason}
                      </Badge>
                    ))}
                  </div>
                </TableCell>
                <TableCell>{invoice.aiReviewTime && formatDateTime(invoice.aiReviewTime)}</TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Link to={`/invoices/${invoice.id}`}>
                      <Button variant="outline" size="sm">处理</Button>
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

export default ExceptionPage
