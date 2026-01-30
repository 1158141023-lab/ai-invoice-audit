import db from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * 获取工作室费用抵扣列表
 */
export const getStudioTaxDeductions = async (req, res, next) => {
  try {
    const { 
      page = 1, 
      pageSize = 10, 
      studioName = '', 
      taxId = '',
      year = '',
      accountingStatus = ''
    } = req.query;

    const offset = (page - 1) * pageSize;
    let whereConditions = [];
    let params = [];

    if (studioName) {
      whereConditions.push('studio_name LIKE ?');
      params.push(`%${studioName}%`);
    }

    if (taxId) {
      whereConditions.push('studio_tax_id LIKE ?');
      params.push(`%${taxId}%`);
    }

    if (year) {
      whereConditions.push('year = ?');
      params.push(year);
    }

    if (accountingStatus) {
      whereConditions.push('accounting_status = ?');
      params.push(accountingStatus);
    }

    const whereClause = whereConditions.length > 0 
      ? `WHERE ${whereConditions.join(' AND ')}` 
      : '';

    // 查询总数
    const [countResult] = await db.query(
      `SELECT COUNT(*) as total FROM studio_tax_deductions ${whereClause}`,
      params
    );
    const total = countResult[0].total;

    // 查询列表数据
    const [rows] = await db.query(
      `SELECT 
        std.*,
        u.username as created_by_name
      FROM studio_tax_deductions std
      LEFT JOIN users u ON std.created_by = u.id
      ${whereClause}
      ORDER BY std.year DESC, std.created_at DESC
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
 * 获取单个工作室费用抵扣详情
 */
export const getStudioTaxDeductionById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(
      `SELECT 
        std.*,
        u.username as created_by_name
      FROM studio_tax_deductions std
      LEFT JOIN users u ON std.created_by = u.id
      WHERE std.id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: '记录不存在' });
    }

    res.json({ data: rows[0] });
  } catch (error) {
    next(error);
  }
};

/**
 * 创建工作室费用抵扣记录
 */
export const createStudioTaxDeduction = async (req, res, next) => {
  try {
    const {
      studioName,
      studioTaxId,
      year,
      totalIncome = 0,
      totalDeduction = 0,
      taxRate,
      remark,
      accountingStatus = '记账中',
      closedDate,
      paidTax = 0
    } = req.body;

    // 验证必填字段
    if (!studioName || !studioTaxId || !year) {
      return res.status(400).json({ 
        error: '工作室名称、税号和年度为必填项' 
      });
    }

    // 检查是否已存在相同工作室和年度的记录
    const [existing] = await db.query(
      'SELECT id FROM studio_tax_deductions WHERE studio_tax_id = ? AND year = ?',
      [studioTaxId, year]
    );

    if (existing.length > 0) {
      return res.status(400).json({ 
        error: '该工作室在此年度的记录已存在' 
      });
    }

    const id = uuidv4();
    const profit = parseFloat(totalIncome) - parseFloat(totalDeduction);
    const taxAmount = taxRate ? (profit * parseFloat(taxRate) / 100) : null;

    await db.query(
      `INSERT INTO studio_tax_deductions (
        id, studio_name, studio_tax_id, year, 
        total_income, total_deduction, profit, 
        tax_rate, tax_amount, paid_tax, remark, accounting_status, closed_date, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id, studioName, studioTaxId, year,
        totalIncome, totalDeduction, profit,
        taxRate, taxAmount, paidTax, remark, accountingStatus, closedDate, req.user?.userId
      ]
    );

    const [newRecord] = await db.query(
      'SELECT * FROM studio_tax_deductions WHERE id = ?',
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
 * 更新工作室费用抵扣记录
 */
export const updateStudioTaxDeduction = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      studioName,
      studioTaxId,
      year,
      totalIncome,
      totalDeduction,
      taxRate,
      remark,
      accountingStatus,
      closedDate,
      paidTax
    } = req.body;

    // 检查记录是否存在
    const [existing] = await db.query(
      'SELECT * FROM studio_tax_deductions WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: '记录不存在' });
    }

    // 如果修改了税号或年度，检查是否与其他记录冲突
    if (studioTaxId && year) {
      const [conflict] = await db.query(
        'SELECT id FROM studio_tax_deductions WHERE studio_tax_id = ? AND year = ? AND id != ?',
        [studioTaxId, year, id]
      );

      if (conflict.length > 0) {
        return res.status(400).json({ 
          error: '该工作室在此年度的记录已存在' 
        });
      }
    }

    const profit = parseFloat(totalIncome || existing[0].total_income) - 
                   parseFloat(totalDeduction || existing[0].total_deduction);
    const finalTaxRate = taxRate !== undefined ? taxRate : existing[0].tax_rate;
    const taxAmount = finalTaxRate ? (profit * parseFloat(finalTaxRate) / 100) : null;

    await db.query(
      `UPDATE studio_tax_deductions SET
        studio_name = COALESCE(?, studio_name),
        studio_tax_id = COALESCE(?, studio_tax_id),
        year = COALESCE(?, year),
        total_income = COALESCE(?, total_income),
        total_deduction = COALESCE(?, total_deduction),
        profit = ?,
        tax_rate = ?,
        tax_amount = ?,
        paid_tax = COALESCE(?, paid_tax),
        remark = COALESCE(?, remark),
        accounting_status = COALESCE(?, accounting_status),
        closed_date = ?
      WHERE id = ?`,
      [
        studioName, studioTaxId, year,
        totalIncome, totalDeduction, profit,
        finalTaxRate, taxAmount, paidTax, remark,
        accountingStatus, closedDate !== undefined ? closedDate : existing[0].closed_date, id
      ]
    );

    const [updated] = await db.query(
      'SELECT * FROM studio_tax_deductions WHERE id = ?',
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
 * 删除工作室费用抵扣记录
 */
export const deleteStudioTaxDeduction = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [existing] = await db.query(
      'SELECT * FROM studio_tax_deductions WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: '记录不存在' });
    }

    await db.query('DELETE FROM studio_tax_deductions WHERE id = ?', [id]);

    res.json({ message: '删除成功' });
  } catch (error) {
    next(error);
  }
};

/**
 * 获取年度列表（用于筛选）
 */
export const getYearList = async (req, res, next) => {
  try {
    const [rows] = await db.query(
      'SELECT DISTINCT year FROM studio_tax_deductions ORDER BY year DESC'
    );

    res.json({ data: rows.map(r => r.year) });
  } catch (error) {
    next(error);
  }
};
