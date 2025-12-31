import db from '../config/database.js';

async function fixMaterialsEncoding() {
  try {
    console.log('开始检查和修复材料文件名编码问题...\n');
    
    // 1. 检查表的字符集
    const [tableInfo] = await db.query(`
      SELECT TABLE_NAME, TABLE_COLLATION 
      FROM information_schema.TABLES 
      WHERE TABLE_SCHEMA = 'ai_invoice_audit' 
      AND TABLE_NAME = 'materials'
    `);
    
    console.log('当前materials表信息:');
    console.log(tableInfo);
    console.log('');
    
    // 2. 检查name字段的字符集
    const [columnInfo] = await db.query(`
      SELECT COLUMN_NAME, CHARACTER_SET_NAME, COLLATION_NAME 
      FROM information_schema.COLUMNS 
      WHERE TABLE_SCHEMA = 'ai_invoice_audit' 
      AND TABLE_NAME = 'materials' 
      AND COLUMN_NAME = 'name'
    `);
    
    console.log('name字段信息:');
    console.log(columnInfo);
    console.log('');
    
    // 3. 查询当前的材料数据
    const [materials] = await db.query('SELECT id, name, file_path FROM materials');
    
    console.log(`找到 ${materials.length} 条材料记录:\n`);
    materials.forEach((material, index) => {
      console.log(`${index + 1}. ID: ${material.id}`);
      console.log(`   当前显示: ${material.name}`);
      console.log(`   文件路径: ${material.file_path}`);
      
      // 从文件路径中提取原始文件名
      const pathParts = material.file_path.split('/');
      const fileName = pathParts[pathParts.length - 1];
      
      console.log(`   路径中的文件名: ${fileName}`);
      console.log('');
    });
    
    // 4. 如果name字段不是utf8mb4，则修改表结构
    if (columnInfo[0] && columnInfo[0].CHARACTER_SET_NAME !== 'utf8mb4') {
      console.log('⚠️  检测到name字段字符集不是utf8mb4，正在修改...');
      await db.query(`
        ALTER TABLE materials 
        MODIFY COLUMN name VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL
      `);
      console.log('✅ name字段字符集已修改为utf8mb4\n');
    }
    
    // 5. 提供修复选项
    console.log('修复建议:');
    console.log('1. 如果文件名显示乱码，可以重新上传文件');
    console.log('2. 或者手动在数据库中更新name字段为正确的文件名');
    console.log('3. 确保上传时使用的是UTF-8编码\n');
    
  } catch (error) {
    console.error('❌ 执行失败:', error);
  } finally {
    process.exit(0);
  }
}

fixMaterialsEncoding();
