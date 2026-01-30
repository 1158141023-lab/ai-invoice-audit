import db from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

// 获取所有费用归类明细
export const getAllExpenseMappings = async (req, res) => {
  try {
    const { search, industry, isActive } = req.query;
    
    let query = 'SELECT * FROM expense_mapping WHERE 1=1';
    const params = [];
    
    if (search) {
      query += ' AND (invoice_content LIKE ? OR expense_category LIKE ?)';
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern);
    }
    
    if (industry) {
      query += ' AND industry = ?';
      params.push(industry);
    }
    
    if (isActive !== undefined) {
      query += ' AND is_active = ?';
      params.push(isActive === 'true' ? 1 : 0);
    }
    
    query += ' ORDER BY created_at DESC';
    
    const [mappings] = await db.query(query, params);
    
    res.json({
      success: true,
      data: mappings
    });
  } catch (error) {
    console.error('获取费用归类明细失败:', error);
    res.status(500).json({
      success: false,
      message: '获取费用归类明细失败',
      error: error.message
    });
  }
};

// 获取单个费用归类明细
export const getExpenseMappingById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const [mappings] = await db.query(
      'SELECT * FROM expense_mapping WHERE id = ?',
      [id]
    );
    
    if (mappings.length === 0) {
      return res.status(404).json({
        success: false,
        message: '费用归类明细不存在'
      });
    }
    
    res.json({
      success: true,
      data: mappings[0]
    });
  } catch (error) {
    console.error('获取费用归类明细失败:', error);
    res.status(500).json({
      success: false,
      message: '获取费用归类明细失败',
      error: error.message
    });
  }
};

// 创建费用归类明细
export const createExpenseMapping = async (req, res) => {
  try {
    const {
      invoiceContent,
      taxCode,
      expenseCategory,
      financeType,
      accountSubject,
      industry,
      remark,
      isActive,
      createdBy
    } = req.body;
    
    // 验证必填字段
    if (!invoiceContent || !taxCode || !expenseCategory || !financeType || !accountSubject || !industry) {
      return res.status(400).json({
        success: false,
        message: '请填写所有必填字段'
      });
    }
    
    const id = uuidv4();
    
    await db.query(
      `INSERT INTO expense_mapping (
        id, invoice_content, tax_code, expense_category, 
        finance_type, account_subject, industry, remark, 
        is_active, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        invoiceContent,
        taxCode,
        expenseCategory,
        financeType,
        accountSubject,
        industry,
        remark || null,
        isActive !== undefined ? isActive : true,
        createdBy || '系统用户'
      ]
    );
    
    const [newMapping] = await db.query(
      'SELECT * FROM expense_mapping WHERE id = ?',
      [id]
    );
    
    res.status(201).json({
      success: true,
      message: '费用归类明细创建成功',
      data: newMapping[0]
    });
  } catch (error) {
    console.error('创建费用归类明细失败:', error);
    res.status(500).json({
      success: false,
      message: '创建费用归类明细失败',
      error: error.message
    });
  }
};

// 更新费用归类明细
export const updateExpenseMapping = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      invoiceContent,
      taxCode,
      expenseCategory,
      financeType,
      accountSubject,
      industry,
      remark,
      isActive
    } = req.body;
    
    const updates = [];
    const values = [];
    
    if (invoiceContent !== undefined) {
      updates.push('invoice_content = ?');
      values.push(invoiceContent);
    }
    if (taxCode !== undefined) {
      updates.push('tax_code = ?');
      values.push(taxCode);
    }
    if (expenseCategory !== undefined) {
      updates.push('expense_category = ?');
      values.push(expenseCategory);
    }
    if (financeType !== undefined) {
      updates.push('finance_type = ?');
      values.push(financeType);
    }
    if (accountSubject !== undefined) {
      updates.push('account_subject = ?');
      values.push(accountSubject);
    }
    if (industry !== undefined) {
      updates.push('industry = ?');
      values.push(industry);
    }
    if (remark !== undefined) {
      updates.push('remark = ?');
      values.push(remark);
    }
    if (isActive !== undefined) {
      updates.push('is_active = ?');
      values.push(isActive);
    }
    
    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: '没有要更新的字段'
      });
    }
    
    values.push(id);
    
    const [result] = await db.query(
      `UPDATE expense_mapping SET ${updates.join(', ')} WHERE id = ?`,
      values
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '费用归类明细不存在'
      });
    }
    
    const [updatedMapping] = await db.query(
      'SELECT * FROM expense_mapping WHERE id = ?',
      [id]
    );
    
    res.json({
      success: true,
      message: '费用归类明细更新成功',
      data: updatedMapping[0]
    });
  } catch (error) {
    console.error('更新费用归类明细失败:', error);
    res.status(500).json({
      success: false,
      message: '更新费用归类明细失败',
      error: error.message
    });
  }
};

// 删除费用归类明细
export const deleteExpenseMapping = async (req, res) => {
  try {
    const { id } = req.params;
    
    const [result] = await db.query(
      'DELETE FROM expense_mapping WHERE id = ?',
      [id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '费用归类明细不存在'
      });
    }
    
    res.json({
      success: true,
      message: '费用归类明细删除成功'
    });
  } catch (error) {
    console.error('删除费用归类明细失败:', error);
    res.status(500).json({
      success: false,
      message: '删除费用归类明细失败',
      error: error.message
    });
  }
};

// 根据发票内容查找匹配的费用分类
export const findExpenseCategoryByContent = async (req, res) => {
  try {
    const { invoiceContent } = req.query;
    
    if (!invoiceContent) {
      return res.status(400).json({
        success: false,
        message: '请提供发票内容'
      });
    }
    
    // 精确匹配
    const [exactMatch] = await db.query(
      'SELECT * FROM expense_mapping WHERE invoice_content = ? AND is_active = 1 LIMIT 1',
      [invoiceContent]
    );
    
    if (exactMatch.length > 0) {
      return res.json({
        success: true,
        data: exactMatch[0],
        matchType: 'exact'
      });
    }
    
    // 模糊匹配
    const [fuzzyMatch] = await db.query(
      'SELECT * FROM expense_mapping WHERE invoice_content LIKE ? AND is_active = 1 ORDER BY created_at DESC LIMIT 1',
      [`%${invoiceContent}%`]
    );
    
    if (fuzzyMatch.length > 0) {
      return res.json({
        success: true,
        data: fuzzyMatch[0],
        matchType: 'fuzzy'
      });
    }
    
    res.json({
      success: false,
      message: '未找到匹配的费用分类'
    });
  } catch (error) {
    console.error('查找费用分类失败:', error);
    res.status(500).json({
      success: false,
      message: '查找费用分类失败',
      error: error.message
    });
  }
};
