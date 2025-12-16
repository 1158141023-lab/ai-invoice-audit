-- 初始化数据脚本
USE ai_invoice_audit;

-- 1. 插入默认管理员用户 (密码: admin123, 使用bcrypt加密)
INSERT INTO users (id, username, password, email, role, status) VALUES
('admin-001', 'admin', '$2b$10$9XKvKxK5kIqZ.yFvqH5pN.fGXb6YvYQYH4J5nCJGQpJ5nCJGQpJ5n', 'admin@example.com', 'admin', 'active'),
('user-001', 'auditor1', '$2b$10$9XKvKxK5kIqZ.yFvqH5pN.fGXb6YvYQYH4J5nCJGQpJ5nCJGQpJ5n', 'auditor1@example.com', 'auditor', 'active'),
('user-002', 'operator1', '$2b$10$9XKvKxK5kIqZ.yFvqH5pN.fGXb6YvYQYH4J5nCJGQpJ5nCJGQpJ5n', 'operator1@example.com', 'operator', 'active');

-- 2. 插入规则分类（8类）
INSERT INTO rule_categories (id, name, description, sort_order) VALUES
('cat-001', '基础合规类规则', '发票主体校验、真伪查验、介质要求等基础合规规则', 1),
('cat-002', '业务关联性规则', '业务实质、合同关联、审批流程等业务关联性规则', 2),
('cat-003', '金额控制类规则', '发票金额限制、异常检测、合理性验证等金额控制规则', 3),
('cat-004', '凭证配套类规则', '支付凭证、合同协议、审批文件等配套资料规则', 4),
('cat-005', '销售方风险类规则', '销售方信用、经营状态、黑名单管理等风险控制规则', 5),
('cat-006', '混用与分摊类规则', '费用混用、成本分摊、公私混用等检查规则', 6),
('cat-007', '税务合规类规则', '税率验证、税额计算、抵扣资格等税务合规规则', 7),
('cat-008', '行为异常类规则', '异常行为、频繁操作、可疑模式等行为监控规则', 8);

-- 3. 插入审核规则
INSERT INTO audit_rules (id, category, name, description, rule_type, priority, is_active, conditions, action, created_by) VALUES
('rule-001', '基础验证类', '发票代码格式验证', '验证发票代码格式是否正确', 'basic', 100, TRUE, '{"field": "code", "pattern": "^[0-9]{10,12}$"}', 'reject', 'admin-001'),
('rule-002', '基础验证类', '发票号码格式验证', '验证发票号码格式是否正确', 'basic', 99, TRUE, '{"field": "number", "pattern": "^[0-9]{8}$"}', 'reject', 'admin-001'),
('rule-003', '基础验证类', '发票日期验证', '验证发票日期是否在合理范围内', 'basic', 98, TRUE, '{"field": "issueDate", "type": "dateRange", "maxDaysAgo": 365}', 'reject', 'admin-001'),
('rule-004', '金额合规类', '单张发票金额上限', '单张发票金额不得超过设定上限', 'amount', 90, TRUE, '{"field": "amount", "operator": "<=", "value": 50000}', 'exception', 'admin-001'),
('rule-005', '金额合规类', '零金额发票检查', '拒绝零金额或负金额发票', 'amount', 95, TRUE, '{"field": "amount", "operator": ">", "value": 0}', 'reject', 'admin-001'),
('rule-006', '发票信息类', '购销方信息完整性', '验证购销方基本信息是否完整', 'info', 85, TRUE, '{"requiredFields": ["purchaserName", "sellerName", "purchaserTaxId", "sellerTaxId"]}', 'reject', 'admin-001'),
('rule-007', '业务规则类', '重复发票检查', '检查发票代码和号码是否重复', 'business', 100, TRUE, '{"type": "duplicateCheck", "fields": ["code", "number"]}', 'reject', 'admin-001'),
('rule-008', '合规性控制类', '税率验证', '验证税率是否符合规定', 'compliance', 80, TRUE, '{"field": "taxRate", "validValues": [0, 0.03, 0.06, 0.09, 0.13]}', 'exception', 'admin-001'),
('rule-009', '日常生活开支类', '娱乐消费提醒', '娱乐相关消费需特别审核', 'business', 70, TRUE, '{"keywords": ["KTV", "酒吧", "夜总会", "桑拿"]}', 'exception', 'admin-001'),
('rule-010', '高风险控制类', '高额发票人工复核', '高额发票需要人工复核', 'amount', 95, TRUE, '{"field": "amount", "operator": ">=", "value": 10000}', 'exception', 'admin-001');

-- 4. 插入测试发票数据
INSERT INTO invoices (id, code, number, type, issue_date, amount, tax_amount, total_amount, category, 
    purchaser_name, purchaser_tax_id, seller_name, seller_tax_id, status, upload_user_id) VALUES
('inv-001', '0330221130', '12345678', '增值税专用发票', '2024-11-01', 5000.00, 650.00, 5650.00, '办公用品', 
    '北京科技有限公司', '91110108MA01234567', '上海办公用品有限公司', '91310115MA0987654', 'approved', 'user-002'),
('inv-002', '0330221131', '12345679', '增值税普通发票', '2024-11-05', 2300.00, 299.00, 2599.00, '差旅费', 
    '北京科技有限公司', '91110108MA01234567', '携程旅行网', '91310000631446206H', 'approved', 'user-002'),
('inv-003', '0330221132', '12345680', '增值税专用发票', '2024-11-10', 15000.00, 1950.00, 16950.00, '设备采购', 
    '北京科技有限公司', '91110108MA01234567', '深圳电子设备有限公司', '91440300MA5D1234', 'exception', 'user-002'),
('inv-004', '0330221133', '12345681', '增值税普通发票', '2024-11-15', 800.00, 104.00, 904.00, '餐饮', 
    '北京科技有限公司', '91110108MA01234567', '海底捞火锅', '91110105MA0012345', 'pending_review', 'user-002'),
('inv-005', '0330221134', '12345682', '增值税专用发票', '2024-11-20', 8500.00, 1105.00, 9605.00, 'IT服务', 
    '北京科技有限公司', '91110108MA01234567', '阿里云计算有限公司', '91330000MA27XM1234', 'approved', 'user-002');

-- 5. 插入审核日志
INSERT INTO audit_logs (id, invoice_id, review_type, review_result, review_user_id, remarks, exception_reasons) VALUES
('log-001', 'inv-001', 'ai', 'pass', NULL, 'AI自动审核通过', NULL),
('log-002', 'inv-002', 'ai', 'pass', NULL, 'AI自动审核通过', NULL),
('log-003', 'inv-003', 'ai', 'reject', NULL, 'AI审核发现异常', '["金额超过10000元需人工复核"]'),
('log-004', 'inv-005', 'ai', 'pass', NULL, 'AI自动审核通过', NULL);

-- 6. 插入系统配置
INSERT INTO system_config (id, config_key, config_value, config_type, description) VALUES
('cfg-001', 'max_invoice_amount', '50000', 'number', '单张发票最大金额'),
('cfg-002', 'high_amount_threshold', '10000', 'number', '高额发票阈值'),
('cfg-003', 'auto_review_enabled', 'true', 'boolean', '是否启用AI自动审核'),
('cfg-004', 'invoice_retention_days', '2555', 'number', '发票保留天数(7年)'),
('cfg-005', 'max_upload_size', '10485760', 'number', '最大上传文件大小(字节)');

-- 7. 插入统计数据
INSERT INTO statistics_cache (id, stat_date, total_invoices, pending_review, approved, rejected, exception, 
    today_uploaded, today_reviewed, approval_rate) VALUES
('stat-001', CURDATE(), 5, 1, 3, 0, 1, 2, 4, 75.00);
