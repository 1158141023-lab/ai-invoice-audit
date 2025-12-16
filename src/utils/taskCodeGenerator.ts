/**
 * 任务编号生成器
 * 格式：TC + YYYYMMDDHHMMSS + 随机数（3位）
 * 示例：TC20241204140530001
 */

/**
 * 生成任务编号
 * @returns 任务编号字符串
 */
export function generateTaskCode(): string {
  const now = new Date()
  
  // 格式化时间部分：YYYYMMDDHHMMSS
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hour = String(now.getHours()).padStart(2, '0')
  const minute = String(now.getMinutes()).padStart(2, '0')
  const second = String(now.getSeconds()).padStart(2, '0')
  
  // 生成3位随机数
  const random = String(Math.floor(Math.random() * 1000)).padStart(3, '0')
  
  // 组合：TC + 时间戳 + 随机数
  return `TC${year}${month}${day}${hour}${minute}${second}${random}`
}

/**
 * 解析任务编号获取创建时间
 * @param taskCode 任务编号
 * @returns Date对象或null
 */
export function parseTaskCode(taskCode: string): Date | null {
  if (!taskCode.startsWith('TC') || taskCode.length !== 20) {
    return null
  }
  
  try {
    const timestamp = taskCode.substring(2, 16)
    const year = parseInt(timestamp.substring(0, 4))
    const month = parseInt(timestamp.substring(4, 6)) - 1
    const day = parseInt(timestamp.substring(6, 8))
    const hour = parseInt(timestamp.substring(8, 10))
    const minute = parseInt(timestamp.substring(10, 12))
    const second = parseInt(timestamp.substring(12, 14))
    
    return new Date(year, month, day, hour, minute, second)
  } catch {
    return null
  }
}

/**
 * 验证任务编号格式是否正确
 * @param taskCode 任务编号
 * @returns 是否有效
 */
export function isValidTaskCode(taskCode: string): boolean {
  return /^TC\d{17}$/.test(taskCode)
}
