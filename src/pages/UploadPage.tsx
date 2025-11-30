import { useState } from 'react'
import { Upload, FileText, Download, CheckCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'

const UploadPage = () => {
  const [uploading, setUploading] = useState(false)
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([])

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    setUploading(true)
    // 模拟上传
    setTimeout(() => {
      const fileNames = Array.from(files).map(f => f.name)
      setUploadedFiles([...uploadedFiles, ...fileNames])
      setUploading(false)
    }, 1500)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const files = e.dataTransfer.files
    if (!files) return

    setUploading(true)
    setTimeout(() => {
      const fileNames = Array.from(files).map(f => f.name)
      setUploadedFiles([...uploadedFiles, ...fileNames])
      setUploading(false)
    }, 1500)
  }

  return (
    <div className="p-6 space-y-6">
      {/* 页面头部 */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">发票上传</h1>
        <p className="text-gray-600 mt-1">上传发票文件或批量导入发票数据</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 文件上传 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">文件上传</CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-primary transition-colors cursor-pointer"
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
            >
              <Upload className="mx-auto text-gray-400 mb-4" size={48} />
              <p className="text-lg font-medium text-gray-700 mb-2">
                拖拽文件到此处或点击上传
              </p>
              <p className="text-sm text-gray-500 mb-4">
                支持 PDF, OFD, JPG, PNG 格式，单个文件不超过 10MB
              </p>
              <input
                type="file"
                multiple
                accept=".pdf,.ofd,.jpg,.jpeg,.png"
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload">
                <Button asChild>
                  <span>选择文件</span>
                </Button>
              </label>
            </div>

            {uploading && (
              <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
                <p className="text-sm text-blue-700">正在上传文件...</p>
              </div>
            )}

            {uploadedFiles.length > 0 && (
              <div className="mt-4 space-y-2">
                <h3 className="font-medium text-gray-900">已上传文件</h3>
                {uploadedFiles.map((file, idx) => (
                  <div key={idx} className="flex items-center gap-2 p-2 bg-green-50 border border-green-200 rounded-md">
                    <CheckCircle className="text-green-600" size={16} />
                    <span className="text-sm text-green-700">{file}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 批量导入 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">批量导入</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-6 bg-gray-50 border border-gray-200 rounded-lg">
                <FileText className="text-gray-400 mb-3" size={36} />
                <h3 className="font-medium text-gray-900 mb-2">Excel/CSV 批量导入</h3>
                <p className="text-sm text-gray-600 mb-4">
                  通过 Excel 或 CSV 文件批量导入发票数据，系统将自动进行AI审核
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Download size={16} className="mr-2" />
                    下载模板
                  </Button>
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    className="hidden"
                    id="batch-upload"
                  />
                  <label htmlFor="batch-upload">
                    <Button size="sm" asChild>
                      <span>
                        <Upload size={16} className="mr-2" />
                        导入文件
                      </span>
                    </Button>
                  </label>
                </div>
              </div>

              <div className="p-4 bg-blue-50 border border-blue-200 rounded-md">
                <h4 className="font-medium text-blue-900 mb-2">导入说明</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• 请确保文件格式正确，包含必填字段</li>
                  <li>• 发票代码、号码为必填项</li>
                  <li>• 金额、日期格式需符合要求</li>
                  <li>• 单次最多导入 1000 条数据</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default UploadPage
