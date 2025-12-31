import db from '../config/database.js';

async function addArchiveFields() {
  try {
    console.log('开始为materials表添加归档相关字段...\n');
    
    // 检查并添加工作室税号字段
    console.log('1. 添加 studio_tax_id 字段（工作室税号）...');
    try {
      await db.query(`
        ALTER TABLE materials 
        ADD COLUMN studio_tax_id VARCHAR(50) NULL COMMENT '工作室税号' 
        AFTER studio_name
      `);
      console.log('   ✅ 完成\n');
    } catch (error) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log('   ⚠️  字段已存在，跳过\n');
      } else {
        throw error;
      }
    }
    
    // 检查并添加归档日期字段
    console.log('2. 添加 archive_date 字段（归档日期）...');
    try {
      await db.query(`
        ALTER TABLE materials 
        ADD COLUMN archive_date DATE NULL COMMENT '归档日期' 
        AFTER studio_tax_id
      `);
      console.log('   ✅ 完成\n');
    } catch (error) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log('   ⚠️  字段已存在，跳过\n');
      } else {
        throw error;
      }
    }
    
    // 检查并添加有效期开始日期字段
    console.log('3. 添加 valid_date_start 字段（有效期开始）...');
    try {
      await db.query(`
        ALTER TABLE materials 
        ADD COLUMN valid_date_start DATE NULL COMMENT '有效期开始日期' 
        AFTER archive_date
      `);
      console.log('   ✅ 完成\n');
    } catch (error) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log('   ⚠️  字段已存在，跳过\n');
      } else {
        throw error;
      }
    }
    
    // 检查并添加有效期结束日期字段
    console.log('4. 添加 valid_date_end 字段（有效期结束）...');
    try {
      await db.query(`
        ALTER TABLE materials 
        ADD COLUMN valid_date_end DATE NULL COMMENT '有效期结束日期' 
        AFTER valid_date_start
      `);
      console.log('   ✅ 完成\n');
    } catch (error) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log('   ⚠️  字段已存在，跳过\n');
      } else {
        throw error;
      }
    }
    
    // 为归档日期和有效期字段添加索引
    console.log('5. 添加索引...');
    try {
      await db.query(`
        ALTER TABLE materials 
        ADD INDEX idx_archive_date (archive_date)
      `);
      console.log('   ✅ archive_date 索引已添加');
    } catch (error) {
      if (error.code === 'ER_DUP_KEYNAME') {
        console.log('   ⚠️  archive_date 索引已存在，跳过');
      } else {
        throw error;
      }
    }
    
    try {
      await db.query(`
        ALTER TABLE materials 
        ADD INDEX idx_valid_dates (valid_date_start, valid_date_end)
      `);
      console.log('   ✅ valid_dates 索引已添加\n');
    } catch (error) {
      if (error.code === 'ER_DUP_KEYNAME') {
        console.log('   ⚠️  valid_dates 索引已存在，跳过\n');
      } else {
        throw error;
      }
    }
    
    // 显示更新后的表结构
    console.log('更新后的表结构:');
    const [columns] = await db.query('DESCRIBE materials');
    console.table(columns);
    
    console.log('\n✅ 所有字段添加完成！');
    console.log('\n说明：');
    console.log('- studio_tax_id: 工作室税号（仅归档文件使用）');
    console.log('- archive_date: 归档日期（仅归档文件使用）');
    console.log('- valid_date_start: 有效期开始日期（仅归档文件使用）');
    console.log('- valid_date_end: 有效期结束日期（仅归档文件使用）');
    console.log('- 空白模板库不需要填写这些字段');
    
  } catch (error) {
    console.error('❌ 执行失败:', error);
  } finally {
    process.exit(0);
  }
}

addArchiveFields();
