-- 发票归集功能数据库表结构
-- 创建时间: 2026-01-04
-- 说明: 包含任务管理、采集数据、日志记录等表

-- 1. 发票归集任务表
CREATE TABLE IF NOT EXISTS invoice_collection_tasks (
  id VARCHAR(36) PRIMARY KEY COMMENT '任务ID',
  task_code VARCHAR(50) UNIQUE NOT NULL COMMENT '任务编号，格式：TC+年月日+时分秒+随机数',
  enterprise_id VARCHAR(36) NOT NULL COMMENT '企业ID',
  enterprise_name VARCHAR(200) NOT NULL COMMENT '企业名称',
  enterprise_tax_id VARCHAR(50) NOT NULL COMMENT '企业税号（18位统一社会信用代码）',
  collection_type ENUM('input', 'output') NOT NULL DEFAULT 'input' COMMENT '采集类型：input=进项发票，output=销项发票',
  collection_period ENUM('week', 'month', 'quarter') DEFAULT 'month' COMMENT '采集周期',
  start_date DATE NOT NULL COMMENT '开始日期',
  end_date DATE NOT NULL COMMENT '结束日期',
  status ENUM('pending', 'running', 'completed', 'failed', 'cancelled') NOT NULL DEFAULT 'pending' COMMENT '任务状态',
  total_count INT DEFAULT 0 COMMENT '总票据数',
  success_count INT DEFAULT 0 COMMENT '成功采集数',
  failed_count INT DEFAULT 0 COMMENT '失败数',
  progress INT DEFAULT 0 COMMENT '进度百分比(0-100)',
  created_by VARCHAR(36) NOT NULL COMMENT '创建人ID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  started_at TIMESTAMP NULL COMMENT '开始执行时间',
  completed_at TIMESTAMP NULL COMMENT '完成时间',
  error_message TEXT COMMENT '错误信息',
  remark TEXT COMMENT '备注',
  INDEX idx_status (status),
  INDEX idx_created_at (created_at),
  INDEX idx_enterprise_id (enterprise_id),
  INDEX idx_enterprise_tax_id (enterprise_tax_id),
  INDEX idx_created_by (created_by)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='发票归集任务表';

-- 2. 采集的发票数据表
CREATE TABLE IF NOT EXISTS collected_invoices (
  id VARCHAR(36) PRIMARY KEY COMMENT '记录ID',
  task_id VARCHAR(36) NOT NULL COMMENT '任务ID',
  invoice_code VARCHAR(50) NOT NULL COMMENT '发票代码（12位）',
  invoice_number VARCHAR(50) NOT NULL COMMENT '发票号码（8位）',
  invoice_type VARCHAR(50) NOT NULL COMMENT '发票类型',
  issue_date DATE NOT NULL COMMENT '开票日期',
  amount DECIMAL(15,2) NOT NULL COMMENT '金额',
  tax_amount DECIMAL(15,2) NOT NULL COMMENT '税额',
  total_amount DECIMAL(15,2) NOT NULL COMMENT '价税合计',
  purchaser_name VARCHAR(200) NOT NULL COMMENT '购方名称',
  purchaser_tax_id VARCHAR(50) NOT NULL COMMENT '购方税号',
  seller_name VARCHAR(200) NOT NULL COMMENT '销方名称',
  seller_tax_id VARCHAR(50) NOT NULL COMMENT '销方税号',
  check_code VARCHAR(20) COMMENT '校验码',
  pdf_url VARCHAR(500) COMMENT 'PDF文件路径',
  sync_status ENUM('pending', 'synced', 'failed') NOT NULL DEFAULT 'pending' COMMENT '同步状态',
  sync_invoice_id VARCHAR(36) COMMENT '同步后的发票ID（invoices表的ID）',
  sync_error TEXT COMMENT '同步失败原因',
  collected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '采集时间',
  synced_at TIMESTAMP NULL COMMENT '同步时间',
  UNIQUE KEY uk_task_invoice (task_id, invoice_code, invoice_number),
  INDEX idx_task_id (task_id),
  INDEX idx_sync_status (sync_status),
  INDEX idx_collected_at (collected_at),
  INDEX idx_invoice_code_number (invoice_code, invoice_number),
  FOREIGN KEY (task_id) REFERENCES invoice_collection_tasks(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='采集的发票数据表';

-- 3. 任务执行日志表
CREATE TABLE IF NOT EXISTS task_logs (
  id VARCHAR(36) PRIMARY KEY COMMENT '日志ID',
  task_id VARCHAR(36) NOT NULL COMMENT '任务ID',
  log_type ENUM('info', 'warning', 'error') NOT NULL DEFAULT 'info' COMMENT '日志类型',
  message TEXT NOT NULL COMMENT '日志内容',
  details JSON COMMENT '详细信息（JSON格式）',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX idx_task_id (task_id),
  INDEX idx_log_type (log_type),
  INDEX idx_created_at (created_at),
  FOREIGN KEY (task_id) REFERENCES invoice_collection_tasks(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='任务执行日志表';

-- 4. 企业税务配置表（存储企业的税务局登录信息）
CREATE TABLE IF NOT EXISTS enterprise_tax_configs (
  id VARCHAR(36) PRIMARY KEY COMMENT '配置ID',
  enterprise_id VARCHAR(36) NOT NULL COMMENT '企业ID',
  enterprise_name VARCHAR(200) NOT NULL COMMENT '企业名称',
  tax_id VARCHAR(50) UNIQUE NOT NULL COMMENT '纳税人识别号',
  province VARCHAR(50) NOT NULL COMMENT '省份（如：湖北省）',
  tax_bureau_url VARCHAR(200) COMMENT '税务局网址',
  login_username VARCHAR(100) COMMENT '登录用户名（加密存储）',
  login_password VARCHAR(200) COMMENT '登录密码（AES-256加密）',
  is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
  created_by VARCHAR(36) NOT NULL COMMENT '创建人ID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_enterprise_id (enterprise_id),
  INDEX idx_tax_id (tax_id),
  INDEX idx_province (province)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='企业税务配置表';

-- 5. RPA执行记录表
CREATE TABLE IF NOT EXISTS rpa_execution_logs (
  id VARCHAR(36) PRIMARY KEY COMMENT '执行记录ID',
  task_id VARCHAR(36) NOT NULL COMMENT '任务ID',
  step_name VARCHAR(100) NOT NULL COMMENT '步骤名称（如：登录、查询、下载）',
  step_status ENUM('pending', 'running', 'success', 'failed') NOT NULL DEFAULT 'pending' COMMENT '步骤状态',
  start_time TIMESTAMP NULL COMMENT '开始时间',
  end_time TIMESTAMP NULL COMMENT '结束时间',
  duration_ms INT COMMENT '耗时（毫秒）',
  screenshot_url VARCHAR(500) COMMENT '截图路径（用于调试）',
  error_message TEXT COMMENT '错误信息',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX idx_task_id (task_id),
  INDEX idx_step_status (step_status),
  FOREIGN KEY (task_id) REFERENCES invoice_collection_tasks(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='RPA执行记录表';

-- 插入测试数据（可选）
-- INSERT INTO enterprise_tax_configs (id, enterprise_id, enterprise_name, tax_id, province, tax_bureau_url, created_by)
-- VALUES 
--   (UUID(), 'ent-001', '北京某某科技有限公司', '91110108MA01234567', '北京市', 'https://etax.beijing.chinatax.gov.cn', 'admin'),
--   (UUID(), 'ent-002', '上海某某贸易有限公司', '91310115MA87654321', '上海市', 'https://etax.shanghai.chinatax.gov.cn', 'admin');
