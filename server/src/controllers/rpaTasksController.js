import db from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * 获取RPA任务列表
 */
export const getRpaTasks = async (req, res, next) => {
  try {
    const { 
      page = 1, 
      pageSize = 10, 
      keyword = '',
      systemType = '',
      taskType = '',
      taskStatus = '',
      accountId = ''
    } = req.query;

    const offset = (page - 1) * pageSize;
    let whereConditions = [];
    let params = [];

    if (keyword) {
      whereConditions.push('(t.task_no LIKE ? OR t.task_name LIKE ? OR a.account_name LIKE ?)');
      params.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`);
    }

    if (systemType) {
      whereConditions.push('t.system_type = ?');
      params.push(systemType);
    }

    if (taskType) {
      whereConditions.push('t.task_type = ?');
      params.push(taskType);
    }

    if (taskStatus) {
      whereConditions.push('t.task_status = ?');
      params.push(taskStatus);
    }

    if (accountId) {
      whereConditions.push('t.account_id = ?');
      params.push(accountId);
    }

    const whereClause = whereConditions.length > 0 
      ? `WHERE ${whereConditions.join(' AND ')}` 
      : '';

    // 查询总数
    const [countResult] = await db.query(
      `SELECT COUNT(*) as total FROM rpa_tasks t
       LEFT JOIN rpa_accounts a ON t.account_id = a.id
       ${whereClause}`,
      params
    );
    const total = countResult[0].total;

    // 查询列表数据
    const [rows] = await db.query(
      `SELECT 
        t.*,
        a.account_name,
        a.platform_name,
        u.username as created_by_name
      FROM rpa_tasks t
      LEFT JOIN rpa_accounts a ON t.account_id = a.id
      LEFT JOIN users u ON t.created_by = u.id
      ${whereClause}
      ORDER BY t.created_at DESC
      LIMIT ? OFFSET ?`,
      [...params, parseInt(pageSize), offset]
    );

    res.json({
      data: rows,
      pagination: {
        page: parseInt(page),
        pageSize: parseInt(pageSize),
        total
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 获取单个任务详情
 */
export const getRpaTaskById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(
      `SELECT t.*, a.account_name, a.platform_name, u.username as created_by_name
       FROM rpa_tasks t
       LEFT JOIN rpa_accounts a ON t.account_id = a.id
       LEFT JOIN users u ON t.created_by = u.id
       WHERE t.id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: '任务不存在' });
    }

    res.json({ data: rows[0] });
  } catch (error) {
    next(error);
  }
};

/**
 * 获取账号的任务列表
 */
export const getTasksByAccountId = async (req, res, next) => {
  try {
    const { accountId } = req.params;
    const { page = 1, pageSize = 10 } = req.query;

    const offset = (page - 1) * pageSize;

    const [countResult] = await db.query(
      'SELECT COUNT(*) as total FROM rpa_tasks WHERE account_id = ?',
      [accountId]
    );
    const total = countResult[0].total;

    const [rows] = await db.query(
      `SELECT t.*, a.account_name, a.platform_name
       FROM rpa_tasks t
       LEFT JOIN rpa_accounts a ON t.account_id = a.id
       WHERE t.account_id = ?
       ORDER BY t.created_at DESC
       LIMIT ? OFFSET ?`,
      [accountId, parseInt(pageSize), offset]
    );

    res.json({
      data: rows,
      pagination: {
        page: parseInt(page),
        pageSize: parseInt(pageSize),
        total
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 创建任务
 */
export const createRpaTask = async (req, res, next) => {
  try {
    const {
      accountId,
      systemType,
      taskType,
      taskName,
      priority = 0,
      params,
      scheduledTime,
      callbackUrl,
      remark
    } = req.body;

    if (!accountId || !systemType || !taskType || !taskName) {
      return res.status(400).json({ 
        error: '账号、系统类型、任务类型和任务名称为必填项' 
      });
    }

    const id = uuidv4();
    
    // 生成任务单号
    const date = new Date();
    const dateStr = date.getFullYear().toString() + 
      (date.getMonth() + 1).toString().padStart(2, '0') + 
      date.getDate().toString().padStart(2, '0');
    const [maxNo] = await db.query(
      "SELECT task_no FROM rpa_tasks WHERE task_no LIKE ? ORDER BY task_no DESC LIMIT 1",
      [`RPA${dateStr}%`]
    );
    let seq = 1;
    if (maxNo.length > 0) {
      const lastSeq = parseInt(maxNo[0].task_no.slice(-4));
      seq = lastSeq + 1;
    }
    const taskNo = `RPA${dateStr}${systemType === '工商' ? 'GS' : 'SW'}${String(seq).padStart(4, '0')}`;

    await db.query(
      `INSERT INTO rpa_tasks (
        id, task_no, account_id, system_type, task_type, task_name,
        priority, params, scheduled_time, callback_url, remark, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id, taskNo, accountId, systemType, taskType, taskName,
        priority, params ? JSON.stringify(params) : null, 
        scheduledTime || null, callbackUrl, remark, req.user?.userId
      ]
    );

    const [newRecord] = await db.query(
      `SELECT t.*, a.account_name, a.platform_name
       FROM rpa_tasks t
       LEFT JOIN rpa_accounts a ON t.account_id = a.id
       WHERE t.id = ?`,
      [id]
    );

    res.status(201).json({ 
      message: '创建成功',
      data: newRecord[0]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 更新任务
 */
export const updateRpaTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      taskName,
      priority,
      params,
      scheduledTime,
      callbackUrl,
      remark
    } = req.body;

    const [existing] = await db.query(
      'SELECT * FROM rpa_tasks WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: '任务不存在' });
    }

    await db.query(
      `UPDATE rpa_tasks SET
        task_name = COALESCE(?, task_name),
        priority = COALESCE(?, priority),
        params = COALESCE(?, params),
        scheduled_time = COALESCE(?, scheduled_time),
        callback_url = COALESCE(?, callback_url),
        remark = ?
      WHERE id = ?`,
      [
        taskName, priority, params ? JSON.stringify(params) : null,
        scheduledTime, callbackUrl,
        remark !== undefined ? remark : existing[0].remark,
        id
      ]
    );

    const [updated] = await db.query(
      `SELECT t.*, a.account_name, a.platform_name
       FROM rpa_tasks t
       LEFT JOIN rpa_accounts a ON t.account_id = a.id
       WHERE t.id = ?`,
      [id]
    );

    res.json({ 
      message: '更新成功',
      data: updated[0]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 删除任务
 */
export const deleteRpaTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [existing] = await db.query(
      'SELECT * FROM rpa_tasks WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: '任务不存在' });
    }

    await db.query('DELETE FROM rpa_tasks WHERE id = ?', [id]);

    res.json({ message: '删除成功' });
  } catch (error) {
    next(error);
  }
};

/**
 * 暂停任务
 */
export const pauseTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [existing] = await db.query(
      'SELECT * FROM rpa_tasks WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: '任务不存在' });
    }

    if (!['待执行', '执行中'].includes(existing[0].task_status)) {
      return res.status(400).json({ error: '只有待执行或执行中的任务可以暂停' });
    }

    await db.query(
      'UPDATE rpa_tasks SET task_status = ? WHERE id = ?',
      ['已暂停', id]
    );

    const [updated] = await db.query(
      'SELECT * FROM rpa_tasks WHERE id = ?',
      [id]
    );

    res.json({ 
      message: '任务已暂停',
      data: updated[0]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 恢复任务
 */
export const resumeTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [existing] = await db.query(
      'SELECT * FROM rpa_tasks WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: '任务不存在' });
    }

    if (existing[0].task_status !== '已暂停') {
      return res.status(400).json({ error: '只有已暂停的任务可以恢复' });
    }

    await db.query(
      'UPDATE rpa_tasks SET task_status = ? WHERE id = ?',
      ['待执行', id]
    );

    const [updated] = await db.query(
      'SELECT * FROM rpa_tasks WHERE id = ?',
      [id]
    );

    res.json({ 
      message: '任务已恢复',
      data: updated[0]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 重试任务
 */
export const retryTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [existing] = await db.query(
      'SELECT * FROM rpa_tasks WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: '任务不存在' });
    }

    if (existing[0].task_status !== '失败') {
      return res.status(400).json({ error: '只有失败的任务可以重试' });
    }

    await db.query(
      `UPDATE rpa_tasks SET 
        task_status = '待执行',
        retry_count = retry_count + 1,
        error_message = NULL,
        start_time = NULL,
        end_time = NULL
      WHERE id = ?`,
      [id]
    );

    const [updated] = await db.query(
      'SELECT * FROM rpa_tasks WHERE id = ?',
      [id]
    );

    res.json({ 
      message: '任务已重新加入队列',
      data: updated[0]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 手动回调
 */
export const callbackTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [existing] = await db.query(
      'SELECT * FROM rpa_tasks WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: '任务不存在' });
    }

    if (existing[0].task_status !== '已完成') {
      return res.status(400).json({ error: '只有已完成的任务可以回调' });
    }

    // 模拟回调操作
    const callbackUrl = existing[0].callback_url;
    let callbackStatus = '回调成功';
    let callbackResponse = JSON.stringify({ success: true, message: '回调成功' });

    if (!callbackUrl) {
      callbackStatus = '回调失败';
      callbackResponse = JSON.stringify({ success: false, message: '未配置回调地址' });
    }

    await db.query(
      `UPDATE rpa_tasks SET 
        callback_status = ?,
        callback_time = NOW(),
        callback_response = ?
      WHERE id = ?`,
      [callbackStatus, callbackResponse, id]
    );

    const [updated] = await db.query(
      'SELECT * FROM rpa_tasks WHERE id = ?',
      [id]
    );

    res.json({ 
      message: callbackUrl ? '回调成功' : '回调失败：未配置回调地址',
      data: updated[0]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 获取任务类型列表
 */
export const getTaskTypes = async (req, res, next) => {
  try {
    const taskTypes = {
      '工商': ['个体户注册'],
      '税务': ['开票', '增值税申报', '财务报表申报', '增值税缴款凭证获取', '完税证明开具', '增值税申报表下载']
    };

    res.json({ data: taskTypes });
  } catch (error) {
    next(error);
  }
};

/**
 * 获取任务统计
 */
export const getTaskStats = async (req, res, next) => {
  try {
    const { accountId } = req.query;

    let whereClause = '';
    let params = [];

    if (accountId) {
      whereClause = 'WHERE account_id = ?';
      params = [accountId];
    }

    const [stats] = await db.query(
      `SELECT 
        task_status,
        COUNT(*) as count
      FROM rpa_tasks
      ${whereClause}
      GROUP BY task_status`,
      params
    );

    const result = {
      total: 0,
      pending: 0,
      running: 0,
      paused: 0,
      completed: 0,
      failed: 0,
      cancelled: 0
    };

    stats.forEach(item => {
      result.total += item.count;
      switch (item.task_status) {
        case '待执行': result.pending = item.count; break;
        case '执行中': result.running = item.count; break;
        case '已暂停': result.paused = item.count; break;
        case '已完成': result.completed = item.count; break;
        case '失败': result.failed = item.count; break;
        case '已取消': result.cancelled = item.count; break;
      }
    });

    res.json({ data: result });
  } catch (error) {
    next(error);
  }
};
