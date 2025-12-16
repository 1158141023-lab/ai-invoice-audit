/**
 * 文件转图片服务
 * 将PDF、OFD等文件转换为图片格式，用于预览展示
 */

/**
 * 将PDF文件转换为图片
 * @param file PDF文件
 * @returns 图片的Base64 URL
 */
export async function convertPdfToImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    // 检查是否支持pdfjs
    if (typeof window === 'undefined') {
      reject(new Error('仅支持浏览器环境'))
      return
    }

    const fileReader = new FileReader()
    
    fileReader.onload = async function() {
      try {
        // 动态导入pdfjs-dist（如果可用）
        // 注意：这需要在项目中安装 pdfjs-dist
        // 暂时使用简单的方案：返回PDF图标或使用Canvas API
        
        // 简化方案：使用FileReader读取为DataURL
        const pdfUrl = URL.createObjectURL(file)
        
        // 创建一个canvas来生成占位图
        const canvas = document.createElement('canvas')
        canvas.width = 595  // A4纸的宽度（像素）
        canvas.height = 842 // A4纸的高度（像素）
        const ctx = canvas.getContext('2d')
        
        if (ctx) {
          // 绘制白色背景
          ctx.fillStyle = '#ffffff'
          ctx.fillRect(0, 0, canvas.width, canvas.height)
          
          // 绘制PDF图标和文字
          ctx.fillStyle = '#dc2626'
          ctx.font = 'bold 48px Arial'
          ctx.textAlign = 'center'
          ctx.fillText('PDF', canvas.width / 2, canvas.height / 2 - 50)
          
          ctx.fillStyle = '#666666'
          ctx.font = '20px Arial'
          ctx.fillText(file.name, canvas.width / 2, canvas.height / 2 + 20)
          ctx.fillText('请点击"查看原始文件"按钮查看完整PDF', canvas.width / 2, canvas.height / 2 + 60)
          
          // 转换为图片
          const imageUrl = canvas.toDataURL('image/png')
          resolve(imageUrl)
        } else {
          reject(new Error('无法创建Canvas上下文'))
        }
      } catch (error) {
        reject(error)
      }
    }
    
    fileReader.onerror = function() {
      reject(new Error('读取文件失败'))
    }
    
    fileReader.readAsArrayBuffer(file)
  })
}

/**
 * 将OFD文件转换为图片
 * @param file OFD文件
 * @returns 图片的Base64 URL
 */
export async function convertOfdToImage(file: File): Promise<string> {
  return new Promise((resolve) => {
    // OFD文件处理（暂时生成占位图）
    const canvas = document.createElement('canvas')
    canvas.width = 595
    canvas.height = 842
    const ctx = canvas.getContext('2d')
    
    if (ctx) {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      
      ctx.fillStyle = '#2563eb'
      ctx.font = 'bold 48px Arial'
      ctx.textAlign = 'center'
      ctx.fillText('OFD', canvas.width / 2, canvas.height / 2 - 50)
      
      ctx.fillStyle = '#666666'
      ctx.font = '20px Arial'
      ctx.fillText(file.name, canvas.width / 2, canvas.height / 2 + 20)
      ctx.fillText('请点击"查看原始文件"按钮查看完整文件', canvas.width / 2, canvas.height / 2 + 60)
      
      const imageUrl = canvas.toDataURL('image/png')
      resolve(imageUrl)
    }
  })
}

/**
 * 将文件转换为图片
 * 自动识别文件类型并转换
 * @param file 要转换的文件
 * @returns 图片URL（图片文件直接返回ObjectURL，PDF/OFD返回转换后的图片）
 */
export async function convertFileToImage(file: File): Promise<string> {
  const fileName = file.name.toLowerCase()
  
  // 如果是图片文件，直接返回ObjectURL
  if (fileName.match(/\.(jpg|jpeg|png|gif|bmp|webp)$/i)) {
    return URL.createObjectURL(file)
  }
  
  // 如果是PDF文件，转换为图片
  if (fileName.endsWith('.pdf')) {
    return await convertPdfToImage(file)
  }
  
  // 如果是OFD文件，转换为图片
  if (fileName.endsWith('.ofd')) {
    return await convertOfdToImage(file)
  }
  
  // 其他文件类型，返回通用占位图
  return URL.createObjectURL(file)
}
