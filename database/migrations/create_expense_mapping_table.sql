-- 创建费用归类明细表
-- 用于存储发票内容与费用分类的映射关系

USE ai_invoice_audit;

CREATE TABLE IF NOT EXISTS expense_mapping (
  id VARCHAR(36) PRIMARY KEY COMMENT '归类明细ID',
  invoice_content VARCHAR(500) NOT NULL COMMENT '发票内容/开票内容',
  tax_code VARCHAR(50) NOT NULL COMMENT '商品和服务分类简称',
  expense_category VARCHAR(100) NOT NULL COMMENT '费用分类',
  finance_type VARCHAR(50) NOT NULL COMMENT '费用类型（财务对照）',
  account_subject VARCHAR(200) NOT NULL COMMENT '会计科目（财务对照）',
  industry VARCHAR(50) NOT NULL DEFAULT '通用' COMMENT '适用行业',
  remark TEXT COMMENT '备注',
  is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
  created_by VARCHAR(100) COMMENT '创建人',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_invoice_content (invoice_content(100)),
  INDEX idx_expense_category (expense_category),
  INDEX idx_industry (industry),
  INDEX idx_is_active (is_active),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='费用归类明细表';
