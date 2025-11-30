import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { Badge } from '@/components/ui/Badge'
import { mockAuditLogs } from '@/data/mockData'
import { formatDateTime } from '@/lib/utils'

const RecordQueryPage = () => {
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
            {mockAuditLogs.map((log) => (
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
    </div>
  )
}

export default RecordQueryPage
