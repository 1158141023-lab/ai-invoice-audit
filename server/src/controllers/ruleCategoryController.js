import pool from '../config/database.js';

// 获取所有规则分类
export const getAllCategories = async (req, res) => {
  try {
    const [categories] = await pool.query(
      'SELECT * FROM rule_categories ORDER BY sort_order'
    );
    
    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('获取规则分类失败:', error);
    res.status(500).json({
      success: false,
      error: '获取规则分类失败'
    });
  }
};

// 根据ID获取单个规则分类
export const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const [categories] = await pool.query(
      'SELECT * FROM rule_categories WHERE id = ?',
      [id]
    );
    
    if (categories.length === 0) {
      return res.status(404).json({
        success: false,
        error: '规则分类不存在'
      });
    }
    
    res.json({
      success: true,
      data: categories[0]
    });
  } catch (error) {
    console.error('获取规则分类失败:', error);
    res.status(500).json({
      success: false,
      error: '获取规则分类失败'
    });
  }
};

// 创建新规则分类
export const createCategory = async (req, res) => {
  try {
    const { name, description, sort_order } = req.body;
    
    // 验证必填字段
    if (!name) {
      return res.status(400).json({
        success: false,
        error: '分类名称不能为空'
      });
    }
    
    // 检查名称是否已存在
    const [existing] = await pool.query(
      'SELECT id FROM rule_categories WHERE name = ?',
      [name]
    );
    
    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        error: '该分类名称已存在'
      });
    }
    
    // 生成ID
    const id = `cat-${Date.now()}`;
    
    // 插入数据
    await pool.query(
      'INSERT INTO rule_categories (id, name, description, sort_order) VALUES (?, ?, ?, ?)',
      [id, name, description || '', sort_order || 0]
    );
    
    // 返回新创建的分类
    const [newCategory] = await pool.query(
      'SELECT * FROM rule_categories WHERE id = ?',
      [id]
    );
    
    res.status(201).json({
      success: true,
      data: newCategory[0]
    });
  } catch (error) {
    console.error('创建规则分类失败:', error);
    res.status(500).json({
      success: false,
      error: '创建规则分类失败'
    });
  }
};

// 更新规则分类
export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, sort_order, is_active } = req.body;
    
    // 检查分类是否存在
    const [existing] = await pool.query(
      'SELECT id FROM rule_categories WHERE id = ?',
      [id]
    );
    
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        error: '规则分类不存在'
      });
    }
    
    // 如果更新名称，检查新名称是否与其他分类重复
    if (name) {
      const [duplicate] = await pool.query(
        'SELECT id FROM rule_categories WHERE name = ? AND id != ?',
        [name, id]
      );
      
      if (duplicate.length > 0) {
        return res.status(400).json({
          success: false,
          error: '该分类名称已存在'
        });
      }
    }
    
    // 构建更新语句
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
    if (sort_order !== undefined) {
      updates.push('sort_order = ?');
      values.push(sort_order);
    }
    if (is_active !== undefined) {
      updates.push('is_active = ?');
      values.push(is_active);
    }
    
    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        error: '没有要更新的字段'
      });
    }
    
    values.push(id);
    
    // 执行更新
    await pool.query(
      `UPDATE rule_categories SET ${updates.join(', ')} WHERE id = ?`,
      values
    );
    
    // 返回更新后的分类
    const [updated] = await pool.query(
      'SELECT * FROM rule_categories WHERE id = ?',
      [id]
    );
    
    res.json({
      success: true,
      data: updated[0]
    });
  } catch (error) {
    console.error('更新规则分类失败:', error);
    res.status(500).json({
      success: false,
      error: '更新规则分类失败'
    });
  }
};

// 删除规则分类
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    
    // 检查分类是否存在
    const [existing] = await pool.query(
      'SELECT id FROM rule_categories WHERE id = ?',
      [id]
    );
    
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        error: '规则分类不存在'
      });
    }
    
    // 检查是否有关联的审核规则
    const [rules] = await pool.query(
      'SELECT COUNT(*) as count FROM audit_rules WHERE category = (SELECT name FROM rule_categories WHERE id = ?)',
      [id]
    );
    
    if (rules[0].count > 0) {
      return res.status(400).json({
        success: false,
        error: `该分类下有 ${rules[0].count} 条审核规则，请先删除或转移规则`
      });
    }
    
    // 删除分类
    await pool.query(
      'DELETE FROM rule_categories WHERE id = ?',
      [id]
    );
    
    res.json({
      success: true,
      message: '规则分类已删除'
    });
  } catch (error) {
    console.error('删除规则分类失败:', error);
    res.status(500).json({
      success: false,
      error: '删除规则分类失败'
    });
  }
};
