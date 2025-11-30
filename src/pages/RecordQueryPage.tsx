import { useState } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { mockAuditLogs } from '@/data/mockData'
import { formatDateTime } from '@/lib/utils'

const RecordQueryPage = () => {
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 10
  
  const totalCount = mockAuditLogs.length
  const paginatedLogs = mockAuditLogs.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">审核记录查询</h1>
          <p className="text-gray-600 mt-1">查看所有审核日志和记录</p>
        </div>
      </div>

      <div className="bg-white rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>发票代码</TableHead>
              <TableHead>发票号码</TableHead>
              <TableHead>审核类型</TableHead>
              <TableHead>审核结果</TableHead>
              <TableHead>操作人</TableHead>
              <TableHead>审核时间</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedLogs.map((log) => (
              <TableRow key={log.id}>
                <TableCell className="font-medium">{log.invoiceCode}</TableCell>
                <TableCell>{log.invoiceNumber}</TableCell>
                <TableCell>
                  <Badge variant="outline">{log.reviewType === 'ai' ? 'AI审核' : '人工审核'}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={log.reviewResult === 'pass' ? 'success' : 'destructive'}>
                    {log.reviewResult === 'pass' ? '通过' : '不通过'}
                  </Badge>
                </TableCell>
                <TableCell>{log.reviewUserName || 'AI系统'}</TableCell>
                <TableCell>{formatDateTime(log.reviewTime)}</TableCell>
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

export default RecordQueryPage
