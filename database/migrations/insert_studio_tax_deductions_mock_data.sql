-- 插入费用抵扣详情mock数据
-- 使用前请先确保已创建 studio_tax_deductions 表

-- 清空现有数据（可选，如果需要重新生成数据可以取消注释）
-- DELETE FROM studio_tax_deductions;

-- 插入5条mock数据
INSERT INTO studio_tax_deductions (
  id, studio_name, studio_tax_id, year,
  total_income, total_deduction, profit,
  tax_rate, tax_amount
) VALUES
(
  UUID(),
  '星光传媒工作室',
  '91110000MA01234567',
  2024,
  5000000.00,
  1200000.00,
  3800000.00,
  20.00,
  760000.00
),
(
  UUID(),
  '梦想娱乐工作室',
  '91110000MA01234568',
  2024,
  3500000.00,
  800000.00,
  2700000.00,
  20.00,
  540000.00
),
(
  UUID(),
  '繁星文化工作室',
  '91110000MA01234569',
  2024,
  2800000.00,
  650000.00,
  2150000.00,
  15.00,
  322500.00
),
(
  UUID(),
  '星光传媒工作室',
  '91110000MA01234567',
  2023,
  4200000.00,
  950000.00,
  3250000.00,
  20.00,
  650000.00
),
(
  UUID(),
  '云端传媒工作室',
  '91110000MA01234570',
  2024,
  6200000.00,
  1500000.00,
  4700000.00,
  25.00,
  1175000.00
)
ON DUPLICATE KEY UPDATE
  total_income = VALUES(total_income),
  total_deduction = VALUES(total_deduction),
  profit = VALUES(profit),
  tax_rate = VALUES(tax_rate),
  tax_amount = VALUES(tax_amount);

-- 查询验证数据
SELECT 
  studio_name AS '工作室名称',
  studio_tax_id AS '税号',
  year AS '年度',
  CONCAT('¥', FORMAT(total_income, 2)) AS '收入合计',
  CONCAT('¥', FORMAT(total_deduction, 2)) AS '费用抵扣',
  CONCAT('¥', FORMAT(profit, 2)) AS '利润',
  CONCAT(tax_rate, '%') AS '税率',
  CONCAT('¥', FORMAT(tax_amount, 2)) AS '个税预估',
  created_at AS '创建时间'
FROM studio_tax_deductions
ORDER BY year DESC, created_at DESC;
