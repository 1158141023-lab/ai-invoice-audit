import db from '../config/database.js';

async function createRpaTasksTable() {
  try {
    console.log('开始创建 rpa_tasks 表...');

    await db.query(`
      CREATE TABLE IF NOT EXISTS rpa_tasks (
        id VARCHAR(36) PRIMARY KEY COMMENT '任务ID',
        task_no VARCHAR(50) NOT NULL UNIQUE COMMENT '任务单号',
        account_id VARCHAR(36) NOT NULL COMMENT '关联账号ID',
        system_type ENUM('工商', '税务') NOT NULL COMMENT '系统类型',
        task_type VARCHAR(50) NOT NULL COMMENT '任务类型',
        task_name VARCHAR(200) NOT NULL COMMENT '任务名称',
        task_status ENUM('待执行', '执行中', '已暂停', '已完成', '失败', '已取消') DEFAULT '待执行' COMMENT '任务状态',
        priority INT DEFAULT 0 COMMENT '优先级(数字越大优先级越高)',
        params JSON COMMENT '任务参数(JSON格式)',
        result JSON COMMENT '执行结果(JSON格式)',
        error_message TEXT COMMENT '错误信息',
        retry_count INT DEFAULT 0 COMMENT '重试次数',
        max_retry INT DEFAULT 3 COMMENT '最大重试次数',
        scheduled_time DATETIME COMMENT '计划执行时间',
        start_time DATETIME COMMENT '开始执行时间',
        end_time DATETIME COMMENT '结束时间',
        callback_url VARCHAR(500) COMMENT '回调地址',
        callback_status ENUM('未回调', '回调成功', '回调失败') DEFAULT '未回调' COMMENT '回调状态',
        callback_time DATETIME COMMENT '回调时间',
        callback_response TEXT COMMENT '回调响应',
        remark TEXT COMMENT '备注',
        created_by VARCHAR(36) COMMENT '创建人ID',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
        INDEX idx_task_no (task_no),
        INDEX idx_account_id (account_id),
        INDEX idx_system_type (system_type),
        INDEX idx_task_type (task_type),
        INDEX idx_task_status (task_status),
        INDEX idx_created_at (created_at),
        FOREIGN KEY (account_id) REFERENCES rpa_accounts(id) ON DELETE CASCADE,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='RPA任务管理表'
    `);
    console.log('✅ rpa_tasks 表创建成功');

    // 获取已有的账号ID
    const [accounts] = await db.query('SELECT id, system_type FROM rpa_accounts LIMIT 3');
    
    if (accounts.length > 0) {
      const { v4: uuidv4 } = await import('uuid');
      
      // 任务类型定义
      const taskTypes = {
        '工商': ['个体户注册'],
        '税务': ['开票', '增值税申报', '财务报表申报', '增值税缴款凭证获取', '完税证明开具', '增值税申报表下载']
      };

      const statuses = ['待执行', '执行中', '已完成', '失败', '已暂停'];
      
      // 生成任务单号
      const generateTaskNo = (type, index) => {
        const date = new Date();
        const dateStr = date.getFullYear().toString() + 
          (date.getMonth() + 1).toString().padStart(2, '0') + 
          date.getDate().toString().padStart(2, '0');
        return `RPA${dateStr}${type === '工商' ? 'GS' : 'SW'}${String(index).padStart(4, '0')}`;
      };

      let taskIndex = 1;
      const sampleTasks = [];

      for (const account of accounts) {
        const types = taskTypes[account.system_type] || [];
        for (const taskType of types) {
          const status = statuses[Math.floor(Math.random() * statuses.length)];
          const now = new Date();
          
          sampleTasks.push({
            id: uuidv4(),
            task_no: generateTaskNo(account.system_type, taskIndex++),
            account_id: account.id,
            system_type: account.system_type,
            task_type: taskType,
            task_name: `${taskType} - 自动任务`,
            task_status: status,
            priority: Math.floor(Math.random() * 10),
            params: JSON.stringify({ target: '测试企业', period: '2024-01' }),
            result: status === '已完成' ? JSON.stringify({ success: true, message: '执行成功' }) : null,
            error_message: status === '失败' ? '网络连接超时' : null,
            retry_count: status === '失败' ? 2 : 0,
            scheduled_time: now,
            start_time: ['执行中', '已完成', '失败'].includes(status) ? now : null,
            end_time: ['已完成', '失败'].includes(status) ? now : null,
            callback_status: status === '已完成' ? '回调成功' : '未回调',
            callback_time: status === '已完成' ? now : null
          });
        }
      }

      for (const task of sampleTasks) {
        await db.query(
          `INSERT INTO rpa_tasks (
            id, task_no, account_id, system_type, task_type, task_name,
            task_status, priority, params, result, error_message, retry_count,
            scheduled_time, start_time, end_time, callback_status, callback_time
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            task.id, task.task_no, task.account_id, task.system_type, task.task_type, task.task_name,
            task.task_status, task.priority, task.params, task.result, task.error_message, task.retry_count,
            task.scheduled_time, task.start_time, task.end_time, task.callback_status, task.callback_time
          ]
        );
      }
      console.log(`✅ 示例数据插入成功，共 ${sampleTasks.length} 条任务`);
    }

    console.log('✅ 所有操作完成！');
    process.exit(0);
  } catch (error) {
    console.error('❌ 操作失败:', error.message);
    process.exit(1);
  }
}

createRpaTasksTable();
