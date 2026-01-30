import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Upload, FileText, CheckCircle, Edit2, Trash2, Save, ArrowRight, Scan, AlertTriangle, QrCode } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import type { Invoice, InvoiceType, InvoiceStatus } from '@/types'
import { useInvoiceStore } from '@/store/invoiceStore'
import { useAuthStore } from '@/store/authStore'
import { ocrService } from '@/services/ocrService'
import { matchExpenseCategory } from '@/services/expenseCategoryMatcher'
import { auditStreamerInvoice } from '@/services/streamerInvoiceAuditService'
import { auditInvoice } from '@/services/invoiceAuditEngine'
import { convertFileToImage } from '@/services/fileToImageConverter'
import { processQRCodeAndDownloadInvoice } from '@/services/qrCodeService'

interface OCRResult {
  id: string
  fileName: string
  imageUrl: string  // 转换后的图片URL（用于显示预览）
  fileUrl: string   // 原始文件URL（用于下载和查看）
  file: File  // 保存原始文件用于OCR识别
  status: 'pending' | 'recognizing' | 'success' | 'error'
  data?: {
    code: string
    number: string
    type: string
    issueDate: string
    amount: string
    taxAmount: string
    totalAmount: string
    purchaserName: string
    purchaserTaxId: string
    sellerName: string
    sellerTaxId: string
    category: string
    expenseCategory?: string
    confidence?: number
  }
  error?: string
}

// 日期格式转换函数：将中文日期转换为YYYY-MM-DD格式
const formatDateForDB = (dateStr: string): string => {
  if (!dateStr) return new Date().toISOString().split('T')[0]
  
  // 如果已经是YYYY-MM-DD格式，直接返回
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return dateStr
  }
  
  // 处理中文日期格式：2025年12月08日
  const chineseMatch = dateStr.match(/(\d{4})年(\d{1,2})月(\d{1,2})日/)
  if (chineseMatch) {
    const [, year, month, day] = chineseMatch
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
  }
  
  // 处理其他格式，尝试用Date解析
  try {
    const date = new Date(dateStr)
    if (!isNaN(date.getTime())) {
      return date.toISOString().split('T')[0]
    }
  } catch (error) {
    console.error('日期解析失败:', dateStr, error)
  }
  
  // 如果都失败，返回当前日期
  return new Date().toISOString().split('T')[0]
}

const UploadPage = () => {
  const navigate = useNavigate()
  const { addInvoice, addInvoices } = useInvoiceStore()
  const { user } = useAuthStore()
  const [uploading, setUploading] = useState(false)
  const [uploadMode, setUploadMode] = useState<'file' | 'qrcode'>('file')  // 上传方式：文件上传 or 二维码上传
  const [ocrResults, setOcrResults] = useState<OCRResult[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [submitSuccess, setSubmitSuccess] = useState<{ count: number; show: boolean }>({ count: 0, show: false })
  const [qrError, setQrError] = useState<string>('')  // 二维码识别错误信息

  // 调试：监控ocrResults变化
  useEffect(() => {
    console.log('🔄 ocrResults状态更新:', ocrResults)
  }, [ocrResults])

  // 处理单个二维码文件（供上传和粘贴共用）
  const handleQRCodeFromFile = useCallback(async (qrCodeFile: File) => {
    try {
      console.log('🔍 正在识别二维码:', qrCodeFile.name)
      
      // 清除之前的错误
      setQrError('')
      setUploading(true)
      
      // 识别二维码并下载发票
      const result = await processQRCodeAndDownloadInvoice(qrCodeFile)
      
      if (!result.success || !result.file) {
        const errorMsg = result.error || '未知错误'
        console.error('❌ 二维码识别失败:', errorMsg)
        setQrError(errorMsg)
        setUploading(false)
        return
      }
      
      // 清除错误，识别成功
      setQrError('')
      
      // 将下载的PDF文件转换为图片并添加到OCR队列
      const fileUrl = URL.createObjectURL(result.file)
      const imageUrl = await convertFileToImage(result.file)
      
      const newResult: OCRResult = {
        id: `${Date.now()}`,
        fileName: result.file.name,
        imageUrl: imageUrl,
        fileUrl: fileUrl,
        file: result.file,
        status: 'pending' as const,
      }
      
      setOcrResults(prev => [...prev, newResult])
      
      // 自动开始OCR识别
      setOcrResults(prev => prev.map(r => 
        r.id === newResult.id ? { ...r, status: 'recognizing' as const } : r
      ))
      
      try {
        console.log('🔍 开始OCR识别:', newResult.fileName)
        const ocrData = await performOCR(newResult.file)
        
        // 如果二维码中包含发票信息，用它来补充或替换OCR结果
        if (result.invoiceInfo) {
          if (result.invoiceInfo.code) ocrData.code = result.invoiceInfo.code
          if (result.invoiceInfo.number) ocrData.number = result.invoiceInfo.number
          if (result.invoiceInfo.amount) ocrData.amount = result.invoiceInfo.amount
        }
        
        setOcrResults(prev => prev.map(r => 
          r.id === newResult.id ? { ...r, status: 'success' as const, data: ocrData } : r
        ))
        
        console.log('✅ 通过二维码上传并识别成功')
      } catch (error: any) {
        console.error('❌ OCR识别失败:', error)
        setOcrResults(prev => prev.map(r => 
          r.id === newResult.id ? { ...r, status: 'error' as const, error: error.message || 'OCR识别失败' } : r
        ))
      }
      
    } catch (error: any) {
      console.error('❌ 二维码处理失败:', error)
      alert(`处理失败：${error.message}`)
    } finally {
      setUploading(false)
    }
  }, [])

  // 监听粘贴事件（二维码模式）
  useEffect(() => {
    const handlePaste = async (e: ClipboardEvent) => {
      // 只在二维码模式下处理粘贴
      if (uploadMode !== 'qrcode') return
      
      const items = e.clipboardData?.items
      if (!items) return

      // 查找图片项
      for (let i = 0; i < items.length; i++) {
        const item = items[i]
        if (item.type.indexOf('image') !== -1) {
          e.preventDefault()
          
          const blob = item.getAsFile()
          if (!blob) continue

          console.log('📋 检测到粘贴的图片:', blob.name || '未命名')
          
          // 创建带有合适文件名的File对象
          const fileName = `qrcode_${Date.now()}.png`
          const file = new File([blob], fileName, { type: blob.type })
          
          // 处理粘贴的二维码图片
          await handleQRCodeFromFile(file)
          break
        }
      }
    }

    // 添加粘贴事件监听
    document.addEventListener('paste', handlePaste)
    
    // 清理函数
    return () => {
      document.removeEventListener('paste', handlePaste)
    }
  }, [uploadMode, handleQRCodeFromFile])

  // 真实OCR识别函数（支持图片、PDF、OFD格式）
  const performOCR = async (file: File): Promise<OCRResult['data']> => {
    try {
      // 检查OCR服务是否已配置
      if (!ocrService.isConfigured()) {
        throw new Error('OCR服务未配置，请在.env文件中配置百度OCR API密钥')
      }

      // 调用OCR服务识别发票（自动处理图片、PDF、OFD格式）
      const result = await ocrService.recognizeInvoice(file)
      
      return {
        code: result.code,
        number: result.number,
        type: result.type,
        issueDate: result.issueDate,
        amount: result.amount,
        taxAmount: result.taxAmount,
        totalAmount: result.totalAmount,
        purchaserName: result.purchaserName,
        purchaserTaxId: result.purchaserTaxId,
        sellerName: result.sellerName,
        sellerTaxId: result.sellerTaxId,
        category: result.category,
        confidence: result.confidence
      }
    } catch (error: any) {
      console.error('OCR识别错误:', error)
      throw error
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    setUploading(true)
    
    // 创建待识别的文件列表，并将文件转换为图片
    const newResults: OCRResult[] = []
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      const fileUrl = URL.createObjectURL(file)
      
      // 将文件转换为图片（PDF/OFD会生成预览图）
      try {
        const imageUrl = await convertFileToImage(file)
        newResults.push({
          id: `${Date.now()}-${i}`,
          fileName: file.name,
          imageUrl: imageUrl,   // 转换后的图片URL
          fileUrl: fileUrl,     // 原始文件URL
          file: file,           // 保存原始文件
          status: 'pending' as const,
        })
      } catch (error) {
        console.error('文件转换失败:', error)
        // 如果转换失败，使用原始URL
        newResults.push({
          id: `${Date.now()}-${i}`,
          fileName: file.name,
          imageUrl: fileUrl,
          fileUrl: fileUrl,
          file: file,
          status: 'pending' as const,
        })
      }
    }
    
    setOcrResults([...ocrResults, ...newResults])
    setUploading(false)
    
    // 逐个进行OCR识别
    for (const result of newResults) {
      // 更新状态为识别中
      setOcrResults(prev => prev.map(r => 
        r.id === result.id ? { ...r, status: 'recognizing' as const } : r
      ))
      
      try {
        // 调用真实OCR识别
        console.log('🔍 开始识别文件:', result.fileName)
        const ocrData = await performOCR(result.file)
        console.log('✅ 识别完成，数据:', ocrData)
        
        // 自动匹配费用分类
        let expenseCategory = '-'
        if (ocrData.category) {
          try {
            console.log('🔍 正在查找费用分类匹配:', ocrData.category)
            const response = await api.expenseMapping.findByContent(ocrData.category)
            if (response.success && response.data && response.data.length > 0) {
              expenseCategory = response.data[0].expense_category
              console.log('✅ 找到匹配的费用分类:', expenseCategory)
            } else {
              console.log('⚠️ 未找到匹配的费用分类，显示为 -')
            }
          } catch (error) {
            console.error('❌ 查找费用分类失败:', error)
          }
        }
        
        // 将费用分类添加到OCR数据中
        const ocrDataWithExpense = {
          ...ocrData,
          expenseCategory: expenseCategory
        }
        
        setOcrResults(prev => {
          const updated = prev.map(r => 
            r.id === result.id ? { ...r, status: 'success' as const, data: ocrDataWithExpense } : r
          )
          console.log('📊 更新后的results:', updated)
          return updated
        })
        
        // 识别成功后自动进入编辑模式（仅当置信度低于0.9时）
        if (!ocrData.confidence || ocrData.confidence < 0.9) {
          console.log('⚠️ 置信度较低，进入编辑模式')
          setEditingId(result.id)
        } else {
          console.log('✅ 置信度高，可直接提交')
        }
      } catch (error: any) {
        console.error('❌ 识别失败:', error)
        const errorMsg = error.message || '识别失败，请重试'
        setOcrResults(prev => prev.map(r => 
          r.id === result.id ? { ...r, status: 'error' as const, error: errorMsg } : r
        ))
      }
    }
  }

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    const files = e.dataTransfer.files
    if (!files) return

    // 创建一个模拟的input change事件
    const input = document.createElement('input')
    input.type = 'file'
    input.files = files
    const event = { target: input } as React.ChangeEvent<HTMLInputElement>
    await handleFileUpload(event)
  }

  // 处理二维码上传（文件选择）
  const handleQRCodeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    // 依次处理每个二维码文件
    for (let i = 0; i < files.length; i++) {
      await handleQRCodeFromFile(files[i])
    }

    // 重置input
    e.target.value = ''
  }

  const handleDelete = (id: string) => {
    setOcrResults(prev => prev.filter(r => r.id !== id))
  }

  const handleEdit = (id: string, field: string, value: string) => {
    setOcrResults(prev => prev.map(r => 
      r.id === id && r.data ? { ...r, data: { ...r.data, [field]: value } } : r
    ))
  }

  const handleSubmitSingle = async (id: string) => {
    const result = ocrResults.find(r => r.id === id)
    if (!result || !result.data) return
    
    // 验证必填字段
    const requiredFields = [
      { field: 'number', label: '发票号码' },
      { field: 'amount', label: '金额' },
      { field: 'sellerName', label: '销方名称' },
      { field: 'sellerTaxId', label: '销方税号' },
    ]
    
    const emptyFields = requiredFields.filter(({ field }) => !result.data![field as keyof typeof result.data])
    
    if (emptyFields.length > 0) {
      alert(`请填写以下必填字段：\n${emptyFields.map(f => f.label).join('、')}`)
      return
    }
    
    try {
      // 构建发票数据
      const invoiceData: Omit<Invoice, 'id'> = {
        code: result.data.code,
        number: result.data.number,
        type: result.data.type as InvoiceType,
        issueDate: formatDateForDB(result.data.issueDate),  // 转换日期格式
        amount: parseFloat(result.data.amount),
        purchaserName: result.data.purchaserName,
        purchaserTaxId: result.data.purchaserTaxId,
        sellerName: result.data.sellerName,
        sellerTaxId: result.data.sellerTaxId,
        category: result.data.category,
        expenseCategory: result.data.expenseCategory && result.data.expenseCategory !== '-' ? result.data.expenseCategory : undefined,  // 使用已匹配的费用分类
        imageUrl: result.imageUrl,  // 转换后的图片URL（用于预览）
        fileName: result.fileName,  // 保存原始文件名
        fileUrl: result.fileUrl,    // 保存原始文件URL（用于下载和查看）
        status: 'pending_review' as InvoiceStatus,
        uploadUserId: user?.id || '1',
        uploadUserName: user?.username || '未知用户',
        uploadTime: new Date().toISOString().replace('T', ' ').substring(0, 19),
      }
      
      console.log('📤 正在保存发票到数据库...', invoiceData)
      
      // 添加到数据库
      await addInvoice(invoiceData)
      
      console.log('✅ 发票保存成功，状态：待初审')
      
      // 移除已提交的OCR结果
      setOcrResults(prev => prev.filter(r => r.id !== id))
      
      // 显示成功提示
      setSubmitSuccess({ count: 1, show: true })
      setTimeout(() => setSubmitSuccess({ count: 0, show: false }), 3000)
      
      alert('✅ 发票保存成功！')
    } catch (error) {
      console.error('❌ 保存发票失败:', error)
      alert(`保存失败：${error instanceof Error ? error.message : '未知错误'}`)
    }
  }

  const handleSubmitAll = async () => {
    const successResults = ocrResults.filter(r => r.status === 'success')
    if (successResults.length === 0) {
      alert('没有可提交的发票')
      return
    }
    
    try {
      // 批量构建发票数据
      const invoicesData: Omit<Invoice, 'id'>[] = successResults
        .filter(r => r.data)
        .map(result => ({
          code: result.data!.code,
          number: result.data!.number,
          type: result.data!.type as InvoiceType,
          issueDate: formatDateForDB(result.data!.issueDate),  // 转换日期格式
          amount: parseFloat(result.data!.amount),
          purchaserName: result.data!.purchaserName,
          purchaserTaxId: result.data!.purchaserTaxId,
          sellerName: result.data!.sellerName,
          sellerTaxId: result.data!.sellerTaxId,
          category: result.data!.category,
          expenseCategory: result.data!.expenseCategory && result.data!.expenseCategory !== '-' ? result.data!.expenseCategory : undefined,  // 使用已匹配的费用分类
          imageUrl: result.imageUrl,  // 转换后的图片URL（用于预览）
          fileName: result.fileName,  // 保存原始文件名
          fileUrl: result.fileUrl,    // 保存原始文件URL（用于下载和查看）
          status: 'pending_review' as InvoiceStatus,
          uploadUserId: user?.id || '1',
          uploadUserName: user?.username || '未知用户',
          uploadTime: new Date().toISOString().replace('T', ' ').substring(0, 19),
        }))
      
      console.log(`📤 正在批量保存 ${invoicesData.length} 张发票到数据库...`)
      
      // 批量添加到数据库
      await addInvoices(invoicesData)
      
      console.log(`✅ 批量保存成功，共 ${invoicesData.length} 张发票，状态：待初审`)
      
      // 移除已提交的OCR结果
      setOcrResults(prev => prev.filter(r => r.status !== 'success'))
      
      // 显示成功提示
      setSubmitSuccess({ count: invoicesData.length, show: true })
      setTimeout(() => setSubmitSuccess({ count: 0, show: false }), 3000)
      
      alert(`✅ 批量保存成功！共 ${invoicesData.length} 张发票`)
    } catch (error) {
      console.error('❌ 批量保存发票失败:', error)
      alert(`批量保存失败：${error instanceof Error ? error.message : '未知错误'}`)
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* 页面头部 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">发票上传与OCR识别</h1>
          <p className="text-gray-600 mt-1">上传发票文件，系统自动进行<strong className="text-blue-600">OCR智能识别</strong>提取发票信息（支持JPG/PNG/PDF/OFD格式）</p>
        </div>
        <div className="flex gap-2">
          {ocrResults.filter(r => r.status === 'success').length > 0 && (
            <Button onClick={handleSubmitAll}>
              <Save size={18} className="mr-2" />
              批量提交 ({ocrResults.filter(r => r.status === 'success').length})
            </Button>
          )}
          <Button variant="outline" onClick={() => navigate('/invoices')}>
            <ArrowRight size={18} className="mr-2" />
            查看发票列表
          </Button>
        </div>
      </div>

      {/* 成功提示 */}
      {submitSuccess.show && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle className="text-green-600" size={20} />
              <p className="text-green-800 font-medium">
                发票提交成功！已添加 {submitSuccess.count} 张发票到系统
              </p>
            </div>
            <Button size="sm" variant="outline" onClick={() => navigate('/invoices')}>
              <ArrowRight size={16} className="mr-1" />
              前往查看
            </Button>
          </div>
        </div>
      )}

      {/* 上传区域 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Scan size={20} />
              发票上传与OCR识别
            </CardTitle>
            {/* 上传方式切换 */}
            <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
              <button
                onClick={() => setUploadMode('file')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  uploadMode === 'file' 
                    ? 'bg-white text-blue-600 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Upload size={16} className="inline mr-1" />
                文件上传
              </button>
              <button
                onClick={() => setUploadMode('qrcode')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  uploadMode === 'qrcode' 
                    ? 'bg-white text-blue-600 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <QrCode size={16} className="inline mr-1" />
                二维码上传
              </button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* 文件上传模式 */}
          {uploadMode === 'file' && (
            <div
              className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-primary transition-colors cursor-pointer"
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
            >
              <Upload className="mx-auto text-gray-400 mb-4" size={48} />
              <p className="text-lg font-medium text-gray-700 mb-2">
                拖拽发票文件到此处或点击上传
              </p>
              <p className="text-sm text-gray-500 mb-4">
                支持 JPG, PNG, PDF, OFD 格式，单个文件不超过 10MB，支持多张批量上传
              </p>
              <input
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.pdf,.ofd"
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
              />
              <label 
                htmlFor="file-upload" 
                className="inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer transition-colors font-medium text-sm"
              >
                <Upload size={18} className="mr-2" />
                选择文件（支持多选）
              </label>
            </div>
          )}

          {/* 二维码上传模式 */}
          {uploadMode === 'qrcode' && (
            <div className="border-2 border-dashed border-blue-300 rounded-lg p-12 text-center bg-blue-50/50">
              <QrCode className="mx-auto text-blue-500 mb-4" size={48} />
              <p className="text-lg font-medium text-gray-700 mb-2">
                上传发票交付二维码
              </p>
              <p className="text-sm text-gray-500 mb-2">
                支持 JPG, PNG 格式的二维码图片，系统将自动识别并下载发票PDF
              </p>
              <p className="text-xs text-blue-600 mb-4 flex items-center justify-center gap-1">
                <span>💡</span>
                <span>可直接 <kbd className="px-2 py-0.5 bg-white border border-gray-300 rounded text-gray-700 font-mono text-xs">Ctrl+V</kbd> / <kbd className="px-2 py-0.5 bg-white border border-gray-300 rounded text-gray-700 font-mono text-xs">⌘+V</kbd> 粘贴二维码图片</span>
              </p>
              <input
                type="file"
                multiple
                accept=".jpg,.jpeg,.png"
                onChange={handleQRCodeUpload}
                className="hidden"
                id="qrcode-upload"
              />
              <label 
                htmlFor="qrcode-upload" 
                className="inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer transition-colors font-medium text-sm"
              >
                <QrCode size={18} className="mr-2" />
                选择二维码图片
              </label>
              <div className="mt-6 p-4 bg-white border border-blue-200 rounded-lg text-left">
                <h4 className="font-medium text-blue-900 mb-2 flex items-center gap-2">
                  <QrCode size={16} />
                  二维码识别说明
                </h4>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li>✓ 上传包含发票交付二维码的图片</li>
                  <li>✓ 支持粘贴剪贴板中的图片（Ctrl+V / ⌘+V）</li>
                  <li>✓ 系统自动识别二维码中的URL</li>
                  <li>✓ 自动下载发票PDF文件</li>
                  <li>✓ 自动进行OCR识别提取信息</li>
                </ul>
              </div>
            </div>
          )}

          {uploading && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
              <p className="text-sm text-blue-700">
                {uploadMode === 'file' ? '正在准备OCR识别...' : '正在识别二维码并下载发票...'}
              </p>
            </div>
          )}

          {/* 二维码识别错误提示 */}
          {qrError && uploadMode === 'qrcode' && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
              <div className="flex items-start gap-3">
                <AlertTriangle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
                <div className="flex-1">
                  <h4 className="font-medium text-red-900 mb-1">二维码识别失败</h4>
                  <p className="text-sm text-red-700 mb-3">{qrError}</p>
                  <div className="text-sm text-red-600">
                    <p className="font-medium mb-1">请尝试：</p>
                    <ul className="list-disc list-inside space-y-1 ml-2">
                      <li>确保图片清晰，二维码完整可见</li>
                      <li>使用较高分辨率的二维码图片</li>
                      <li>避免图片过度压缩或模糊</li>
                      <li>确认图片中确实包含发票交付二维码</li>
                      <li>如果是PDF格式的发票，请直接使用"文件上传"方式</li>
                    </ul>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-3 border-red-300 text-red-700 hover:bg-red-100"
                    onClick={() => setQrError('')}
                  >
                    关闭提示
                  </Button>
                </div>
              </div>
            </div>
          )}

          {uploadMode === 'file' && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
              <h4 className="font-medium text-blue-900 mb-2 flex items-center gap-2">
                <Scan size={16} />
                OCR智能识别说明
              </h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• <strong>支持格式</strong>：JPG、PNG图片，PDF文档，OFD数电发票</li>
                <li>• <strong>智能识别</strong>：自动提取发票代码、号码、金额、税号等关键信息</li>
                <li>• <strong>批量处理</strong>：支持单张或多张发票同时上传批量识别</li>
                <li>• <strong>人工校验</strong>：识别完成后请核对信息，可手动编辑修正</li>
                <li>• <strong>配置要求</strong>：需在.env文件中配置百度OCR API密钥</li>
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      {/* OCR识别结果列表 */}
      {ocrResults.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">OCR识别结果 ({ocrResults.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {ocrResults.map((result) => (
                <div key={result.id} className="border rounded-lg p-4">
                  <div className="flex gap-4">
                    {/* 发票文件预览 */}
                    <div className="flex-shrink-0">
                      <div className="w-32 h-32 border rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                        {result.imageUrl && (result.fileName.match(/\.(jpg|jpeg|png)$/i)) ? (
                          <img src={result.imageUrl} alt={result.fileName} className="w-full h-full object-cover" />
                        ) : (
                          <div className="flex flex-col items-center gap-2">
                            <FileText className={
                              result.fileName.match(/\.pdf$/i) ? "text-red-500" :
                              result.fileName.match(/\.ofd$/i) ? "text-blue-500" : "text-gray-400"
                            } size={40} />
                            <span className={`text-xs font-bold px-2 py-1 rounded ${
                              result.fileName.match(/\.pdf$/i) ? 'bg-red-100 text-red-600' :
                              result.fileName.match(/\.ofd$/i) ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'
                            }`}>
                              {result.fileName.match(/\.pdf$/i) ? 'PDF' : 
                               result.fileName.match(/\.ofd$/i) ? 'OFD' : 'FILE'}
                            </span>
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-2 text-center truncate w-32" title={result.fileName}>{result.fileName}</p>
                    </div>

                    {/* 识别信息 */}
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium text-gray-900">发票数据</h3>
                          <Badge variant={
                            result.status === 'success' ? 'success' :
                            result.status === 'recognizing' ? 'default' :
                            result.status === 'error' ? 'destructive' : 'secondary'
                          }>
                            {result.status === 'success' ? (editingId === result.id ? '编辑中' : '识别完成') :
                             result.status === 'recognizing' ? 'OCR识别中...' :
                             result.status === 'error' ? '识别失败' : '等待识别'}
                          </Badge>
                        </div>
                        <div className="flex gap-2">
                          {result.status === 'success' && editingId !== result.id && (
                            <Button size="sm" variant="outline" onClick={() => setEditingId(result.id)}>
                              <Edit2 size={14} className="mr-1" />
                              编辑
                            </Button>
                          )}
                          {editingId === result.id && (
                            <Button size="sm" variant="outline" onClick={() => setEditingId(null)}>
                              <CheckCircle size={14} className="mr-1" />
                              完成
                            </Button>
                          )}
                          {result.status === 'success' && (
                            <Button size="sm" onClick={() => handleSubmitSingle(result.id)}>
                              <Save size={14} className="mr-1" />
                              提交
                            </Button>
                          )}
                          <Button size="sm" variant="destructive" onClick={() => handleDelete(result.id)}>
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      </div>

                      {result.status === 'recognizing' && (
                        <div className="flex items-center gap-2 text-blue-600">
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent"></div>
                          <span className="text-sm">正在进行OCR识别，提取发票信息...</span>
                        </div>
                      )}

                      {result.status === 'error' && (
                        <div className="text-red-600 text-sm">
                          {result.error || '识别失败，请重新上传'}
                        </div>
                      )}

                      {result.status === 'success' && result.data && (
                        <>
                          {result.data.confidence && result.data.confidence >= 0.9 && (
                            <div className="mb-3 p-3 bg-green-50 border border-green-200 rounded-md">
                              <p className="text-sm text-green-800 flex items-center gap-2">
                                <CheckCircle size={16} />
                                <span>OCR识别完成（置信度: {((result.data.confidence || 0) * 100).toFixed(1)}%），请核对信息是否准确</span>
                              </p>
                            </div>
                          )}
                          {editingId === result.id && (!result.data.confidence || result.data.confidence < 0.9) && (
                            <div className="mb-3 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                              <p className="text-sm text-yellow-800 flex items-center gap-2">
                                <span className="text-lg">⚠️</span>
                                <span>OCR识别完成，但置信度较低（{((result.data.confidence || 0) * 100).toFixed(1)}%），请仔细核对并修正信息</span>
                              </p>
                            </div>
                          )}
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            <div>
                              <label className="text-xs text-gray-500">发票代码 <span className="text-red-500">*</span></label>
                              {editingId === result.id ? (
                                <Input 
                                  value={result.data.code} 
                                  onChange={(e) => handleEdit(result.id, 'code', e.target.value)}
                                  className="h-8 text-sm"
                                />
                              ) : (
                                <p className="text-sm font-medium">{result.data.code || '-'}</p>
                              )}
                            </div>
                            <div>
                              <label className="text-xs text-gray-500">发票号码 <span className="text-red-500">*</span></label>
                              {editingId === result.id ? (
                                <Input 
                                  value={result.data.number} 
                                  onChange={(e) => handleEdit(result.id, 'number', e.target.value)}
                                  className="h-8 text-sm"
                                />
                              ) : (
                                <p className="text-sm font-medium">{result.data.number}</p>
                              )}
                            </div>
                            <div>
                              <label className="text-xs text-gray-500">发票类型</label>
                              {editingId === result.id ? (
                                <Input 
                                  value={result.data.type} 
                                  onChange={(e) => handleEdit(result.id, 'type', e.target.value)}
                                  className="h-8 text-sm"
                                />
                              ) : (
                                <p className="text-sm font-medium">{result.data.type}</p>
                              )}
                            </div>
                            <div>
                              <label className="text-xs text-gray-500">开票日期</label>
                              {editingId === result.id ? (
                                <Input 
                                  type="date"
                                  value={result.data.issueDate} 
                                  onChange={(e) => handleEdit(result.id, 'issueDate', e.target.value)}
                                  className="h-8 text-sm"
                                />
                              ) : (
                                <p className="text-sm font-medium">{result.data.issueDate}</p>
                              )}
                            </div>
                            <div>
                              <label className="text-xs text-gray-500">金额 <span className="text-red-500">*</span></label>
                              {editingId === result.id ? (
                                <Input 
                                  value={result.data.amount} 
                                  onChange={(e) => handleEdit(result.id, 'amount', e.target.value)}
                                  className="h-8 text-sm"
                                />
                              ) : (
                                <p className="text-sm font-medium text-blue-600">¥{result.data.amount}</p>
                              )}
                            </div>
                            <div>
                              <label className="text-xs text-gray-500">税额</label>
                              {editingId === result.id ? (
                                <Input 
                                  value={result.data.taxAmount} 
                                  onChange={(e) => handleEdit(result.id, 'taxAmount', e.target.value)}
                                  className="h-8 text-sm"
                                />
                              ) : (
                                <p className="text-sm font-medium">¥{result.data.taxAmount}</p>
                              )}
                            </div>
                            <div>
                              <label className="text-xs text-gray-500">购方名称</label>
                              {editingId === result.id ? (
                                <Input 
                                  value={result.data.purchaserName} 
                                  onChange={(e) => handleEdit(result.id, 'purchaserName', e.target.value)}
                                  className="h-8 text-sm"
                                />
                              ) : (
                                <p className="text-sm font-medium">{result.data.purchaserName}</p>
                              )}
                            </div>
                            <div>
                              <label className="text-xs text-gray-500">购方税号</label>
                              {editingId === result.id ? (
                                <Input 
                                  value={result.data.purchaserTaxId} 
                                  onChange={(e) => handleEdit(result.id, 'purchaserTaxId', e.target.value)}
                                  className="h-8 text-sm"
                                />
                              ) : (
                                <p className="text-sm font-medium">{result.data.purchaserTaxId}</p>
                              )}
                            </div>
                            <div>
                              <label className="text-xs text-gray-500">销方名称 <span className="text-red-500">*</span></label>
                              {editingId === result.id ? (
                                <Input 
                                  value={result.data.sellerName} 
                                  onChange={(e) => handleEdit(result.id, 'sellerName', e.target.value)}
                                  className="h-8 text-sm"
                                />
                              ) : (
                                <p className="text-sm font-medium">{result.data.sellerName}</p>
                              )}
                            </div>
                            <div>
                              <label className="text-xs text-gray-500">销方税号 <span className="text-red-500">*</span></label>
                              {editingId === result.id ? (
                                <Input 
                                  value={result.data.sellerTaxId} 
                                  onChange={(e) => handleEdit(result.id, 'sellerTaxId', e.target.value)}
                                  className="h-8 text-sm"
                                />
                              ) : (
                                <p className="text-sm font-medium">{result.data.sellerTaxId}</p>
                              )}
                            </div>
                            <div className="col-span-2">
                              <label className="text-xs text-gray-500">项目名称</label>
                              {editingId === result.id ? (
                                <textarea
                                  value={result.data.category} 
                                  onChange={(e) => handleEdit(result.id, 'category', e.target.value)}
                                  className="w-full min-h-[60px] px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  placeholder="请输入项目名称"
                                  rows={3}
                                />
                              ) : (
                                <p className="text-sm font-medium whitespace-pre-wrap">{result.data.category}</p>
                              )}
                            </div>
                            <div>
                              <label className="text-xs text-gray-500">费用分类</label>
                              <p className="text-sm font-medium text-blue-600">
                                {result.data.expenseCategory || '-'}
                              </p>
                            </div>
                            <div>
                              <label className="text-xs text-gray-500">价税合计</label>
                              {editingId === result.id ? (
                                <Input 
                                  value={result.data.totalAmount} 
                                  onChange={(e) => handleEdit(result.id, 'totalAmount', e.target.value)}
                                  className="h-8 text-sm"
                                />
                              ) : (
                                <p className="text-sm font-medium text-green-600">¥{result.data.totalAmount}</p>
                              )}
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>
      )}
    </div>
  )
}

export default UploadPage
