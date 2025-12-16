import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function updateBasicComplianceRules() {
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

    // 1. 检查是否存在expense_categories字段，如果不存在则添加
    console.log('📝 检查数据库表结构...');
    const [columns] = await connection.query(
      "SHOW COLUMNS FROM audit_rules LIKE 'expense_categories'"
    );

    if (columns.length === 0) {
      console.log('📝 添加 expense_categories 字段...');
      await connection.query(
        `ALTER TABLE audit_rules 
         ADD COLUMN expense_categories JSON COMMENT '适用的费用分类(JSON数组)' AFTER conditions`
      );
      console.log('✅ 字段添加成功\n');
    } else {
      console.log('✅ expense_categories 字段已存在\n');
    }

    // 2. 获取基础合规类规则列表
    const [rules] = await connection.query(
      `SELECT id, name FROM audit_rules 
       WHERE id IN ('rule-101', 'rule-102', 'rule-103', 'rule-104', 'rule-105',
                    'rule-106', 'rule-107', 'rule-108', 'rule-109', 'rule-110')
       ORDER BY id`
    );

    if (rules.length === 0) {
      console.log('❌ 未找到基础合规类规则\n');
      return;
    }

    console.log(`📋 将更新以下 ${rules.length} 条基础合规类规则:\n`);
    rules.forEach((rule, index) => {
      console.log(`  ${index + 1}. ${rule.id} - ${rule.name}`);
    });
    console.log('');

    // 3. 批量更新规则
    // expense_categories设置为null表示"全选"（适用于所有费用分类）
    const [result] = await connection.query(
      `UPDATE audit_rules 
       SET category = '基础合规类规则',
           expense_categories = NULL
       WHERE id IN ('rule-101', 'rule-102', 'rule-103', 'rule-104', 'rule-105',
                    'rule-106', 'rule-107', 'rule-108', 'rule-109', 'rule-110')`
    );

    console.log(`✅ 已成功更新 ${result.affectedRows} 条规则\n`);
    console.log('更新内容:');
    console.log('  - 规则分类: 基础合规类规则');
    console.log('  - 费用分类适用: 全选 (NULL)\n');

    // 4. 验证更新结果
    const [updatedRules] = await connection.query(
      `SELECT id, name, category, expense_categories FROM audit_rules 
       WHERE id IN ('rule-101', 'rule-102', 'rule-103', 'rule-104', 'rule-105',
                    'rule-106', 'rule-107', 'rule-108', 'rule-109', 'rule-110')
       ORDER BY id`
    );

    console.log('📊 更新后的规则信息:\n');
    updatedRules.forEach((rule, index) => {
      console.log(`${index + 1}. ${rule.id} - ${rule.name}`);
      console.log(`   分类: ${rule.category}`);
      console.log(`   费用分类: ${rule.expense_categories === null ? '全选' : JSON.stringify(rule.expense_categories)}`);
      console.log('');
    });

  } catch (error) {
    console.error('❌ 更新失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

updateBasicComplianceRules();
