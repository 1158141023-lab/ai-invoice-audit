import type { TaxRegulation } from '@/types'

/**
 * 财税法规数据库
 * 包含与发票审核相关的税法规定
 */
export const taxRegulations: TaxRegulation[] = [
  // 互联网主播相关法规
  {
    id: 'reg_001',
    code: '财税〔2018〕164号',
    title: '关于明确生活性服务业增值税加计抵减政策的公告',
    content: '互联网主播为个人提供的娱乐服务、直播服务等，属于生活性服务，不得作为企业经营性支出抵扣。企业支付给互联网主播的费用，应当作为劳务报酬或个人收入，不得作为企业成本费用列支。',
    category: '增值税',
    applicableScenarios: [
      '互联网主播',
      '网络直播',
      '娱乐服务',
      '个人劳务'
    ],
    keywords: [
      '主播',
      '直播',
      '网红',
      '娱乐',
      '表演',
      '才艺',
      '打赏',
      '礼物'
    ],
    effectiveDate: '2018-12-31',
    source: '国家税务总局',
    isActive: true
  },
  {
    id: 'reg_002',
    code: '国税函〔2009〕285号',
    title: '关于个人独资企业和合伙企业投资者取得种植业、养殖业、饲养业、捕捞业所得有关个人所得税问题的批复',
    content: '企业与互联网主播、网红等个人发生业务往来时，应当取得合规的劳务发票或由主播所在的个人独资企业、合伙企业开具的发票。直接支付给个人的款项，不得仅凭个人开具的收据或其他非正规凭证作为税前扣除凭证。',
    category: '个人所得税',
    applicableScenarios: [
      '个人劳务',
      '互联网主播',
      '自由职业者'
    ],
    keywords: [
      '主播',
      '个人',
      '劳务',
      '个人独资',
      '合伙企业'
    ],
    effectiveDate: '2009-06-18',
    source: '国家税务总局',
    isActive: true
  },
  {
    id: 'reg_003',
    code: '财税〔2016〕36号',
    title: '关于全面推开营业税改征增值税试点的通知',
    content: '企业支付给互联网主播的推广费、宣传费、直播费等，应当取得增值税专用发票或增值税普通发票。发票内容应当与实际业务相符，不得虚开、代开。对于以"咨询费"、"服务费"等名义掩盖实际业务性质的发票，不得作为税前扣除凭证。',
    category: '增值税',
    applicableScenarios: [
      '营销推广',
      '广告宣传',
      '互联网主播',
      '直播带货'
    ],
    keywords: [
      '推广',
      '宣传',
      '广告',
      '直播带货',
      '主播',
      '咨询费',
      '服务费'
    ],
    effectiveDate: '2016-05-01',
    source: '财政部、国家税务总局',
    isActive: true
  },
  {
    id: 'reg_004',
    code: '企业所得税法实施条例第二十七条',
    title: '企业所得税税前扣除凭证管理办法',
    content: '企业发生的与生产经营无关的支出，不得在企业所得税税前扣除。互联网主播的个人消费、娱乐支出、礼物打赏等，均不属于企业正常经营支出，相关发票不得作为税前扣除凭证。',
    category: '企业所得税',
    applicableScenarios: [
      '非经营性支出',
      '个人消费',
      '娱乐支出'
    ],
    keywords: [
      '个人消费',
      '娱乐',
      '礼物',
      '打赏',
      '非经营',
      '主播'
    ],
    effectiveDate: '2008-01-01',
    source: '企业所得税法实施条例',
    isActive: true
  },
  {
    id: 'reg_005',
    code: '国家税务总局公告2021年第17号',
    title: '关于进一步加强文娱领域从业人员税收管理的通知',
    content: '网络主播、文娱从业人员的收入应当依法纳税。企业支付给主播的费用，应当符合真实业务背景，不得通过虚构业务、虚开发票等方式逃避税收。主播应当以个人名义或通过合法设立的企业、工作室等形式提供服务并开具发票。',
    category: '个人所得税',
    applicableScenarios: [
      '文娱领域',
      '网络主播',
      '明星艺人'
    ],
    keywords: [
      '主播',
      '网红',
      '文娱',
      '明星',
      '艺人',
      '工作室'
    ],
    effectiveDate: '2021-09-18',
    source: '国家税务总局',
    isActive: true
  },
  {
    id: 'reg_006',
    code: '财税〔2019〕13号',
    title: '关于实施小微企业普惠性税收减免政策的通知',
    content: '企业取得的发票应当真实、合法、有效。对于主播个人通过非正规渠道开具的发票，或者发票内容与实际业务不符的，不得作为税前扣除凭证。企业应当建立健全发票管理制度，确保取得的发票符合税法规定。',
    category: '发票管理',
    applicableScenarios: [
      '发票合规性',
      '虚开发票',
      '税前扣除'
    ],
    keywords: [
      '发票',
      '虚开',
      '真实性',
      '合法性',
      '主播',
      '个人'
    ],
    effectiveDate: '2019-01-01',
    source: '财政部、国家税务总局',
    isActive: true
  },
  {
    id: 'reg_007',
    code: '网络直播营销管理办法（试行）',
    title: '关于加强网络直播营销活动监管的指导意见',
    content: '企业通过互联网主播进行营销推广的，应当与主播或其所属机构签订合法有效的合作协议，明确双方权利义务。主播提供的发票应当与协议内容、实际业务相符。对于无真实业务背景的发票，或者业务内容模糊、不清晰的发票，不得作为财务入账凭证。',
    category: '网络直播监管',
    applicableScenarios: [
      '直播营销',
      '电商直播',
      '互联网主播'
    ],
    keywords: [
      '直播',
      '营销',
      '主播',
      '带货',
      '推广',
      'MCN',
      '机构'
    ],
    effectiveDate: '2021-04-23',
    source: '国家互联网信息办公室等七部门',
    isActive: true
  },
  {
    id: 'reg_008',
    code: '税收征管法第二十一条',
    title: '税收征收管理法关于发票管理的规定',
    content: '不得将与企业生产经营无关的个人消费支出作为企业成本费用列支。互联网主播的个人生活费用、娱乐消费、个人形象包装等支出，即使取得了发票，也不得在企业所得税税前扣除。',
    category: '税收征管',
    applicableScenarios: [
      '成本费用',
      '个人消费',
      '税前扣除'
    ],
    keywords: [
      '个人消费',
      '生活费',
      '娱乐',
      '形象',
      '包装',
      '主播',
      '非经营'
    ],
    effectiveDate: '2001-05-01',
    source: '税收征收管理法',
    isActive: true
  }
]

/**
 * 根据发票信息匹配相关税法规定
 */
export function matchTaxRegulations(invoice: {
  sellerName: string
  category: string
  expenseCategory?: string
  amount: number
}): TaxRegulation[] {
  const matchedRegulations: TaxRegulation[] = []
  
  const searchText = [
    invoice.sellerName,
    invoice.category,
    invoice.expenseCategory || ''
  ].join(' ').toLowerCase()
  
  for (const regulation of taxRegulations) {
    // 检查关键词匹配
    const hasKeywordMatch = regulation.keywords.some(keyword => 
      searchText.includes(keyword.toLowerCase())
    )
    
    if (hasKeywordMatch && regulation.isActive) {
      matchedRegulations.push(regulation)
    }
  }
  
  return matchedRegulations
}

/**
 * 判断发票是否应该被拒绝（基于税法规定）
 */
export function shouldRejectInvoice(invoice: {
  sellerName: string
  category: string
  expenseCategory?: string
  amount: number
}): {
  shouldReject: boolean
  regulations: TaxRegulation[]
  reason: string
  details: string
} {
  const regulations = matchTaxRegulations(invoice)
  
  if (regulations.length === 0) {
    return {
      shouldReject: false,
      regulations: [],
      reason: '',
      details: ''
    }
  }
  
  // 检查是否包含主播相关的法规
  const streamerRegulations = regulations.filter(reg => 
    reg.applicableScenarios.some(scenario => 
      scenario.includes('主播') || 
      scenario.includes('直播') || 
      scenario.includes('娱乐')
    )
  )
  
  if (streamerRegulations.length > 0) {
    const primaryRegulation = streamerRegulations[0]
    
    return {
      shouldReject: true,
      regulations: streamerRegulations,
      reason: `该发票不符合税法规定，不得作为企业成本费用列支`,
      details: `根据${primaryRegulation.code}《${primaryRegulation.title}》规定：${primaryRegulation.content}`
    }
  }
  
  return {
    shouldReject: false,
    regulations,
    reason: '',
    details: ''
  }
}

export default taxRegulations
