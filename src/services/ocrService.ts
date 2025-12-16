/**
 * OCR服务 - 发票识别
 * 支持多种OCR服务提供商
 */

export interface OCRConfig {
  provider: 'baidu' | 'aliyun' | 'tencent'
  apiKey?: string
  secretKey?: string
  accessKeyId?: string
  accessKeySecret?: string
}

export interface InvoiceOCRResult {
  code: string              // 发票代码
  number: string            // 发票号码
  type: string              // 发票类型
  issueDate: string         // 开票日期
  amount: string            // 金额
  taxAmount: string         // 税额
  totalAmount: string       // 价税合计
  purchaserName: string     // 购方名称
  purchaserTaxId: string    // 购方税号
  sellerName: string        // 销方名称
  sellerTaxId: string       // 销方税号
  category: string          // 开票内容
  checkCode?: string        // 校验码
  confidence?: number       // 识别置信度
}

/**
 * 百度AI - 增值税发票识别
 */
class BaiduOCRService {
  private apiKey: string
  private secretKey: string
  private accessToken: string = ''
  private tokenExpireTime: number = 0

  constructor(apiKey: string, secretKey: string) {
    this.apiKey = apiKey
    this.secretKey = secretKey
  }

  /**
   * 获取Access Token
   */
  private async getAccessToken(): Promise<string> {
    // 如果token未过期，直接返回
    if (this.accessToken && Date.now() < this.tokenExpireTime) {
      return this.accessToken
    }

    // 使用Vite代理路径解决CORS问题
    const url = `/baidu-oauth/token?grant_type=client_credentials&client_id=${this.apiKey}&client_secret=${this.secretKey}`
    
    try {
      const response = await fetch(url, { method: 'POST' })
      
      if (!response.ok) {
        const errorText = await response.text()
        console.error('HTTP错误:', response.status, errorText)
        throw new Error(`API请求失败 (${response.status}): ${errorText}`)
      }
      
      const data = await response.json()
      
      if (data.access_token) {
        this.accessToken = data.access_token
        // token有效期30天，提前1小时过期
        this.tokenExpireTime = Date.now() + (data.expires_in - 3600) * 1000
        console.log('✅ Access Token获取成功')
        return this.accessToken
      } else {
        console.error('❌ Token响应错误:', data)
        throw new Error('获取Access Token失败: ' + (data.error_description || JSON.stringify(data)))
      }
    } catch (error: any) {
      console.error('❌ 获取Access Token错误:', error)
      if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
        throw new Error('网络连接失败，请检查网络设置或代理配置')
      }
      throw new Error(error.message || '无法连接到百度OCR服务，请检查API密钥配置')
    }
  }

  /**
   * 识别增值税发票（支持图片、PDF、OFD格式）
   */
  async recognizeInvoice(file: File): Promise<InvoiceOCRResult> {
    const token = await this.getAccessToken()
    // 使用Vite代理路径解决CORS问题
    const url = `/baidu-ocr/vat_invoice?access_token=${token}`
    
    const formData = new URLSearchParams()
    
    // 根据文件类型选择不同的参数
    const fileType = file.type.toLowerCase()
    const fileName = file.name.toLowerCase()
    
    if (fileType === 'application/pdf' || fileName.endsWith('.pdf')) {
      // PDF格式
      const base64Pdf = await this.fileToBase64(file)
      formData.append('pdf_file', base64Pdf)
      formData.append('pdf_file_num', '1') // 识别第一页
    } else if (fileName.endsWith('.ofd')) {
      // OFD格式（数电发票格式）
      const base64Ofd = await this.fileToBase64(file)
      formData.append('ofd_file', base64Ofd)
    } else {
      // 图片格式
      const base64Image = await this.fileToBase64(file)
      formData.append('image', base64Image)
    }
    
    formData.append('detect_direction', 'true')
    formData.append('accuracy', 'high')
    
    try {
      console.log('📤 发送OCR识别请求...')
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: formData.toString()
      })
      
      if (!response.ok) {
        const errorText = await response.text()
        console.error('❌ OCR请求失败:', response.status, errorText)
        throw new Error(`OCR请求失败 (${response.status})`)
      }
      
      const data = await response.json()
      
      if (data.error_code) {
        console.error('❌ OCR识别错误:', data)
        const errorMsg = data.error_msg || '未知错误'
        throw new Error(`识别失败 (${data.error_code}): ${errorMsg}`)
      }
      
      console.log('✅ OCR识别成功')
      console.log('📋 原始OCR数据:', data)
      
      // 显示所有字段名称以便调试
      if (data.words_result) {
        const fieldNames = Object.keys(data.words_result)
        console.log('🔑 OCR返回的所有字段名称:', fieldNames)
        
        // 查看前3个字段的完整结构
        console.log('🔬 前3个字段的完整对象结构:')
        fieldNames.slice(0, 3).forEach(key => {
          console.log(`  ${key}:`, data.words_result[key])
        })
        
        console.log('📊 所有字段详细内容:')
        console.table(
          Object.entries(data.words_result).map(([key, value]: [string, any]) => ({
            字段名: key,
            值: value?.words || value || '',
            类型: typeof value,
            有words: value?.hasOwnProperty('words') ? 'Y' : 'N'
          }))
        )
      }
      
      const result = this.parseBaiduResult(data)
      console.log('📝 解析后的结果:', result)
      
      return result
    } catch (error: any) {
      console.error('❌ OCR识别错误:', error)
      if (error.message.includes('Failed to fetch')) {
        throw new Error('网络连接失败，请检查网络连接')
      }
      throw error
    }
  }

  /**
   * 解析百度OCR返回结果（支持英文、中文字段名，以及OFD数电发票）
   */
  private parseBaiduResult(data: any): InvoiceOCRResult {
    console.log('🔍 开始解析百度OCR结果...')
    
    // 获取识别的字段结果
    const words = data.words_result || {}
    console.log('📋 OCR识别到的字段列表:', Object.keys(words))
    console.log('💡 提示：可在控制台输入 window.__lastOCRData 查看完整OCR响应数据')
    
    // 保存最后一次OCR数据用于调试
    ;(window as any).__lastOCRData = data
    
    // 提取金额数字（去除逗号和¥符号）
    const parseAmount = (amountStr: string): string => {
      if (!amountStr) return ''
      return amountStr.replace(/[¥,￥]/g, '').trim()
    }
    
    // 获取字段值的辅助函数（支持多种可能的字段名）
    // 同时支持图片格式 {words: "值"} 和 OFD格式的直接字符串/数组
    const getField = (fieldName: string, ...possibleKeys: string[]): string => {
      for (const key of possibleKeys) {
        const value = words[key]
        
        // 如果字段存在
        if (value !== undefined && value !== null) {
          // 情况1: 对象格式 {words: "值"} - 用于图片
          if (typeof value === 'object' && value.words) {
            console.log(`✅ ${fieldName}: 找到字段 "${key}" = "${value.words}" (对象格式)`)
            return value.words
          }
          
          // 情况2: 直接是字符串 - 用于OFD
          if (typeof value === 'string' && value.trim() !== '') {
            console.log(`✅ ${fieldName}: 找到字段 "${key}" = "${value}" (字符串格式)`)
            return value
          }
          
          // 情况3: 数组格式 - 用于OFD，取第一个非空元素
          if (Array.isArray(value) && value.length > 0) {
            const firstValue = value[0]
            if (typeof firstValue === 'string' && firstValue.trim() !== '') {
              console.log(`✅ ${fieldName}: 找到字段 "${key}" = "${firstValue}" (数组格式)`)
              return firstValue
            }
            if (typeof firstValue === 'object' && firstValue?.words) {
              console.log(`✅ ${fieldName}: 找到字段 "${key}" = "${firstValue.words}" (数组对象格式)`)
              return firstValue.words
            }
          }
        }
      }
      console.log(`❌ ${fieldName}: 未找到任何匹配字段，尝试过:`, possibleKeys)
      return ''
    }
    
    return {
      // 发票代码
      code: getField('发票代码', 'InvoiceCode', '发票代码'),
      
      // 发票号码
      number: getField('发票号码', 'InvoiceNum', 'InvoiceNumConfirm', '发票号码'),
      
      // 发票类型
      type: getField('发票类型', 'InvoiceType', 'InvoiceTypeOrg', '发票类型') || '增值税电子普通发票',
      
      // 开票日期
      issueDate: getField('开票日期', 'InvoiceDate', '开票日期'),
      
      // 金额（不含税）- 注意百度API返回的是拼写错误的 AmountInFiguers
      amount: parseAmount(
        getField('金额', 'AmountInFiguers', 'AmountInFigures', 'CommodityAmount', '金额')
      ),
      
      // 税额
      taxAmount: parseAmount(
        getField('税额', 'TotalTax', 'CommodityTax', '税额')
      ),
      
      // 价税合计
      totalAmount: parseAmount(
        getField('价税合计', 'TotalAmount', 'AmountInWords', '价税合计')
      ),
      
      // 购方名称
      purchaserName: getField('购方名称', 'PurchaserName', '购买方名称'),
      
      // 购方税号
      purchaserTaxId: getField('购方税号', 'PurchaserRegisterNum', '购买方纳税人识别号'),
      
      // 销方名称
      sellerName: getField('销方名称', 'SellerName', '销售方名称'),
      
      // 销方税号
      sellerTaxId: getField('销方税号', 'SellerRegisterNum', '销售方纳税人识别号'),
      
      // 开票内容/货物或应税劳务名称 - 完整记录所有商品
      category: (() => {
        console.log('🔍 开始解析开票内容...')
        
        // 尝试多个可能的字段名
        const possibleFields = [
          'CommodityName',           // 商品名称
          'Commodity',               // 商品
          'GoodsName',              // 货物名称
          'ServiceType',            // 服务类型
          '货物或应税劳务、服务名称',
          '项目名称',
          '货物或劳务名称'
        ]
        
        // 遍历可能的字段
        for (const fieldName of possibleFields) {
          const fieldValue = words[fieldName]
          
          if (!fieldValue) continue
          
          console.log(`🔍 检查字段 "${fieldName}":`, typeof fieldValue, Array.isArray(fieldValue) ? `数组长度${fieldValue.length}` : '')
          
          // 处理数组格式
          if (Array.isArray(fieldValue) && fieldValue.length > 0) {
            console.log(`   数组内容:`, fieldValue)
            console.log(`   数组第一个元素类型:`, typeof fieldValue[0])
            if (fieldValue[0]) {
              console.log(`   数组第一个元素:`, fieldValue[0])
              console.log(`   是否有words属性:`, fieldValue[0]?.word || fieldValue[0]?.words)
            }
            
            const items = fieldValue
              .map((item, index) => {
                let result = ''
                console.log(`   [${index}] 处理元素:`, typeof item, item)
                
                if (typeof item === 'string' && item.trim()) {
                  result = item.trim()
                  console.log(`   [${index}] 字符串: "${result}"`)
                } else if (typeof item === 'object' && item !== null) {
                  // 尝试多种可能的属性名
                  if (item.words) {
                    result = String(item.words).trim()
                    console.log(`   [${index}] 对象.words: "${result}"`)
                  } else if (item.word) {
                    result = String(item.word).trim()
                    console.log(`   [${index}] 对象.word: "${result}"`)
                  } else {
                    console.log(`   [${index}] 对象无words/word属性，所有属性:`, Object.keys(item))
                  }
                }
                return result
              })
              .filter(Boolean)
            
            if (items.length > 0) {
              const fullContent = items.join('、')
              console.log(`✅ 开票内容解析成功: 从字段"${fieldName}"提取${items.length}个项目`)
              console.log(`   完整内容: "${fullContent}"`)
              return fullContent
            }
          }
          
          // 处理对象格式 {words: "值"}
          if (typeof fieldValue === 'object' && fieldValue.words) {
            const content = String(fieldValue.words).trim()
            if (content) {
              console.log(`✅ 开票内容解析成功: 从字段"${fieldName}"提取 "${content}" (对象格式)`)
              return content
            }
          }
          
          // 处理字符串格式
          if (typeof fieldValue === 'string') {
            const content = fieldValue.trim()
            if (content) {
              console.log(`✅ 开票内容解析成功: 从字段"${fieldName}"提取 "${content}" (字符串格式)`)
              return content
            }
          }
        }
        
        console.log('❌ 开票内容解析失败: 未找到有效的字段')
        console.log('   可用字段列表:', Object.keys(words).filter(key => 
          key.toLowerCase().includes('commodity') || 
          key.toLowerCase().includes('goods') || 
          key.toLowerCase().includes('service') ||
          key.includes('名称')
        ))
        
        return '未识别'
      })(),
      
      // 校验码
      checkCode: getField('校验码', 'CheckCode', 'Password', '校验码'),
      
      // 置信度
      confidence: data.words_result_num && data.words_result_num > 0 ? 0.95 : 0
    }
  }

  /**
   * 文件转Base64
   */
  private fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1]
        resolve(base64)
      }
      reader.onerror = (error) => reject(error)
    })
  }
}

/**
 * OCR服务管理器
 */
class OCRServiceManager {
  private config: OCRConfig | null = null
  private service: BaiduOCRService | null = null

  /**
   * 配置OCR服务
   */
  configure(config: OCRConfig) {
    this.config = config
    
    if (config.provider === 'baidu' && config.apiKey && config.secretKey) {
      this.service = new BaiduOCRService(config.apiKey, config.secretKey)
    }
    // 可以在这里添加其他服务提供商
  }

  /**
   * 识别发票（支持图片、PDF、OFD格式）
   */
  async recognizeInvoice(file: File): Promise<InvoiceOCRResult> {
    if (!this.service) {
      throw new Error('OCR服务未配置，请先调用configure方法')
    }

    // 验证文件类型
    const fileName = file.name.toLowerCase()
    const fileType = file.type.toLowerCase()
    
    const validImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/bmp']
    const isPdf = fileType === 'application/pdf' || fileName.endsWith('.pdf')
    const isOfd = fileName.endsWith('.ofd')
    const isImage = validImageTypes.includes(fileType) || 
                    fileName.match(/\.(jpg|jpeg|png|bmp)$/i)
    
    if (!isImage && !isPdf && !isOfd) {
      throw new Error('不支持的文件格式，请上传JPG、PNG、PDF或OFD文件')
    }

    // 验证文件大小
    const maxSize = isPdf || isOfd ? 10 * 1024 * 1024 : 4 * 1024 * 1024 // PDF/OFD: 10MB, 图片: 4MB
    if (file.size > maxSize) {
      const limit = isPdf || isOfd ? '10MB' : '4MB'
      throw new Error(`文件大小超过限制（最大${limit}）`)
    }

    return await this.service.recognizeInvoice(file)
  }

  /**
   * 检查服务是否已配置
   */
  isConfigured(): boolean {
    return this.service !== null
  }

  /**
   * 获取当前配置
   */
  getConfig(): OCRConfig | null {
    return this.config
  }
}

// 导出单例
export const ocrService = new OCRServiceManager()

// 默认配置（使用环境变量）
const defaultConfig: OCRConfig = {
  provider: 'baidu',
  apiKey: import.meta.env.VITE_BAIDU_OCR_API_KEY || '',
  secretKey: import.meta.env.VITE_BAIDU_OCR_SECRET_KEY || ''
}

// 如果环境变量中有配置，自动初始化
if (defaultConfig.apiKey && defaultConfig.secretKey) {
  ocrService.configure(defaultConfig)
}
