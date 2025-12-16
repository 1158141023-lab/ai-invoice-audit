import pool from '../config/database.js';

// 获取所有审核规则
export const getAllRules = async (req, res) => {
  try {
    const [rules] = await pool.query(
      'SELECT * FROM audit_rules ORDER BY priority DESC, created_at DESC'
    );
    
    res.json({
      success: true,
      data: rules
    });
  } catch (error) {
    console.error('获取审核规则失败:', error);
    res.status(500).json({
      success: false,
      error: '获取审核规则失败'
    });
  }
};

// 根据ID获取单个审核规则
export const getRuleById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const [rules] = await pool.query(
      'SELECT * FROM audit_rules WHERE id = ?',
      [id]
    );
    
    if (rules.length === 0) {
      return res.status(404).json({
        success: false,
        error: '审核规则不存在'
      });
    }
    
    res.json({
      success: true,
      data: rules[0]
    });
  } catch (error) {
    console.error('获取审核规则失败:', error);
    res.status(500).json({
      success: false,
      error: '获取审核规则失败'
    });
  }
};

// 创建新审核规则
export const createRule = async (req, res) => {
  try {
    const { name, category, description, rule_type, priority, conditions, action } = req.body;
    
    // 验证必填字段
    if (!name || !category) {
      return res.status(400).json({
        success: false,
        error: '规则名称和分类不能为空'
      });
    }
    
    // 生成ID
    const id = `rule-${Date.now()}`;
    
    // 插入数据
    await pool.query(
      `INSERT INTO audit_rules 
      (id, name, category, description, rule_type, priority, is_active, conditions, action, created_by) 
      VALUES (?, ?, ?, ?, ?, ?, TRUE, ?, ?, ?)`,
      [id, name, category, description || '', rule_type || 'basic', 
       priority || 50, JSON.stringify(conditions || {}), action || 'exception', 
       req.user?.userId || 'admin-001']
    );
    
    // 返回新创建的规则
    const [newRule] = await pool.query(
      'SELECT * FROM audit_rules WHERE id = ?',
      [id]
    );
    
    res.status(201).json({
      success: true,
      data: newRule[0]
    });
  } catch (error) {
    console.error('创建审核规则失败:', error);
    res.status(500).json({
      success: false,
      error: '创建审核规则失败'
    });
  }
};

// 更新审核规则
export const updateRule = async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      name, 
      category, 
      description, 
      rule_condition_description,
      rule_type, 
      priority, 
      is_active, 
      conditions, 
      expense_categories,
      action 
    } = req.body;
    
    console.log('📥 后端收到更新请求:', {
      id,
      expense_categories,
      expense_categories_type: typeof expense_categories
    });
    
    // 检查规则是否存在
    const [existing] = await pool.query(
      'SELECT id FROM audit_rules WHERE id = ?',
      [id]
    );
    
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        error: '审核规则不存在'
      });
    }
    
    // 构建更新语句
    const updates = [];
    const values = [];
    
    if (name !== undefined) {
      updates.push('name = ?');
      values.push(name);
    }
    if (category !== undefined) {
      updates.push('category = ?');
      values.push(category);
    }
    if (description !== undefined) {
      updates.push('description = ?');
      values.push(description);
    }
    if (rule_condition_description !== undefined) {
      updates.push('rule_condition_description = ?');
      values.push(rule_condition_description);
    }
    if (rule_type !== undefined) {
      updates.push('rule_type = ?');
      values.push(rule_type);
    }
    if (priority !== undefined) {
      updates.push('priority = ?');
      values.push(priority);
    }
    if (is_active !== undefined) {
      updates.push('is_active = ?');
      values.push(is_active);
    }
    if (conditions !== undefined) {
      updates.push('conditions = ?');
      values.push(typeof conditions === 'string' ? conditions : JSON.stringify(conditions));
    }
    if (expense_categories !== undefined) {
      updates.push('expense_categories = ?');
      const categoryValue = typeof expense_categories === 'string' ? expense_categories : JSON.stringify(expense_categories);
      values.push(categoryValue);
      console.log('💾 准备更新费用分类:', {
        原始值: expense_categories,
        处理后: categoryValue
      });
    }
    if (action !== undefined) {
      updates.push('action = ?');
      values.push(action);
    }
    
    // 添加更新时间
    updates.push('updated_at = NOW()');
    
    if (updates.length === 1) { // 只有 updated_at
      return res.status(400).json({
        success: false,
        error: '没有要更新的字段'
      });
    }
    
    values.push(id);
    
    const sql = `UPDATE audit_rules SET ${updates.join(', ')} WHERE id = ?`;
    console.log('🔧 执行SQL:', sql);
    console.log('📊 SQL参数:', values);
    
    // 执行更新
    const [result] = await pool.query(sql, values);
    
    console.log(`✅ 规则 ${id} 更新成功，影响行数:`, result.affectedRows);
    
    // 返回更新后的规则
    const [updated] = await pool.query(
      'SELECT * FROM audit_rules WHERE id = ?',
      [id]
    );
    
    res.json({
      success: true,
      data: updated[0],
      message: '规则更新成功'
    });
  } catch (error) {
    console.error('更新审核规则失败:', error);
    res.status(500).json({
      success: false,
      error: '更新审核规则失败'
    });
  }
};

// 删除审核规则
export const deleteRule = async (req, res) => {
  try {
    const { id } = req.params;
    
    // 检查规则是否存在
    const [existing] = await pool.query(
      'SELECT id FROM audit_rules WHERE id = ?',
      [id]
    );
    
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        error: '审核规则不存在'
      });
    }
    
    // 删除规则
    await pool.query(
      'DELETE FROM audit_rules WHERE id = ?',
      [id]
    );
    
    res.json({
      success: true,
      message: '审核规则已删除'
    });
  } catch (error) {
    console.error('删除审核规则失败:', error);
    res.status(500).json({
      success: false,
      error: '删除审核规则失败'
    });
  }
};
