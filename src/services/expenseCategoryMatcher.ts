/**
 * 费用分类匹配服务
 * 根据发票内容（开票内容）自动匹配费用分类
 */

import { useExpenseMappingStore } from '@/store/expenseMappingStore'

// 费用归类映射关键词
const EXPENSE_CATEGORY_KEYWORDS: Record<string, string[]> = {
  '租赁费及物业管理费': ['租赁', '租金', '物业', '物业费', '物业管理', '房租', '场地租赁', '房屋租赁'],
  '咨询服务费': ['咨询', '顾问', '咨询服务', '管理咨询', '技术咨询', '法律咨询'],
  '主播颜值管理支出': ['美容', '美发', '化妆', '形象设计', '美甲', '护肤'],
  '主播所穿服饰饰品': ['服装', '服饰', '饰品', '首饰', '衣服', '鞋子', '包包'],
  '主播间装修支出': ['装修', '装饰', '背景墙', '灯光', '布景'],
  '主播技能提升': ['培训', '学习', '课程', '教育', '技能培训'],
  '直播必须硬件设备': ['电脑', '摄像头', '麦克风', '补光灯', '声卡', '显示器', '设备'],
  '直播办公家具用品': ['办公桌', '办公椅', '家具', '文件柜', '书架'],
  '直播办公场地支出': ['场地', '办公场地', '工位', '办公室'],
  '业务招待费': ['招待', '餐饮', '餐费', '酒水', '宴请', '接待'],
  '业务宣传费': ['宣传', '广告', '推广', '宣传册', '海报'],
  '投流支出': ['投流', '广告投放', '推广费', '流量', 'DOU+', '信息流'],
  '其他业务成本': ['其他', '杂费', '其它'],
  '萌宠主播相关支出': ['宠物', '猫粮', '狗粮', '宠物用品', '宠物食品'],
  '美食探店相关支出': ['美食', '探店', '餐厅', '小吃', '食材'],
  '差旅费': ['差旅', '交通', '机票', '火车票', '住宿', '酒店', '打车', '出租车', '高铁'],
  '办公费': ['办公用品', '办公', '文具', '纸张', '笔', '耗材', '打印'],
}

/**
 * 根据开票内容匹配费用分类
 * @param invoiceContent 发票开票内容
 * @returns 匹配到的费用分类，未匹配返回null
 */
export function matchExpenseCategory(invoiceContent: string): string | null {
  if (!invoiceContent || typeof invoiceContent !== 'string') {
    return null
  }

  const content = invoiceContent.toLowerCase().trim()
  
  // 1. 先尝试从费用归类映射Store中精确匹配
  const mappings = useExpenseMappingStore.getState().mappings
  const exactMatch = mappings.find(mapping => 
    mapping.isActive && 
    content.includes(mapping.invoiceContent.toLowerCase())
  )
  
  if (exactMatch) {
    console.log('✅ 费用分类匹配（精确）:', exactMatch.expenseCategory)
    return exactMatch.expenseCategory
  }

  // 2. 如果没有精确匹配，使用关键词模糊匹配
  for (const [category, keywords] of Object.entries(EXPENSE_CATEGORY_KEYWORDS)) {
    for (const keyword of keywords) {
      if (content.includes(keyword.toLowerCase())) {
        console.log(`✅ 费用分类匹配（关键词"${keyword}"）:`, category)
        return category
      }
    }
  }

  // 3. 没有匹配到任何分类
  console.log('⚠️ 未能匹配费用分类，开票内容:', invoiceContent)
  return null
}

/**
 * 批量匹配费用分类
 * @param invoices 发票列表
 * @returns 匹配结果
 */
export function batchMatchExpenseCategory(invoices: Array<{ category: string }>): Array<string | null> {
  return invoices.map(invoice => matchExpenseCategory(invoice.category))
}

/**
 * 获取所有可用的费用分类列表
 * @returns 费用分类数组
 */
export function getAvailableExpenseCategories(): string[] {
  return Object.keys(EXPENSE_CATEGORY_KEYWORDS)
}

/**
 * 添加自定义关键词映射
 * @param category 费用分类
 * @param keywords 关键词列表
 */
export function addCustomKeywords(category: string, keywords: string[]): void {
  if (EXPENSE_CATEGORY_KEYWORDS[category]) {
    EXPENSE_CATEGORY_KEYWORDS[category].push(...keywords)
  } else {
    EXPENSE_CATEGORY_KEYWORDS[category] = keywords
  }
}

/**
 * 获取匹配统计信息
 * @param invoices 发票列表
 * @returns 统计信息
 */
export function getMatchStatistics(invoices: Array<{ category: string; expenseCategory?: string }>): {
  total: number
  matched: number
  unmatched: number
  matchRate: number
  categoryDistribution: Record<string, number>
} {
  const total = invoices.length
  const matched = invoices.filter(inv => inv.expenseCategory).length
  const unmatched = total - matched
  const matchRate = total > 0 ? (matched / total) * 100 : 0

  const categoryDistribution: Record<string, number> = {}
  invoices.forEach(inv => {
    if (inv.expenseCategory) {
      categoryDistribution[inv.expenseCategory] = (categoryDistribution[inv.expenseCategory] || 0) + 1
    }
  })

  return {
    total,
    matched,
    unmatched,
    matchRate: parseFloat(matchRate.toFixed(2)),
    categoryDistribution,
  }
}
