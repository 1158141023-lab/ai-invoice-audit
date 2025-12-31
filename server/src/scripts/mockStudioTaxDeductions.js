import db from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

async function generateMockData() {
  try {
    console.log('开始生成费用抵扣详情mock数据...');

    const mockData = [
      {
        id: uuidv4(),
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
        id: uuidv4(),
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
        id: uuidv4(),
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
        id: uuidv4(),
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
        id: uuidv4(),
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

    // 先清空现有数据（可选）
    // await db.query('DELETE FROM studio_tax_deductions');
    // console.log('已清空现有数据');

    // 插入mock数据
    for (const data of mockData) {
      await db.query(
        `INSERT INTO studio_tax_deductions (
          id, studio_name, studio_tax_id, year,
          total_income, total_deduction, profit,
          tax_rate, tax_amount
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          total_income = VALUES(total_income),
          total_deduction = VALUES(total_deduction),
          profit = VALUES(profit),
          tax_rate = VALUES(tax_rate),
          tax_amount = VALUES(tax_amount)`,
        [
          data.id, data.studio_name, data.studio_tax_id, data.year,
          data.total_income, data.total_deduction, data.profit,
          data.tax_rate, data.tax_amount
        ]
      );
    }

    console.log('✅ Mock数据生成成功！');
    console.log(`插入了 ${mockData.length} 条记录：`);
    console.log('');
    mockData.forEach((data, index) => {
      console.log(`${index + 1}. ${data.studio_name} (${data.year}年)`);
      console.log(`   税号: ${data.studio_tax_id}`);
      console.log(`   收入: ¥${data.total_income.toLocaleString()}`);
      console.log(`   抵扣: ¥${data.total_deduction.toLocaleString()}`);
      console.log(`   利润: ¥${data.profit.toLocaleString()}`);
      console.log(`   税率: ${data.tax_rate}%`);
      console.log(`   个税预估: ¥${data.tax_amount.toLocaleString()}`);
      console.log('');
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ 生成mock数据失败:', error);
    process.exit(1);
  }
}

generateMockData();
