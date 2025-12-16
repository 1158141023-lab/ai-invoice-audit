import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function deleteAuditRule() {
  const ruleId = '001da0010';
  let connection;

  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: 'ai_invoice_audit'
    });

    console.log('✅ 已连接到数据库\n');

    // 先查询该规则是否存在
    const [rows] = await connection.query(
      'SELECT id, name, category FROM audit_rules WHERE id = ?',
      [ruleId]
    );

    if (rows.length === 0) {
      console.log(`❌ 未找到ID为 ${ruleId} 的审核规则\n`);
      
      // 尝试模糊查询
      const [similarRows] = await connection.query(
        'SELECT id, name, category FROM audit_rules WHERE id LIKE ?',
        [`%${ruleId}%`]
      );
      
      if (similarRows.length > 0) {
        console.log('📝 找到类似的规则:\n');
        similarRows.forEach(row => {
          console.log(`  - ID: ${row.id}, 名称: ${row.name}, 分类: ${row.category}`);
        });
      }
      
      return;
    }

    const rule = rows[0];
    console.log(`📋 找到规则:\n`);
    console.log(`  ID: ${rule.id}`);
    console.log(`  名称: ${rule.name}`);
    console.log(`  分类: ${rule.category}\n`);

    // 执行删除
    const [result] = await connection.query(
      'DELETE FROM audit_rules WHERE id = ?',
      [ruleId]
    );

    if (result.affectedRows > 0) {
      console.log(`✅ 已成功删除规则 ${ruleId}\n`);
    } else {
      console.log(`❌ 删除失败\n`);
    }

  } catch (error) {
    console.error('❌ 操作失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

deleteAuditRule();
