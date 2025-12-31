-- 将适用行业字段从单选改为多选
-- 先将ENUM类型改为VARCHAR，以支持存储多个值（JSON格式）
ALTER TABLE expense_categories
MODIFY COLUMN industry VARCHAR(100) DEFAULT '["通用"]' COMMENT '适用行业（JSON数组）';

-- 更新现有数据，将单个值转换为JSON数组格式
UPDATE expense_categories 
SET industry = CONCAT('["', industry, '"]')
WHERE industry NOT LIKE '[%';
