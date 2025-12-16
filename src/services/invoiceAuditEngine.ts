/**
 * 发票审核引擎
 * 根据配置的审核规则自动审核发票
 */

import type { Invoice, AuditRule, RuleCondition } from '@/types'
import { api } from '@/lib/api'

// 缓存审核规则数据（避免重复请求）
let auditRulesCache: AuditRule[] | null = null
let rulesTimestamp: number = 0

// 缓存风险企业数据（避免重复请求）
let riskEnterprisesCache: any[] | null = null
let cacheTimestamp: number = 0
const CACHE_DURATION = 5 * 60 * 1000 // 5分钟缓存

/**
 * 获取审核规则列表（带缓存）
 */
async function getAuditRules(): Promise<AuditRule[]> {
  const now = Date.now()
  
  // 如果缓存有效，直接返回
  if (auditRulesCache && (now - rulesTimestamp) < CACHE_DURATION) {
    return auditRulesCache
  }
  
  try {
    const response = await api.auditRules.list({ isActive: true })
    auditRulesCache = response.data || []
    rulesTimestamp = now
    return auditRulesCache
  } catch (error) {
    console.error('获取审核规则失败:', error)
    return auditRulesCache || []
  }
}

/**
 * 获取风险企业列表（带缓存）
 */
async function getRiskEnterprises(): Promise<any[]> {
  const now = Date.now()
  
  // 如果缓存有效，直接返回
  if (riskEnterprisesCache && (now - cacheTimestamp) < CACHE_DURATION) {
    return riskEnterprisesCache
  }
  
  try {
    const response = await api.riskEnterprises.list({ limit: 1000 })
    riskEnterprisesCache = response.data || []
    cacheTimestamp = now
    return riskEnterprisesCache
  } catch (error) {
    console.error('获取风险企业列表失败:', error)
    return riskEnterprisesCache || []
  }
}

/**
 * 检查企业是否在黑名单中
 */
async function isInBlacklist(sellerName: string, sellerTaxId?: string): Promise<boolean> {
  try {
    const enterprises = await getRiskEnterprises()
    
    // 只检查黑名单类型的企业
    const blacklist = enterprises.filter(e => e.list_type_code === 'BLACKLIST' && e.status === 'active')
    
    return blacklist.some(enterprise => {
      // 匹配企业名称
      if (sellerName && enterprise.enterprise_name === sellerName) {
        return true
      }
      // 匹配纳税人识别号
      if (sellerTaxId && (
        enterprise.unified_credit_code === sellerTaxId ||
        enterprise.taxpayer_id === sellerTaxId
      )) {
        return true
      }
      return false
    })
  } catch (error) {
    console.error('❌ 黑名单检查失败:', error)
    // 如果黑名单检查失败，默认不拒绝（避免误杀）
    return false
  }
}

export interface AuditEngineResult {
  passed: boolean  // 是否通过审核
  status: 'approved' | 'rejected' | 'pending_supplement'  // 审核状态
  matchedRuleIds: string[]  // 所有匹配到的规则ID
  triggeredRuleIds: string[]  // 触发的规则ID（导致拒绝或待补充）
  rejectionReasons: string[]  // 拒绝原因
  reviewer: '系统' | '财务 A'  // 审核人
}

/**
 * 审核单个发票
 */
export async function auditInvoice(invoice: Partial<Invoice>): Promise<AuditEngineResult> {
  const matchedRuleIds: string[] = []
  const triggeredRuleIds: string[] = []
  const rejectionReasons: string[] = []
  
  // 从API获取激活的审核规则
  const activeRules = await getAuditRules()
  
  for (const rule of activeRules) {
    // 检查规则条件是否匹配
    const isMatched = await checkRuleConditions(invoice, rule.conditions)
    
    if (isMatched) {
      matchedRuleIds.push(rule.id)
      
      // 根据规则类别判断审核结果
      if (rule.category === '高风险控制类' || rule.category === '合规性控制类') {
        // 高风险和合规性规则：触发即拒绝
        triggeredRuleIds.push(rule.id)
        rejectionReasons.push(rule.description)
      } else if (rule.category === '业务规则类') {
        // 业务规则：触发即待补充
        triggeredRuleIds.push(rule.id)
        rejectionReasons.push(`需补充：${rule.description}`)
      }
      // 其他规则类型只记录匹配，不影响审核结果
    }
  }
  
  // 判断审核结果
  let status: 'approved' | 'rejected' | 'pending_supplement' = 'approved'
  let passed = true
  
  if (triggeredRuleIds.length > 0) {
    // 检查是否有高风险或合规性规则被触发
    const hasHighRiskRule = triggeredRuleIds.some(ruleId => {
      const rule = auditRules.find(r => r.id === ruleId)
      return rule?.category === '高风险控制类' || rule?.category === '合规性控制类'
    })
    
    if (hasHighRiskRule) {
      status = 'rejected'
      passed = false
    } else {
      status = 'pending_supplement'
      passed = false
    }
  }
  
  return {
    passed,
    status,
    matchedRuleIds,
    triggeredRuleIds,
    rejectionReasons,
    reviewer: '系统'
  }
}

/**
 * 检查规则条件是否匹配
 */
async function checkRuleConditions(invoice: Partial<Invoice>, conditions: RuleCondition[]): Promise<boolean> {
  // 所有条件都必须满足（AND逻辑）
  for (const condition of conditions) {
    const result = await checkSingleCondition(invoice, condition)
    if (!result) return false
  }
  return true
}

/**
 * 检查单个条件
 */
async function checkSingleCondition(invoice: Partial<Invoice>, condition: RuleCondition): Promise<boolean> {
  const fieldValue = invoice[condition.field as keyof Invoice]
  
  // 特殊操作符：in_blacklist
  if (condition.operator === 'in_blacklist') {
    try {
      const sellerName = invoice.sellerName || ''
      const sellerTaxId = invoice.sellerTaxId || ''
      console.log('🔍 检查黑名单:', { sellerName, sellerTaxId })
      const result = await isInBlacklist(sellerName, sellerTaxId)
      console.log(result ? '❌ 在黑名单中！' : '✅ 不在黑名单中')
      return result
    } catch (error) {
      console.error('❌ in_blacklist操作符执行失败:', error)
      return false
    }
  }
  
  // 如果字段值为空，根据操作符判断
  if (fieldValue === undefined || fieldValue === null) {
    return condition.operator === 'notEquals' || condition.operator === 'notContains'
  }
  
  switch (condition.operator) {
    case 'equals':
      return String(fieldValue) === String(condition.value)
    
    case 'notEquals':
      return String(fieldValue) !== String(condition.value)
    
    case 'contains':
      // 支持多个关键词（用|分隔）
      const keywords = String(condition.value).split('|')
      return keywords.some(keyword => String(fieldValue).includes(keyword.trim()))
    
    case 'notContains':
      const notKeywords = String(condition.value).split('|')
      return !notKeywords.some(keyword => String(fieldValue).includes(keyword.trim()))
    
    case '>':
      return Number(fieldValue) > Number(condition.value)
    
    case '>=':
      return Number(fieldValue) >= Number(condition.value)
    
    case '<':
      return Number(fieldValue) < Number(condition.value)
    
    case '<=':
      return Number(fieldValue) <= Number(condition.value)
    
    case 'in':
      // 检查字段值是否在数组中
      const allowedValues = Array.isArray(condition.value) 
        ? condition.value 
        : String(condition.value).split(',').map(v => v.trim())
      return allowedValues.includes(String(fieldValue))
    
    case 'notIn':
      const forbiddenValues = Array.isArray(condition.value)
        ? condition.value
        : String(condition.value).split(',').map(v => v.trim())
      return !forbiddenValues.includes(String(fieldValue))
    
    default:
      console.warn(`未知的操作符: ${condition.operator}`)
      return false
  }
}

/**
 * 批量审核发票
 */
export async function auditInvoices(invoices: Partial<Invoice>[]): Promise<AuditEngineResult[]> {
  return Promise.all(invoices.map(invoice => auditInvoice(invoice)))
}
