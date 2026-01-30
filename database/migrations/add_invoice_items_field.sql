-- 添加发票开票内容字段
-- 用于记录发票票面的项目名称完整文案

USE ai_invoice_audit;

-- 添加 invoice_items 字段到 invoices 表
ALTER TABLE invoices 
ADD COLUMN invoice_items TEXT COMMENT '开票内容/项目名称（完整文案）' AFTER category;

-- 添加索引以支持全文搜索（可选）
-- ALTER TABLE invoices ADD FULLTEXT INDEX idx_invoice_items (invoice_items);
