import mysql from 'mysql2/promise';
import { v4 as uuidv4 } from 'uuid';

async function insertMockData() {
  let connection;
  
  try {
    console.log('正在连接数据库...');
    
    // 尝试不同的连接方式
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'ai_invoice_audit',
      charset: 'utf8mb4'
    });

    console.log('✅ 数据库连接成功\n');
    console.log('开始插入mock数据...\n');

    const mockData = [
      {
        studio_name: '星光传媒工作室',
        studio_tax_id: '91110000MA01234567',
        year: 2024,
        total_income: 5000000.00,
        total_deduction: 1200000.00,
        profit: 3800000.00,
        tax_rate: 20.00,
        tax_amount: 760000.00
      },
      {
        studio_name: '梦想娱乐工作室',
        studio_tax_id: '91110000MA01234568',
        year: 2024,
        total_income: 3500000.00,
        total_deduction: 800000.00,
        profit: 2700000.00,
        tax_rate: 20.00,
        tax_amount: 540000.00
      },
      {
        studio_name: '繁星文化工作室',
        studio_tax_id: '91110000MA01234569',
        year: 2024,
        total_income: 2800000.00,
        total_deduction: 650000.00,
        profit: 2150000.00,
        tax_rate: 15.00,
        tax_amount: 322500.00
      },
      {
        studio_name: '星光传媒工作室',
        studio_tax_id: '91110000MA01234567',
        year: 2023,
        total_income: 4200000.00,
        total_deduction: 950000.00,
        profit: 3250000.00,
        tax_rate: 20.00,
        tax_amount: 650000.00
      },
      {
        studio_name: '云端传媒工作室',
        studio_tax_id: '91110000MA01234570',
        year: 2024,
        total_income: 6200000.00,
        total_deduction: 1500000.00,
        profit: 4700000.00,
        tax_rate: 25.00,
        tax_amount: 1175000.00
      }
    ];

    let insertedCount = 0;
    let skippedCount = 0;

    for (const data of mockData) {
      try {
        const id = uuidv4();
        await connection.query(
          `INSERT INTO studio_tax_deductions (
            id, studio_name, studio_tax_id, year,
            total_income, total_deduction, profit,
            tax_rate, tax_amount
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            id, data.studio_name, data.studio_tax_id, data.year,
            data.total_income, data.total_deduction, data.profit,
            data.tax_rate, data.tax_amount
          ]
        );
        insertedCount++;
        console.log(`✅ 已插入: ${data.studio_name} (${data.year}年)`);
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          skippedCount++;
          console.log(`⚠️  已存在: ${data.studio_name} (${data.year}年)`);
        } else {
          throw error;
        }
      }
    }

    console.log('\n' + '='.repeat(60));
    console.log('✅ Mock数据插入完成！');
    console.log(`   新增: ${insertedCount} 条`);
    console.log(`   跳过: ${skippedCount} 条（已存在）`);
    console.log('='.repeat(60));
    console.log('');

    // 查询并显示所有数据
    const [rows] = await connection.query(
      `SELECT 
        studio_name, studio_tax_id, year,
        total_income, total_deduction, profit,
        tax_rate, tax_amount
      FROM studio_tax_deductions
      ORDER BY year DESC, created_at DESC`
    );

    console.log('📊 当前数据库中的所有记录：\n');
    rows.forEach((row, index) => {
      console.log(`${index + 1}. ${row.studio_name} (${row.year}年)`);
      console.log(`   税号: ${row.studio_tax_id}`);
      console.log(`   收入: ¥${row.total_income.toLocaleString()}`);
      console.log(`   抵扣: ¥${row.total_deduction.toLocaleString()}`);
      console.log(`   利润: ¥${row.profit.toLocaleString()}`);
      console.log(`   税率: ${row.tax_rate}%`);
      console.log(`   个税预估: ¥${row.tax_amount.toLocaleString()}`);
      console.log('');
    });

  } catch (error) {
    console.error('\n❌ 错误:', error.message);
    
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.log('\n💡 建议：');
      console.log('1. 检查MySQL密码是否正确');
      console.log('2. 或者使用MySQL Workbench等图形化工具手动执行SQL');
      console.log('3. SQL文件位置: database/migrations/insert_studio_tax_deductions_mock_data.sql');
    } else if (error.code === 'ER_NO_SUCH_TABLE') {
      console.log('\n💡 建议：');
      console.log('需要先创建表，请执行：');
      console.log('node server/src/scripts/createStudioTaxDeductionsTable.js');
    }
    
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

insertMockData();
