import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function updateRuleCategories() {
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

    // 1. 清空旧的规则分类数据
    console.log('📝 正在清空旧的规则分类数据...');
    await connection.query('DELETE FROM rule_categories');
    console.log('✅ 旧数据已清空\n');

    // 2. 插入新的8条规则分类
    console.log('📝 正在插入新的8条规则分类...');
    
    const categories = [
      {
        id: 'cat-001',
        name: '基础合规类规则',
        description: '发票主体校验、真伪查验、介质要求等基础合规规则',
        sort_order: 1
      },
      {
        id: 'cat-002',
        name: '业务关联性规则',
        description: '业务实质、合同关联、审批流程等业务关联性规则',
        sort_order: 2
      },
      {
        id: 'cat-003',
        name: '金额控制类规则',
        description: '发票金额限制、异常检测、合理性验证等金额控制规则',
        sort_order: 3
      },
      {
        id: 'cat-004',
        name: '凭证配套类规则',
        description: '支付凭证、合同协议、审批文件等配套资料规则',
        sort_order: 4
      },
      {
        id: 'cat-005',
        name: '销售方风险类规则',
        description: '销售方信用、经营状态、黑名单管理等风险控制规则',
        sort_order: 5
      },
      {
        id: 'cat-006',
        name: '混用与分摊类规则',
        description: '费用混用、成本分摊、公私混用等检查规则',
        sort_order: 6
      },
      {
        id: 'cat-007',
        name: '税务合规类规则',
        description: '税率验证、税额计算、抵扣资格等税务合规规则',
        sort_order: 7
      },
      {
        id: 'cat-008',
        name: '行为异常类规则',
        description: '异常行为、频繁操作、可疑模式等行为监控规则',
        sort_order: 8
      }
    ];

    for (const category of categories) {
      await connection.query(
        'INSERT INTO rule_categories (id, name, description, sort_order) VALUES (?, ?, ?, ?)',
        [category.id, category.name, category.description, category.sort_order]
      );
      console.log(`  ✓ 已插入: ${category.name}`);
    }

    console.log('\n✅ 新的规则分类数据已插入成功！\n');

    // 3. 显示更新后的数据
    const [rows] = await connection.query(
      'SELECT id, name, description, sort_order FROM rule_categories ORDER BY sort_order'
    );

    console.log('📊 更新后的规则分类列表:\n');
    console.log('╔════════╦══════════════════════╦══════════════════════════════════════════════════╗');
    console.log('║ 排序   ║ 分类名称             ║ 描述                                             ║');
    console.log('╠════════╬══════════════════════╬══════════════════════════════════════════════════╣');
    
    rows.forEach(row => {
      const name = row.name.padEnd(20, ' ');
      const desc = (row.description || '').substring(0, 48).padEnd(48, ' ');
      console.log(`║ ${String(row.sort_order).padStart(6, ' ')} ║ ${name} ║ ${desc} ║`);
    });
    
    console.log('╚════════╩══════════════════════╩══════════════════════════════════════════════════╝\n');
    console.log('🎉 规则分类更新完成！\n');

  } catch (error) {
    console.error('❌ 更新失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

updateRuleCategories();
