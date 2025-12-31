import pool from '../config/database.js';

// 获取所有费用分类
export const getAllExpenseCategories = async (req, res) => {
  try {
    const [categories] = await pool.query(
      `SELECT id, name, description, industry, usage_count, is_active, sort_order, created_by, created_at, updated_at
       FROM expense_categories
       ORDER BY sort_order ASC`
    );

    // 将industry字段从JSON字符串解析为数组
    const parsedCategories = categories.map(cat => ({
      ...cat,
      industry: cat.industry ? JSON.parse(cat.industry) : ['通用']
    }));

    res.json({
      success: true,
      data: parsedCategories
    });
  } catch (error) {
    console.error('获取费用分类失败:', error);
    res.status(500).json({
      success: false,
      message: '获取费用分类失败',
      error: error.message
    });
  }
};

// 获取启用的费用分类
export const getActiveExpenseCategories = async (req, res) => {
  try {
    const [categories] = await pool.query(
      `SELECT id, name, description, usage_count, sort_order
       FROM expense_categories
       WHERE is_active = TRUE
       ORDER BY sort_order ASC`
    );

    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('获取启用的费用分类失败:', error);
    res.status(500).json({
      success: false,
      message: '获取启用的费用分类失败',
      error: error.message
    });
  }
};

// 获取单个费用分类
export const getExpenseCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    const [categories] = await pool.query(
      `SELECT id, name, description, industry, usage_count, is_active, sort_order, created_by, created_at, updated_at
       FROM expense_categories
       WHERE id = ?`,
      [id]
    );

    if (categories.length === 0) {
      return res.status(404).json({
        success: false,
        message: '费用分类不存在'
      });
    }

    // 将industry字段从JSON字符串解析为数组
    const category = {
      ...categories[0],
      industry: categories[0].industry ? JSON.parse(categories[0].industry) : ['通用']
    };

    res.json({
      success: true,
      data: category
    });
  } catch (error) {
    console.error('获取费用分类失败:', error);
    res.status(500).json({
      success: false,
      message: '获取费用分类失败',
      error: error.message
    });
  }
};

// 创建费用分类
export const createExpenseCategory = async (req, res) => {
  try {
    const { id, name, description, industry, sort_order, created_by } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: '费用分类名称不能为空'
      });
    }

    // 将industry数组转换为JSON字符串存储
    const industryJson = Array.isArray(industry) ? JSON.stringify(industry) : '["通用"]';

    await pool.query(
      `INSERT INTO expense_categories (id, name, description, industry, sort_order, created_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, name, description || null, industryJson, sort_order || 0, created_by || null]
    );

    res.status(201).json({
      success: true,
      message: '费用分类创建成功',
      data: { id, name }
    });
  } catch (error) {
    console.error('创建费用分类失败:', error);
    
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: '费用分类名称已存在'
      });
    }

    res.status(500).json({
      success: false,
      message: '创建费用分类失败',
      error: error.message
    });
  }
};

// 更新费用分类
export const updateExpenseCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, industry, is_active, sort_order } = req.body;

    const updates = [];
    const values = [];

    if (name !== undefined) {
      updates.push('name = ?');
      values.push(name);
    }
    if (description !== undefined) {
      updates.push('description = ?');
      values.push(description);
    }
    if (industry !== undefined) {
      updates.push('industry = ?');
      // 将industry数组转换为JSON字符串存储
      values.push(Array.isArray(industry) ? JSON.stringify(industry) : industry);
    }
    if (is_active !== undefined) {
      updates.push('is_active = ?');
      values.push(is_active);
    }
    if (sort_order !== undefined) {
      updates.push('sort_order = ?');
      values.push(sort_order);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: '没有要更新的字段'
      });
    }

    values.push(id);

    const [result] = await pool.query(
      `UPDATE expense_categories SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '费用分类不存在'
      });
    }

    res.json({
      success: true,
      message: '费用分类更新成功'
    });
  } catch (error) {
    console.error('更新费用分类失败:', error);
    res.status(500).json({
      success: false,
      message: '更新费用分类失败',
      error: error.message
    });
  }
};

// 删除费用分类
export const deleteExpenseCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query(
      'DELETE FROM expense_categories WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '费用分类不存在'
      });
    }

    res.json({
      success: true,
      message: '费用分类删除成功'
    });
  } catch (error) {
    console.error('删除费用分类失败:', error);
    res.status(500).json({
      success: false,
      message: '删除费用分类失败',
      error: error.message
    });
  }
};
