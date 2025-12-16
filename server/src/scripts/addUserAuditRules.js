import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function addUserAuditRules() {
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

    // 先删除已有的基础合规类规则（避免重复）
    console.log('📝 正在清理旧的基础合规类规则...');
    await connection.query('DELETE FROM audit_rules WHERE category = ?', ['基础合规类规则']);
    console.log('✅ 旧规则已清理\n');

    console.log('📝 正在添加基础合规类规则...\n');

    const rules = [
      // 1.1 发票主体校验
      {
        id: 'rule-101',
        name: '购买方抬头校验',
        category: '基础合规类规则',
        description: '购买方抬头与主播工作室名称/税号必须完全一致',
        rule_type: 'basic',
        priority: 100,
        conditions: JSON.stringify({ field: 'purchaserName', operator: 'matches', value: '' }),
        action: 'reject',
        created_by: 'admin-001'
      },
      {
        id: 'rule-102',
        name: '开票日期合规校验',
        category: '基础合规类规则',
        description: '开票日期不得早于工作室成立日期',
        rule_type: 'basic',
        priority: 99,
        conditions: JSON.stringify({ field: 'issueDate', operator: 'after_establishment', value: '' }),
        action: 'reject',
        created_by: 'admin-001'
      },
      {
        id: 'rule-103',
        name: '工作室经营状态校验',
        category: '基础合规类规则',
        description: '工作室状态必须为正常经营（非注销/吊销/异常）',
        rule_type: 'basic',
        priority: 98,
        conditions: JSON.stringify({ field: 'studioStatus', operator: 'equals', value: '正常经营' }),
        action: 'reject',
        created_by: 'admin-001'
      },
      // 1.2 发票真伪与状态
      {
        id: 'rule-104',
        name: '发票真伪查验',
        category: '基础合规类规则',
        description: '通过税务系统查验发票真伪，状态必须为"正常"',
        rule_type: 'compliance',
        priority: 97,
        conditions: JSON.stringify({ field: 'verificationStatus', operator: 'equals', value: '正常' }),
        action: 'reject',
        created_by: 'admin-001'
      },
      {
        id: 'rule-105',
        name: '作废/异常发票拦截',
        category: '基础合规类规则',
        description: '已作废、票据异常、未查到此票的发票一律拒绝',
        rule_type: 'compliance',
        priority: 96,
        conditions: JSON.stringify({ field: 'invoiceStatus', operator: 'in', value: '已作废|票据异常|未查到' }),
        action: 'reject',
        created_by: 'admin-001'
      },
      {
        id: 'rule-106',
        name: '红冲发票复核',
        category: '基础合规类规则',
        description: '已红冲发票需待定，必须同时上传红字发票及说明文件',
        rule_type: 'compliance',
        priority: 95,
        conditions: JSON.stringify({ field: 'invoiceStatus', operator: 'equals', value: '已红冲' }),
        action: 'exception',
        created_by: 'admin-001'
      },
      {
        id: 'rule-107',
        name: '发票唯一性校验',
        category: '基础合规类规则',
        description: '发票代码+号码在账套内不得重复',
        rule_type: 'basic',
        priority: 94,
        conditions: JSON.stringify({ field: 'invoiceCodeNumber', operator: 'unique', value: '' }),
        action: 'reject',
        created_by: 'admin-001'
      },
      // 1.3 发票介质要求
      {
        id: 'rule-108',
        name: '电子发票格式校验',
        category: '基础合规类规则',
        description: '电子发票必须提供原版PDF或OFD文件',
        rule_type: 'basic',
        priority: 93,
        conditions: JSON.stringify({ field: 'fileType', operator: 'in', value: 'PDF|OFD' }),
        action: 'reject',
        created_by: 'admin-001'
      },
      {
        id: 'rule-109',
        name: '截图照片发票拦截',
        category: '基础合规类规则',
        description: '仅提供截图或照片的发票一律拒绝',
        rule_type: 'basic',
        priority: 92,
        conditions: JSON.stringify({ field: 'fileType', operator: 'in', value: '截图|照片|JPG|PNG' }),
        action: 'reject',
        created_by: 'admin-001'
      },
      {
        id: 'rule-110',
        name: '纸质发票质量校验',
        category: '基础合规类规则',
        description: '纸质发票需清晰完整，无涂改、无破损',
        rule_type: 'basic',
        priority: 91,
        conditions: JSON.stringify({ field: 'imageQuality', operator: 'check', value: '' }),
        action: 'exception',
        created_by: 'admin-001'
      }
    ];

    for (const rule of rules) {
      await connection.query(
        `INSERT INTO audit_rules 
        (id, name, category, description, rule_type, priority, is_active, conditions, action, created_by) 
        VALUES (?, ?, ?, ?, ?, ?, TRUE, ?, ?, ?)`,
        [rule.id, rule.name, rule.category, rule.description, rule.rule_type, 
         rule.priority, rule.conditions, rule.action, rule.created_by]
      );
      console.log(`  ✓ 已添加: ${rule.name}`);
    }

    console.log('\n✅ 基础合规类规则添加完成！\n');

    // 显示更新后的规则列表
    const [rows] = await connection.query(
      'SELECT id, name, category FROM audit_rules WHERE category = ? ORDER BY priority DESC',
      ['基础合规类规则']
    );

    console.log('📊 当前基础合规类规则列表:\n');
    rows.forEach((row, index) => {
      console.log(`  ${index + 1}. ${row.name}`);
    });
    console.log(`\n共 ${rows.length} 条规则\n`);

  } catch (error) {
    console.error('❌ 添加规则失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

addUserAuditRules();
