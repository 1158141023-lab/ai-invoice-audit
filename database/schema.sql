-- AI智能审核引擎数据库设计
-- 创建数据库
CREATE DATABASE IF NOT EXISTS ai_invoice_audit DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE ai_invoice_audit;

-- 1. 用户表
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY COMMENT '用户ID',
    username VARCHAR(50) UNIQUE NOT NULL COMMENT '用户名',
    password VARCHAR(255) NOT NULL COMMENT '密码(bcrypt加密)',
    email VARCHAR(100) COMMENT '邮箱',
    role ENUM('admin', 'auditor', 'operator') DEFAULT 'operator' COMMENT '角色',
    status ENUM('active', 'inactive') DEFAULT 'active' COMMENT '状态',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_username (username),
    INDEX idx_role (role),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 2. 发票表
CREATE TABLE IF NOT EXISTS invoices (
    id VARCHAR(36) PRIMARY KEY COMMENT '发票ID',
    code VARCHAR(50) NOT NULL COMMENT '发票代码',
    number VARCHAR(50) NOT NULL COMMENT '发票号码',
    type VARCHAR(50) COMMENT '发票类型',
    issue_date DATE COMMENT '开票日期',
    amount DECIMAL(15, 2) NOT NULL COMMENT '金额',
    tax_amount DECIMAL(15, 2) COMMENT '税额',
    total_amount DECIMAL(15, 2) COMMENT '价税合计',
    category VARCHAR(100) COMMENT '类目',
    purchaser_name VARCHAR(200) COMMENT '购方名称',
    purchaser_tax_id VARCHAR(50) COMMENT '购方税号',
    purchaser_address VARCHAR(500) COMMENT '购方地址电话',
    purchaser_bank VARCHAR(200) COMMENT '购方开户行及账号',
    seller_name VARCHAR(200) COMMENT '销方名称',
    seller_tax_id VARCHAR(50) COMMENT '销方税号',
    seller_address VARCHAR(500) COMMENT '销方地址电话',
    seller_bank VARCHAR(200) COMMENT '销方开户行及账号',
    status ENUM('pending_review', 'approved', 'rejected', 'exception') DEFAULT 'pending_review' COMMENT '审核状态',
    file_url VARCHAR(500) COMMENT '发票文件URL',
    upload_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '上传时间',
    upload_user_id VARCHAR(36) COMMENT '上传用户ID',
    ai_review_time TIMESTAMP NULL COMMENT 'AI审核时间',
    manual_review_time TIMESTAMP NULL COMMENT '人工审核时间',
    manual_review_user_id VARCHAR(36) COMMENT '人工审核用户ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_code_number (code, number),
    INDEX idx_status (status),
    INDEX idx_upload_time (upload_time),
    INDEX idx_upload_user (upload_user_id),
    INDEX idx_issue_date (issue_date),
    FOREIGN KEY (upload_user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (manual_review_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='发票表';

-- 3. 审核规则表
CREATE TABLE IF NOT EXISTS audit_rules (
    id VARCHAR(36) PRIMARY KEY COMMENT '规则ID',
    category VARCHAR(50) NOT NULL COMMENT '规则分类',
    name VARCHAR(100) NOT NULL COMMENT '规则名称',
    description TEXT COMMENT '规则描述',
    rule_type ENUM('basic', 'amount', 'info', 'business', 'compliance') DEFAULT 'basic' COMMENT '规则类型',
    priority INT DEFAULT 0 COMMENT '优先级',
    is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
    conditions JSON COMMENT '规则条件(JSON格式)',
    action VARCHAR(50) COMMENT '触发动作',
    created_by VARCHAR(36) COMMENT '创建人ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_category (category),
    INDEX idx_is_active (is_active),
    INDEX idx_priority (priority),
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='审核规则表';

-- 4. 审核日志表
CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR(36) PRIMARY KEY COMMENT '日志ID',
    invoice_id VARCHAR(36) NOT NULL COMMENT '发票ID',
    review_type ENUM('ai', 'manual') NOT NULL COMMENT '审核类型',
    review_result ENUM('pass', 'reject') NOT NULL COMMENT '审核结果',
    review_user_id VARCHAR(36) COMMENT '审核人ID(AI审核为NULL)',
    review_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '审核时间',
    remarks TEXT COMMENT '审核备注',
    exception_reasons JSON COMMENT '异常原因(JSON数组)',
    rule_ids JSON COMMENT '触发的规则ID列表(JSON数组)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_invoice (invoice_id),
    INDEX idx_review_type (review_type),
    INDEX idx_review_result (review_result),
    INDEX idx_review_time (review_time),
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
    FOREIGN KEY (review_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='审核日志表';

-- 5. 规则分类表
CREATE TABLE IF NOT EXISTS rule_categories (
    id VARCHAR(36) PRIMARY KEY COMMENT '分类ID',
    name VARCHAR(50) UNIQUE NOT NULL COMMENT '分类名称',
    description TEXT COMMENT '分类描述',
    sort_order INT DEFAULT 0 COMMENT '排序',
    is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_sort_order (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='规则分类表';

-- 6. 系统配置表
CREATE TABLE IF NOT EXISTS system_config (
    id VARCHAR(36) PRIMARY KEY COMMENT '配置ID',
    config_key VARCHAR(100) UNIQUE NOT NULL COMMENT '配置键',
    config_value TEXT COMMENT '配置值',
    config_type VARCHAR(20) DEFAULT 'string' COMMENT '配置类型',
    description TEXT COMMENT '配置描述',
    is_editable BOOLEAN DEFAULT TRUE COMMENT '是否可编辑',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_config_key (config_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统配置表';

-- 7. 操作日志表
CREATE TABLE IF NOT EXISTS operation_logs (
    id VARCHAR(36) PRIMARY KEY COMMENT '日志ID',
    user_id VARCHAR(36) COMMENT '用户ID',
    operation_type VARCHAR(50) COMMENT '操作类型',
    module VARCHAR(50) COMMENT '模块',
    description TEXT COMMENT '操作描述',
    ip_address VARCHAR(50) COMMENT 'IP地址',
    user_agent VARCHAR(500) COMMENT '用户代理',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_user (user_id),
    INDEX idx_operation_type (operation_type),
    INDEX idx_created_at (created_at),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='操作日志表';

-- 8. 统计数据表(用于缓存统计数据)
CREATE TABLE IF NOT EXISTS statistics_cache (
    id VARCHAR(36) PRIMARY KEY COMMENT '统计ID',
    stat_date DATE NOT NULL COMMENT '统计日期',
    total_invoices INT DEFAULT 0 COMMENT '发票总量',
    pending_review INT DEFAULT 0 COMMENT '待审核',
    approved INT DEFAULT 0 COMMENT '已通过',
    rejected INT DEFAULT 0 COMMENT '已拒绝',
    exception INT DEFAULT 0 COMMENT '异常',
    today_uploaded INT DEFAULT 0 COMMENT '今日上传',
    today_reviewed INT DEFAULT 0 COMMENT '今日审核',
    approval_rate DECIMAL(5, 2) DEFAULT 0 COMMENT '通过率',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_stat_date (stat_date),
    INDEX idx_stat_date (stat_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='统计数据缓存表';
