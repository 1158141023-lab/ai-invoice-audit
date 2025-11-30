-- 风险企业管理模块数据库设计
-- 版本：v4
-- 日期：2025-11-27

USE ai_invoice_audit;

-- ============================================
-- 1. 风险标签字典表
-- ============================================
CREATE TABLE IF NOT EXISTS risk_tag_dictionary (
    tag_id VARCHAR(50) PRIMARY KEY COMMENT '标签唯一编号',
    tag_code VARCHAR(100) UNIQUE NOT NULL COMMENT '标签代码',
    tag_name VARCHAR(100) NOT NULL COMMENT '标签名称',
    tag_category VARCHAR(50) NOT NULL COMMENT '标签分类：名单类型/业务风险/合规风险/行业特征/频次异常/信用评级',
    risk_level VARCHAR(50) NOT NULL COMMENT '风险等级：高风险/中风险/低风险',
    risk_score INT NOT NULL COMMENT '风险分值（0-100）',
    tag_color VARCHAR(20) COMMENT '标签颜色（用于UI展示）',
    auto_action VARCHAR(50) NOT NULL COMMENT '自动执行动作：自动拒绝/待定/标记提醒/无动作',
    description TEXT NOT NULL COMMENT '标签说明',
    usage_guide TEXT COMMENT '使用指引',
    is_system_tag BOOLEAN DEFAULT FALSE COMMENT '是否为系统预置标签',
    is_enabled BOOLEAN DEFAULT TRUE COMMENT '是否启用',
    sort_order INT DEFAULT 0 COMMENT '排序序号',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    remark TEXT COMMENT '备注',
    INDEX idx_tag_code (tag_code),
    INDEX idx_tag_category (tag_category),
    INDEX idx_risk_level (risk_level),
    INDEX idx_is_enabled (is_enabled)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='风险标签字典表';

-- ============================================
-- 2. 风险企业名单表
-- ============================================
CREATE TABLE IF NOT EXISTS risk_enterprise_list (
    enterprise_id VARCHAR(50) PRIMARY KEY COMMENT '企业唯一编号',
    enterprise_name VARCHAR(200) NOT NULL COMMENT '企业名称',
    unified_credit_code VARCHAR(50) NOT NULL COMMENT '统一社会信用代码',
    taxpayer_id VARCHAR(50) NOT NULL COMMENT '纳税人识别号',
    
    -- 名单分类
    list_type VARCHAR(50) NOT NULL COMMENT '名单类型：黑名单/灰名单/白名单/观察名单',
    list_type_code VARCHAR(50) NOT NULL COMMENT '名单类型代码：BLACKLIST/GREYLIST/WHITELIST/WATCHLIST',
    
    -- 风险标签
    risk_tags JSON NOT NULL COMMENT '风险标签列表（JSON数组）',
    primary_risk_tag VARCHAR(50) NOT NULL COMMENT '主要风险标签',
    risk_level VARCHAR(50) NOT NULL COMMENT '综合风险等级：高风险/中风险/低风险',
    risk_score INT NOT NULL COMMENT '综合风险评分（0-100）',
    
    -- 企业基本信息
    legal_representative VARCHAR(100) COMMENT '法定代表人',
    registered_capital DECIMAL(15,2) COMMENT '注册资本（万元）',
    establishment_date DATE COMMENT '成立日期',
    business_status VARCHAR(50) COMMENT '经营状态：在业/注销/吊销/异常',
    industry_category VARCHAR(100) COMMENT '行业分类',
    registered_address VARCHAR(500) COMMENT '注册地址',
    contact_phone VARCHAR(50) COMMENT '联系电话',
    
    -- 风险信息
    risk_description TEXT NOT NULL COMMENT '风险描述',
    risk_points JSON COMMENT '风险点清单（JSON数组）',
    risk_evidence JSON COMMENT '风险证据（JSON数组，含文件URL）',
    impact_scope VARCHAR(200) COMMENT '影响范围：全国/北京市/特定工作室',
    
    -- 统计信息
    hit_count INT DEFAULT 0 COMMENT '命中次数',
    last_hit_date TIMESTAMP NULL COMMENT '最近命中日期',
    rejection_count INT DEFAULT 0 COMMENT '拒绝次数',
    total_invoice_amount DECIMAL(15,2) DEFAULT 0.00 COMMENT '累计发票金额',
    
    -- 审核信息
    added_by VARCHAR(50) NOT NULL COMMENT '添加人',
    added_by_role VARCHAR(50) NOT NULL COMMENT '添加人角色',
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '添加时间',
    reviewed_by VARCHAR(50) COMMENT '复核人',
    reviewed_at TIMESTAMP NULL COMMENT '复核时间',
    review_comment TEXT COMMENT '复核意见',
    
    -- 状态管理
    status VARCHAR(50) NOT NULL DEFAULT 'active' COMMENT '状态：active/pending/inactive',
    effective_date TIMESTAMP NOT NULL COMMENT '生效日期',
    expire_date TIMESTAMP NULL COMMENT '失效日期（null表示永久）',
    expire_reason TEXT COMMENT '失效原因',
    is_enabled BOOLEAN DEFAULT TRUE COMMENT '是否启用',
    
    -- 其他信息
    data_source VARCHAR(100) COMMENT '数据来源',
    external_reference VARCHAR(500) COMMENT '外部参考链接',
    updated_by VARCHAR(50) COMMENT '最后修改人',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最后修改时间',
    remark TEXT COMMENT '备注',
    
    UNIQUE KEY uk_credit_code (unified_credit_code),
    INDEX idx_enterprise_name (enterprise_name),
    INDEX idx_list_type (list_type),
    INDEX idx_risk_level (risk_level),
    INDEX idx_status (status),
    INDEX idx_is_enabled (is_enabled),
    INDEX idx_hit_count (hit_count),
    INDEX idx_added_at (added_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='风险企业名单表';

-- ============================================
-- 3. 风险企业操作日志表
-- ============================================
CREATE TABLE IF NOT EXISTS risk_enterprise_log (
    log_id VARCHAR(50) PRIMARY KEY COMMENT '日志唯一编号',
    enterprise_id VARCHAR(50) NOT NULL COMMENT '企业ID',
    enterprise_name VARCHAR(200) NOT NULL COMMENT '企业名称',
    operation_type VARCHAR(50) NOT NULL COMMENT '操作类型：新增/修改/删除/启用/禁用/标签变更',
    operation_detail JSON NOT NULL COMMENT '操作详情（JSON）',
    before_data JSON COMMENT '变更前数据快照（JSON）',
    after_data JSON COMMENT '变更后数据快照（JSON）',
    changed_fields JSON COMMENT '变更字段清单',
    operator VARCHAR(50) NOT NULL COMMENT '操作人',
    operator_role VARCHAR(50) NOT NULL COMMENT '操作人角色',
    operation_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
    operation_reason TEXT NOT NULL COMMENT '操作原因',
    approval_required BOOLEAN DEFAULT FALSE COMMENT '是否需要审批',
    approved_by VARCHAR(50) COMMENT '审批人',
    approved_at TIMESTAMP NULL COMMENT '审批时间',
    ip_address VARCHAR(50) COMMENT '操作IP地址',
    remark TEXT COMMENT '备注',
    
    INDEX idx_enterprise_id (enterprise_id),
    INDEX idx_operation_type (operation_type),
    INDEX idx_operation_time (operation_time),
    INDEX idx_operator (operator),
    FOREIGN KEY (enterprise_id) REFERENCES risk_enterprise_list(enterprise_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='风险企业操作日志表';

-- ============================================
-- 4. 风险企业关联记录表
-- ============================================
CREATE TABLE IF NOT EXISTS risk_enterprise_relation (
    relation_id VARCHAR(50) PRIMARY KEY COMMENT '关联记录ID',
    enterprise_id VARCHAR(50) NOT NULL COMMENT '风险企业ID',
    relation_type VARCHAR(50) NOT NULL COMMENT '关联类型：发票关联/合同关联/历史交易',
    invoice_id VARCHAR(50) COMMENT '关联的发票ID',
    studio_id VARCHAR(50) COMMENT '关联的工作室ID',
    contract_id VARCHAR(50) COMMENT '关联的合同ID',
    relation_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '关联日期',
    invoice_amount DECIMAL(15,2) COMMENT '关联发票金额',
    handle_result VARCHAR(50) COMMENT '处理结果：已拒绝/待审核/已通过',
    handle_comment TEXT COMMENT '处理意见',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '记录时间',
    remark TEXT COMMENT '备注',
    
    INDEX idx_enterprise_id (enterprise_id),
    INDEX idx_invoice_id (invoice_id),
    INDEX idx_relation_type (relation_type),
    INDEX idx_relation_date (relation_date),
    FOREIGN KEY (enterprise_id) REFERENCES risk_enterprise_list(enterprise_id) ON DELETE CASCADE,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='风险企业关联记录表';

-- ============================================
-- 5. 扩展发票表，添加风险检测字段
-- ============================================
-- 注意：如果字段已存在，会产生错误，脚本中会捕获并忽略
