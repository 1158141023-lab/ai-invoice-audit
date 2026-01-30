import db from '../config/database.js';

async function createRpaAccountsTable() {
  try {
    console.log('开始创建 rpa_accounts 表...');

    await db.query(`
      CREATE TABLE IF NOT EXISTS rpa_accounts (
        id VARCHAR(36) PRIMARY KEY COMMENT '记录ID',
        account_name VARCHAR(100) NOT NULL COMMENT '账号名称/别名',
        system_type ENUM('工商', '税务') NOT NULL COMMENT '系统类型',
        platform_name VARCHAR(100) NOT NULL COMMENT '平台名称',
        username VARCHAR(100) NOT NULL COMMENT '登录账号',
        password VARCHAR(255) NOT NULL COMMENT '登录密码(加密存储)',
        bindphone VARCHAR(20) COMMENT '绑定手机号',
        bindperson VARCHAR(50) COMMENT '绑定人员姓名',
        bindperson_idcard VARCHAR(20) COMMENT '绑定人员身份证号',
        login_status ENUM('正常', '异常', '过期', '未验证') DEFAULT '未验证' COMMENT '登录状态',
        last_login_time DATETIME COMMENT '最后登录时间',
        last_check_time DATETIME COMMENT '最后检测时间',
        status_message VARCHAR(500) COMMENT '状态说明',
        remark TEXT COMMENT '备注',
        is_enabled TINYINT(1) DEFAULT 1 COMMENT '是否启用',
        created_by VARCHAR(36) COMMENT '创建人ID',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
        INDEX idx_system_type (system_type),
        INDEX idx_login_status (login_status),
        INDEX idx_is_enabled (is_enabled),
        INDEX idx_created_at (created_at),
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='RPA账号管理表'
    `);
    console.log('✅ rpa_accounts 表创建成功');

    // 插入示例数据
    const { v4: uuidv4 } = await import('uuid');
    
    const sampleAccounts = [
      {
        id: uuidv4(),
        account_name: '税务局主账号',
        system_type: '税务',
        platform_name: '电子税务局',
        username: 'admin_tax_001',
        password: 'encrypted_password_1',
        bindphone: '13800138001',
        bindperson: '张三',
        bindperson_idcard: '310***********1234',
        login_status: '正常',
        last_login_time: new Date(),
        last_check_time: new Date(),
        status_message: '登录正常',
        is_enabled: 1
      },
      {
        id: uuidv4(),
        account_name: '工商局查询账号',
        system_type: '工商',
        platform_name: '国家企业信用信息公示系统',
        username: 'query_user_001',
        password: 'encrypted_password_2',
        bindphone: '13800138002',
        bindperson: '李四',
        bindperson_idcard: '310***********5678',
        login_status: '正常',
        last_login_time: new Date(),
        last_check_time: new Date(),
        status_message: '登录正常',
        is_enabled: 1
      },
      {
        id: uuidv4(),
        account_name: '税务备用账号',
        system_type: '税务',
        platform_name: '电子税务局',
        username: 'backup_tax_001',
        password: 'encrypted_password_3',
        bindphone: '13800138003',
        bindperson: '王五',
        bindperson_idcard: '310***********9012',
        login_status: '异常',
        last_login_time: null,
        last_check_time: new Date(),
        status_message: '密码已过期，需要重新设置',
        is_enabled: 0
      }
    ];

    for (const account of sampleAccounts) {
      await db.query(
        `INSERT INTO rpa_accounts (
          id, account_name, system_type, platform_name, username, password,
          bindphone, bindperson, bindperson_idcard, login_status,
          last_login_time, last_check_time, status_message, is_enabled
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          account.id, account.account_name, account.system_type, account.platform_name,
          account.username, account.password, account.bindphone, account.bindperson,
          account.bindperson_idcard, account.login_status, account.last_login_time,
          account.last_check_time, account.status_message, account.is_enabled
        ]
      );
    }
    console.log('✅ 示例数据插入成功');

    console.log('✅ 所有操作完成！');
    process.exit(0);
  } catch (error) {
    console.error('❌ 操作失败:', error.message);
    process.exit(1);
  }
}

createRpaAccountsTable();
