-- 创建工作室费用抵扣详情表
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='工作室费用抵扣详情表';
