
CREATE TABLE IF NOT EXISTS materials (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL COMMENT '文件显示名称',
  type ENUM('template', 'archive') NOT NULL DEFAULT 'archive' COMMENT '类型：template-空白模板, archive-归档文件',
  category VARCHAR(50) NOT NULL COMMENT '业务分类：场地资产/人员用工/业务运营/财税风控',
  studio_name VARCHAR(255) DEFAULT NULL COMMENT '关联工作室名称（仅archive类型有效）',
  file_path VARCHAR(500) NOT NULL COMMENT '文件存储相对路径',
  file_size INT DEFAULT 0 COMMENT '文件大小(字节)',
  file_format VARCHAR(20) COMMENT '文件扩展名',
  download_count INT DEFAULT 0 COMMENT '下载次数',
  uploaded_by VARCHAR(50) COMMENT '上传人',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_type (type),
  INDEX idx_category (category),
  INDEX idx_studio (studio_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='材料归档库';
