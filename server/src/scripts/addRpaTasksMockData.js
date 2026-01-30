import db from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

async function addMockData() {
  try {
    console.log('开始添加 RPA 任务 mock 数据...');

    // 获取已有的账号
    const [accounts] = await db.query('SELECT id, system_type FROM rpa_accounts');
    
    if (accounts.length === 0) {
      console.log('❌ 没有找到账号数据，请先创建账号');
      process.exit(1);
    }

    const taskTypes = {
      '工商': ['个体户注册'],
      '税务': ['开票', '增值税申报', '财务报表申报', '增值税缴款凭证获取', '完税证明开具', '增值税申报表下载']
    };
    
    const statuses = ['待执行', '执行中', '已完成', '失败', '已暂停'];
    
    const generateTaskNo = (type, index) => {
      const date = new Date();
      const dateStr = date.getFullYear().toString() + 
        (date.getMonth() + 1).toString().padStart(2, '0') + 
        date.getDate().toString().padStart(2, '0');
      return `RPA${dateStr}${type === '工商' ? 'GS' : 'SW'}${String(2000 + index).padStart(4, '0')}`;
    };

    for (let i = 0; i < 10; i++) {
      const account = accounts[Math.floor(Math.random() * accounts.length)];
      const types = taskTypes[account.system_type];
      const taskType = types[Math.floor(Math.random() * types.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const now = new Date();
      
      await db.query(
        `INSERT INTO rpa_tasks (
          id, task_no, account_id, system_type, task_type, task_name,
          task_status, priority, params, result, error_message, retry_count,
          scheduled_time, start_time, end_time, callback_status, callback_time
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          uuidv4(),
          generateTaskNo(account.system_type, i),
          account.id,
          account.system_type,
          taskType,
          `${taskType} - 测试任务 ${i + 1}`,
          status,
          Math.floor(Math.random() * 10),
          JSON.stringify({ target: `测试企业${i + 1}`, period: `2024-0${Math.floor(Math.random() * 9) + 1}` }),
          status === '已完成' ? JSON.stringify({ success: true, message: '执行成功' }) : null,
          status === '失败' ? '网络连接超时，请稍后重试' : null,
          status === '失败' ? Math.floor(Math.random() * 3) : 0,
          now,
          ['执行中', '已完成', '失败'].includes(status) ? now : null,
          ['已完成', '失败'].includes(status) ? now : null,
          status === '已完成' ? '回调成功' : '未回调',
          status === '已完成' ? now : null
        ]
      );
      console.log(`✅ 添加任务 ${i + 1}/10: ${taskType} - ${status}`);
    }
    
    console.log('✅ 成功添加 10 条 mock 数据');
    process.exit(0);
  } catch (error) {
    console.error('❌ 添加数据失败:', error.message);
    process.exit(1);
  }
}

addMockData();
