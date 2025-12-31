-- 为费用分类表添加适用行业字段
ALTER TABLE expense_categories
ADD COLUMN industry ENUM('直播', '通用') DEFAULT '通用' COMMENT '适用行业' AFTER description;

-- 更新现有数据，设置默认值为"通用"
UPDATE expense_categories SET industry = '通用' WHERE industry IS NULL;
