import type { Invoice, InvoiceRejectionReason, TaxRegulation } from '@/types'
import { matchTaxRegulations, shouldRejectInvoice } from '@/data/taxRegulations'

/**
 * 互联网主播发票审核服务
 * 根据财税法规和购买方业务类型自动审核主播相关的进项发票
 */

/**
 * 识别购买方的业务类型
 * 核心逻辑：根据购买方名称判断其所属行业
 */
function getPurchaserBusinessType(purchaserName: string): 'live_streaming' | 'mcn' | 'media' | 'general' {
  const liveStreamingKeywords = ['直播', '主播', '网红']
  const mcnKeywords = ['MCN', '传媒', '文化', '娱乐']
  const mediaKeywords = ['广告', '营销', '传播', '影视']
  
  const name = purchaserName.toLowerCase()
  
  if (liveStreamingKeywords.some(kw => name.includes(kw.toLowerCase()))) {
    return 'live_streaming'
  }
  if (mcnKeywords.some(kw => name.includes(kw.toLowerCase()))) {
    return 'mcn'
  }
  if (mediaKeywords.some(kw => name.includes(kw.toLowerCase()))) {
    return 'media'
  }
  return 'general'
}

/**
 * 获取购买方类型标签
 */
function getPurchaserTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    'live_streaming': '直播',
    'mcn': 'MCN/传媒',
    'media': '媒体/广告',
    'general': '一般'
  }
  return labels[type] || '一般'
}

/**
 * 检测发票是否与互联网主播相关
 */
export function isStreamerRelatedInvoice(invoice: Invoice): boolean {
  const keywords = [
    '主播', '直播', '网红', '才艺', '表演', '娱乐',
    'MCN', '传媒', '文化', '艺人', '明星',
    '打赏', '礼物', '推广', '宣传', '带货'
  ]
  
  const searchText = [
    invoice.sellerName,
    invoice.category,
    invoice.expenseCategory || ''
  ].join(' ').toLowerCase()
  
  return keywords.some(keyword => searchText.includes(keyword.toLowerCase()))
}

/**
 * 审核互联网主播发票
 * 核心逻辑：根据购买方的业务类型判断销售方的支出是否合规
 */
export function auditStreamerInvoice(invoice: Invoice): {
  passed: boolean
  rejectionReason?: InvoiceRejectionReason
  matchedRegulations: TaxRegulation[]
  warnings?: string[]
} {
  // 1. 检查是否是主播相关发票
  if (!isStreamerRelatedInvoice(invoice)) {
    return {
      passed: true,
      matchedRegulations: [],
      warnings: []
    }
  }
  
  // 2. 识别购买方业务类型（核心判断依据）
  const purchaserType = getPurchaserBusinessType(invoice.purchaserName)
  console.log(`📊 购买方业务类型: ${invoice.purchaserName} → ${getPurchaserTypeLabel(purchaserType)}`)
  
  // 3. 根据购买方业务类型判断是否需要严格审核
  // 如果购买方是直播/MCN/传媒相关企业，主播支出属于正常业务范围
  const isRelatedBusiness = ['live_streaming', 'mcn', 'media'].includes(purchaserType)
  
  // 4. 匹配相关税法规定
  const result = shouldRejectInvoice({
    sellerName: invoice.sellerName,
    category: invoice.category,
    expenseCategory: invoice.expenseCategory,
    amount: invoice.amount
  })
  
  // 5. 如果应该拒绝，但需要考虑购买方业务类型
  if (result.shouldReject && result.regulations.length > 0) {
    const primaryRegulation = result.regulations[0]
    
    // 🔑 关键判断：如果购买方是相关业务企业，降低为警告而非拒绝
    if (isRelatedBusiness) {
      console.log(`✅ 购买方属于相关业务，主播支出属正常范围，降级为警告`)
      return {
        passed: true,
        matchedRegulations: result.regulations,
        warnings: [
          `⚠️ 购买方"${invoice.purchaserName}"属于${getPurchaserTypeLabel(purchaserType)}企业`,
          '⚠️ 该发票涉及主播相关支出，虽属正常业务范围，仍需核实：',
          '   - 业务真实性（是否有合作协议）',
          '   - 发票内容与实际业务是否相符',
          '   - 是否有充分的支持性材料',
          `⚠️ 匹配到 ${result.regulations.length} 项相关税法规定，请谨慎审核`
        ]
      }
    }
    
    // 🚫 如果购买方是非相关业务企业，则拒绝
    console.log(`❌ 购买方属于${getPurchaserTypeLabel(purchaserType)}企业，主播支出不符合业务范围`)
    const rejectionReason: InvoiceRejectionReason = {
      invoiceId: invoice.id,
      regulationId: primaryRegulation.id,
      regulationCode: primaryRegulation.code,
      regulationTitle: primaryRegulation.title,
      reason: generateRejectionReason(invoice, primaryRegulation, purchaserType),
      details: generateRejectionDetails(invoice, result.regulations, purchaserType),
      suggestedAction: generateSuggestedAction(invoice, primaryRegulation),
      createdAt: new Date().toISOString()
    }
    
    return {
      passed: false,
      rejectionReason,
      matchedRegulations: result.regulations,
      warnings: generateWarnings(invoice, result.regulations)
    }
  }
  
  // 6. 如果匹配到相关法规但不需要拒绝，给出警告
  if (result.regulations.length > 0) {
    const warningPrefix = isRelatedBusiness 
      ? `购买方"${invoice.purchaserName}"属于${getPurchaserTypeLabel(purchaserType)}企业，` 
      : ''
    
    return {
      passed: true,
      matchedRegulations: result.regulations,
      warnings: [
        `${warningPrefix}该发票涉及互联网主播相关业务，请注意审核业务真实性`,
        '请确保发票内容与实际业务相符',
        '建议补充相关合作协议、业务合同等支持性材料'
      ]
    }
  }
  
  return {
    passed: true,
    matchedRegulations: [],
    warnings: []
  }
}

/**
 * 生成拒绝原因
 */
function generateRejectionReason(invoice: Invoice, regulation: TaxRegulation, purchaserType: string): string {
  const reasons = [
    `购买方"${invoice.purchaserName}"属于${getPurchaserTypeLabel(purchaserType)}企业`,
    `该发票销售方"${invoice.sellerName}"涉及互联网主播业务`,
    `根据税法规定及购买方业务性质判断，此类支出不符合企业正常经营成本费用列支条件`,
    `参考法规：${regulation.code}《${regulation.title}》`
  ]
  
  return reasons.join('；')
}

/**
 * 生成详细说明
 */
function generateRejectionDetails(invoice: Invoice, regulations: TaxRegulation[], purchaserType: string): string {
  const details = [`【发票信息】
• 购买方：${invoice.purchaserName}（${getPurchaserTypeLabel(purchaserType)}企业）
• 销售方：${invoice.sellerName}
• 开票内容：${invoice.category}
• 费用分类：${invoice.expenseCategory || '未分类'}
• 金额：¥${invoice.amount.toFixed(2)}

【审核判断依据】
基于购买方业务类型分析，该企业不属于直播、MCN或传媒行业，购买主播相关服务不符合其正常业务范围。

【不符合入账规定的原因】`]
  
  regulations.forEach((reg, index) => {
    details.push(`
${index + 1}. 根据 ${reg.code}《${reg.title}》：
   ${reg.content}
   
   适用场景：${reg.applicableScenarios.join('、')}`)
  })
  
  details.push(`
【结论】
该发票涉及互联网主播相关业务，根据上述税法规定，不得作为企业正常经营成本费用列支，不符合税前扣除条件。建议退回并要求主播方提供符合规定的发票或调整业务模式。`)
  
  return details.join('\n')
}

/**
 * 生成建议操作
 */
function generateSuggestedAction(invoice: Invoice, regulation: TaxRegulation): string {
  const actions = [
    '1. 核实业务真实性，确认是否存在真实的业务合作关系',
    '2. 如确有业务往来，要求主播方通过正规企业主体（如MCN机构、工作室等）开具发票',
    '3. 补充提供合作协议、业务合同、服务成果等支持性材料',
    '4. 确保发票内容与实际业务相符，避免"咨询费"、"服务费"等模糊描述',
    '5. 对于个人劳务性质的支出，应按劳务报酬处理，不得作为成本费用入账'
  ]
  
  return actions.join('\n')
}

/**
 * 生成警告信息
 */
function generateWarnings(invoice: Invoice, regulations: TaxRegulation[]): string[] {
  const warnings = [
    `⚠️ 该发票涉及${regulations.length}项税法规定，需特别关注`,
    '⚠️ 请核实业务真实性和合规性',
    '⚠️ 建议要求提供补充材料（合同、协议等）'
  ]
  
  if (invoice.amount > 10000) {
    warnings.push('⚠️ 金额较大，建议加强审核')
  }
  
  return warnings
}

/**
 * 批量审核主播发票
 */
export function batchAuditStreamerInvoices(invoices: Invoice[]): {
  total: number
  passed: number
  rejected: number
  results: Array<{
    invoice: Invoice
    auditResult: ReturnType<typeof auditStreamerInvoice>
  }>
} {
  const results = invoices.map(invoice => ({
    invoice,
    auditResult: auditStreamerInvoice(invoice)
  }))
  
  const passed = results.filter(r => r.auditResult.passed).length
  const rejected = results.filter(r => !r.auditResult.passed).length
  
  return {
    total: invoices.length,
    passed,
    rejected,
    results
  }
}

export default {
  isStreamerRelatedInvoice,
  auditStreamerInvoice,
  batchAuditStreamerInvoices
}
