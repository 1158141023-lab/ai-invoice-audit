/**
 * 费用归类映射数据初始化Hook
 * 在应用启动时从数据库加载数据
 */

import { useEffect } from 'react'
import { useExpenseMappingStore } from '@/store/expenseMappingStore'

export function useExpenseMappingInit() {
  const { loadMappings } = useExpenseMappingStore()

  useEffect(() => {
    // 从数据库加载费用归类映射数据
    loadMappings()
    console.log('✅ 开始从数据库加载费用归类映射数据')
  }, [])
}
