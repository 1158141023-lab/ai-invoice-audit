import db from '../config/database.js';

async function createStudioTaxDeductionsTable() {
  try {
    console.log('开始创建工作室费用抵扣详情表...');

    await db.query(`
      CREATE TABLE IF NOT EXISTS studio_tax_deductions (
        id VARCHAR(36) PRIMARY KEY COMMENT '记录ID',
        studio_name VARCHAR(200) NOT NULL COMMENT '工作室名称',
        studio_tax_id VARCHAR(50) NOT NULL COMMENT '工作室税号',
        year INT NOT NULL COMMENT '年度',
        total_income DECIMAL(15, 2) DEFAULT 0 COMMENT '收入合计',
        total_deduction DECIMAL(15, 2) DEFAULT 0 COMMENT '费用抵扣合计',
        profit DECIMAL(15, 2) DEFAULT 0 COMMENT '利润',
        tax_rate DECIMAL(5, 2) COMMENT '税率(%)',
        tax_amount DECIMAL(15, 2) COMMENT '应纳税额',
        remark TEXT COMMENT '备注',
        created_by VARCHAR(36) COMMENT '创建人ID',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
        UNIQUE KEY uk_studio_year (studio_tax_id, year),
        INDEX idx_studio_name (studio_name),
        INDEX idx_year (year),
        INDEX idx_created_at (created_at),
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='工作室费用抵扣详情表'
    `);

    console.log('✅ 工作室费用抵扣详情表创建成功');

    // 插入示例数据
    console.log('插入示例数据...');
    
    const { v4: uuidv4 } = await import('uuid');
    
    const sampleData = [
      {
        id: uuidv4(),
        studio_name: '星光传媒工作室',
        studio_tax_id: '91110000MA01234567',
        year: 2024,
        total_income: 5000000.00,
        total_deduction: 1200000.00,
        profit: 3800000.00,
        tax_rate: 20.00,
        tax_amount: 760000.00,
        remark: '2024年度主播收入及费用抵扣情况'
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
        tax_amount: 540000.00,
        remark: '2024年度主播收入及费用抵扣情况'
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
        tax_amount: 650000.00,
        remark: '2023年度主播收入及费用抵扣情况'
      }
    ];

    for (const data of sampleData) {
      await db.query(
        `INSERT INTO studio_tax_deductions (
          id, studio_name, studio_tax_id, year,
          total_income, total_deduction, profit,
          tax_rate, tax_amount, remark
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          data.id, data.studio_name, data.studio_tax_id, data.year,
          data.total_income, data.total_deduction, data.profit,
          data.tax_rate, data.tax_amount, data.remark
        ]
      );
    }

    console.log('✅ 示例数据插入成功');
    console.log(`插入了 ${sampleData.length} 条示例记录`);

    process.exit(0);
  } catch (error) {
    console.error('❌ 创建表失败:', error);
    process.exit(1);
  }
}

createStudioTaxDeductionsTable();
