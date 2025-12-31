import db from '../config/database.js';

// 修复文件名编码问题：将Latin1编码的文件名转换为UTF-8
function fixFilename(filename) {
  try {
    // 将Latin1编码的字符串转换为Buffer，然后用UTF-8解码
    return Buffer.from(filename, 'latin1').toString('utf8');
  } catch (error) {
    console.error('文件名编码转换失败:', error);
    return filename;
  }
}

async function fixExistingMaterials() {
  try {
    console.log('开始修复已存在的乱码文件名...\n');
    
    // 查询所有材料
    const [materials] = await db.query('SELECT id, name FROM materials');
    
    let fixedCount = 0;
    
    for (const material of materials) {
      const originalName = material.name;
      
      // 检查是否包含乱码字符（通常是Latin1编码的UTF-8字节）
      // 如果文件名包含类似 å³å¨ 这样的字符，说明是乱码
      const hasGarbledChars = /[Ã¤Â¸Å½Ã¥Â¨Ã¦Â¿Ã§Â¤Ã¨Â©Ã©ÂªÃ«Â¬Ã­Â®Ã¯Â°]/i.test(originalName);
      
      if (hasGarbledChars) {
        // 尝试修复编码
        const fixedName = fixFilename(originalName);
        
        console.log(`修复文件名 (ID: ${material.id}):`);
        console.log(`  原始: ${originalName}`);
        console.log(`  修复后: ${fixedName}`);
        
        // 更新数据库
        await db.query('UPDATE materials SET name = ? WHERE id = ?', [fixedName, material.id]);
        fixedCount++;
        console.log('  ✅ 已更新\n');
      }
    }
    
    if (fixedCount === 0) {
      console.log('没有发现需要修复的乱码文件名。');
    } else {
      console.log(`\n✅ 成功修复 ${fixedCount} 个文件名！`);
    }
    
  } catch (error) {
    console.error('❌ 修复失败:', error);
  } finally {
    process.exit(0);
  }
}

fixExistingMaterials();
