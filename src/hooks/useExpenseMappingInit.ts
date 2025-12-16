/**
 * 费用归类映射数据初始化Hook
 * 在应用启动时自动加载初始数据
 */

import { useEffect } from 'react'
import { useExpenseMappingStore } from '@/store/expenseMappingStore'
import { initialExpenseMappings } from '@/data/expenseMappingData'

export function useExpenseMappingInit() {
  const { initMappings } = useExpenseMappingStore()

  useEffect(() => {
    // 初始化费用归类映射数据
    initMappings(initialExpenseMappings)
    console.log('✅ 费用归类映射数据已初始化，共', initialExpenseMappings.length, '条')
  }, [])
}
