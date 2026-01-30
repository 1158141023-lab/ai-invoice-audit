import db from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * 获取RPA账号列表
 */
export const getRpaAccounts = async (req, res, next) => {
  try {
    const { 
      page = 1, 
      pageSize = 10, 
      keyword = '',
      systemType = '',
      loginStatus = '',
      isEnabled = ''
    } = req.query;

    const offset = (page - 1) * pageSize;
    let whereConditions = [];
    let params = [];

    if (keyword) {
      whereConditions.push('(account_name LIKE ? OR username LIKE ? OR platform_name LIKE ? OR bindperson LIKE ?)');
      params.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`, `%${keyword}%`);
    }

    if (systemType) {
      whereConditions.push('system_type = ?');
      params.push(systemType);
    }

    if (loginStatus) {
      whereConditions.push('login_status = ?');
      params.push(loginStatus);
    }

    if (isEnabled !== '') {
      whereConditions.push('is_enabled = ?');
      params.push(isEnabled === 'true' || isEnabled === '1' ? 1 : 0);
    }

    const whereClause = whereConditions.length > 0 
      ? `WHERE ${whereConditions.join(' AND ')}` 
      : '';

    // 查询总数
    const [countResult] = await db.query(
      `SELECT COUNT(*) as total FROM rpa_accounts ${whereClause}`,
      params
    );
    const total = countResult[0].total;

    // 查询列表数据
    const [rows] = await db.query(
      `SELECT 
        ra.*,
        u.username as created_by_name
      FROM rpa_accounts ra
      LEFT JOIN users u ON ra.created_by = u.id
      ${whereClause}
      ORDER BY ra.created_at DESC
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
 * 获取单个RPA账号详情
 */
export const getRpaAccountById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(
      `SELECT ra.*, u.username as created_by_name
       FROM rpa_accounts ra
       LEFT JOIN users u ON ra.created_by = u.id
       WHERE ra.id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: '账号不存在' });
    }

    res.json({ data: rows[0] });
  } catch (error) {
    next(error);
  }
};

/**
 * 创建RPA账号
 */
export const createRpaAccount = async (req, res, next) => {
  try {
    const {
      accountName,
      systemType,
      platformName,
      username,
      password,
      bindphone,
      bindperson,
      bindpersonIdcard,
      loginStatus = '未验证',
      statusMessage,
      remark,
      isEnabled = true
    } = req.body;

    // 验证必填字段
    if (!accountName || !systemType || !platformName || !username || !password) {
      return res.status(400).json({ 
        error: '账号名称、系统类型、平台名称、登录账号和密码为必填项' 
      });
    }

    const id = uuidv4();

    await db.query(
      `INSERT INTO rpa_accounts (
        id, account_name, system_type, platform_name, username, password,
        bindphone, bindperson, bindperson_idcard, login_status,
        status_message, remark, is_enabled, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id, accountName, systemType, platformName, username, password,
        bindphone, bindperson, bindpersonIdcard, loginStatus,
        statusMessage, remark, isEnabled ? 1 : 0, req.user?.userId
      ]
    );

    const [newRecord] = await db.query(
      'SELECT * FROM rpa_accounts WHERE id = ?',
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
 * 更新RPA账号
 */
export const updateRpaAccount = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      accountName,
      systemType,
      platformName,
      username,
      password,
      bindphone,
      bindperson,
      bindpersonIdcard,
      loginStatus,
      statusMessage,
      remark,
      isEnabled
    } = req.body;

    // 检查记录是否存在
    const [existing] = await db.query(
      'SELECT * FROM rpa_accounts WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: '账号不存在' });
    }

    await db.query(
      `UPDATE rpa_accounts SET
        account_name = COALESCE(?, account_name),
        system_type = COALESCE(?, system_type),
        platform_name = COALESCE(?, platform_name),
        username = COALESCE(?, username),
        password = COALESCE(?, password),
        bindphone = COALESCE(?, bindphone),
        bindperson = COALESCE(?, bindperson),
        bindperson_idcard = COALESCE(?, bindperson_idcard),
        login_status = COALESCE(?, login_status),
        status_message = ?,
        remark = ?,
        is_enabled = COALESCE(?, is_enabled)
      WHERE id = ?`,
      [
        accountName, systemType, platformName, username, password,
        bindphone, bindperson, bindpersonIdcard, loginStatus,
        statusMessage !== undefined ? statusMessage : existing[0].status_message,
        remark !== undefined ? remark : existing[0].remark,
        isEnabled !== undefined ? (isEnabled ? 1 : 0) : null,
        id
      ]
    );

    const [updated] = await db.query(
      'SELECT * FROM rpa_accounts WHERE id = ?',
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
 * 删除RPA账号
 */
export const deleteRpaAccount = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [existing] = await db.query(
      'SELECT * FROM rpa_accounts WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: '账号不存在' });
    }

    await db.query('DELETE FROM rpa_accounts WHERE id = ?', [id]);

    res.json({ message: '删除成功' });
  } catch (error) {
    next(error);
  }
};

/**
 * 更新登录状态
 */
export const updateLoginStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { loginStatus, statusMessage } = req.body;

    const [existing] = await db.query(
      'SELECT * FROM rpa_accounts WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: '账号不存在' });
    }

    await db.query(
      `UPDATE rpa_accounts SET
        login_status = ?,
        status_message = ?,
        last_check_time = NOW()
      WHERE id = ?`,
      [loginStatus, statusMessage, id]
    );

    const [updated] = await db.query(
      'SELECT * FROM rpa_accounts WHERE id = ?',
      [id]
    );

    res.json({ 
      message: '状态更新成功',
      data: updated[0]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 切换启用状态
 */
export const toggleEnabled = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [existing] = await db.query(
      'SELECT * FROM rpa_accounts WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: '账号不存在' });
    }

    const newStatus = existing[0].is_enabled ? 0 : 1;

    await db.query(
      'UPDATE rpa_accounts SET is_enabled = ? WHERE id = ?',
      [newStatus, id]
    );

    const [updated] = await db.query(
      'SELECT * FROM rpa_accounts WHERE id = ?',
      [id]
    );

    res.json({ 
      message: newStatus ? '已启用' : '已禁用',
      data: updated[0]
    });
  } catch (error) {
    next(error);
  }
};
