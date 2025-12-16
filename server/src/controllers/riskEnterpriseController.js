import db from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

// 获取风险企业列表
export const getRiskEnterprises = async (req, res, next) => {
  try {
    const { 
      listType, 
      riskLevel, 
      riskTags, 
      status, 
      search, 
      page = 1, 
      limit = 20,
      sortBy = 'added_at',
      sortOrder = 'DESC'
    } = req.query;
    
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM risk_enterprise_list WHERE 1=1';
    const params = [];

    // 筛选条件
    if (listType && listType !== 'all') {
      query += ' AND list_type = ?';
      params.push(listType);
    }

    if (riskLevel && riskLevel !== 'all') {
      query += ' AND risk_level = ?';
      params.push(riskLevel);
    }

    if (status && status !== 'all') {
      query += ' AND status = ?';
      params.push(status);
    }

    // 风险标签筛选（JSON搜索）
    if (riskTags) {
      const tags = Array.isArray(riskTags) ? riskTags : [riskTags];
      tags.forEach(tag => {
        query += ' AND JSON_CONTAINS(risk_tags, ?)';
        params.push(JSON.stringify(tag));
      });
    }

    // 关键词搜索
    if (search) {
      query += ' AND (enterprise_name LIKE ? OR unified_credit_code LIKE ?)';
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern);
    }

    // 排序
    const validSortFields = ['added_at', 'risk_score', 'hit_count', 'rejection_count', 'last_hit_date'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'added_at';
    const order = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    query += ` ORDER BY ${sortField} ${order}`;

    // 分页
    query += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [enterprises] = await db.query(query, params);

    // 解析JSON字段，安全处理null和空字符串
    const processedEnterprises = enterprises.map(ent => {
      const parseJsonSafely = (value) => {
        if (!value || value === '') return [];
        try {
          return JSON.parse(value);
        } catch (e) {
          console.warn('JSON解析失败:', value, e);
          return [];
        }
      };
      
      return {
        ...ent,
        risk_tags: parseJsonSafely(ent.risk_tags),
        risk_points: parseJsonSafely(ent.risk_points),
        risk_evidence: parseJsonSafely(ent.risk_evidence)
      };
    });

    // 获取总数
    let countQuery = 'SELECT COUNT(*) as total FROM risk_enterprise_list WHERE 1=1';
    const countParams = [];
    
    if (listType && listType !== 'all') {
      countQuery += ' AND list_type = ?';
      countParams.push(listType);
    }
    if (riskLevel && riskLevel !== 'all') {
      countQuery += ' AND risk_level = ?';
      countParams.push(riskLevel);
    }
    if (status && status !== 'all') {
      countQuery += ' AND status = ?';
      countParams.push(status);
    }
    if (riskTags) {
      const tags = Array.isArray(riskTags) ? riskTags : [riskTags];
      tags.forEach(tag => {
        countQuery += ' AND JSON_CONTAINS(risk_tags, ?)';
        countParams.push(JSON.stringify(tag));
      });
    }
    if (search) {
      countQuery += ' AND (enterprise_name LIKE ? OR unified_credit_code LIKE ?)';
      const searchPattern = `%${search}%`;
      countParams.push(searchPattern, searchPattern);
    }

    const [countResult] = await db.query(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      data: processedEnterprises,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

// 获取单个风险企业详情
export const getRiskEnterpriseById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [enterprises] = await db.query(
      'SELECT * FROM risk_enterprise_list WHERE enterprise_id = ?',
      [id]
    );

    if (enterprises.length === 0) {
      return res.status(404).json({ error: '风险企业不存在' });
    }

    const enterprise = enterprises[0];
    
    // 解析JSON字段，安全处理null和空字符串
    const parseJsonSafely = (value) => {
      if (!value || value === '') return [];
      try {
        return JSON.parse(value);
      } catch (e) {
        console.warn('JSON解析失败:', value, e);
        return [];
      }
    };
    
    enterprise.risk_tags = parseJsonSafely(enterprise.risk_tags);
    enterprise.risk_points = parseJsonSafely(enterprise.risk_points);
    enterprise.risk_evidence = parseJsonSafely(enterprise.risk_evidence);

    // 获取操作日志
    const [logs] = await db.query(
      `SELECT * FROM risk_enterprise_log 
       WHERE enterprise_id = ? 
       ORDER BY operation_time DESC 
       LIMIT 50`,
      [id]
    );

    // 获取关联记录
    const [relations] = await db.query(
      `SELECT r.*, i.code as invoice_code, i.number as invoice_number, i.purchaser_name
       FROM risk_enterprise_relation r
       LEFT JOIN invoices i ON r.invoice_id = i.id
       WHERE r.enterprise_id = ?
       ORDER BY r.relation_date DESC
       LIMIT 100`,
      [id]
    );

    // 安全解析JSON字段
    const parseJsonSafelyForLog = (value, defaultValue = null) => {
      if (!value || value === '') return defaultValue;
      if (typeof value === 'object') return value; // 已经是对象了
      try {
        return JSON.parse(value);
      } catch (e) {
        console.warn('日志JSON解析失败:', value, e);
        return defaultValue;
      }
    };

    res.json({
      enterprise,
      logs: logs.map(log => ({
        ...log,
        operation_detail: parseJsonSafelyForLog(log.operation_detail, {}),
        before_data: parseJsonSafelyForLog(log.before_data, null),
        after_data: parseJsonSafelyForLog(log.after_data, null),
        changed_fields: parseJsonSafelyForLog(log.changed_fields, [])
      })),
      relations
    });
  } catch (error) {
    next(error);
  }
};

// 创建风险企业
export const createRiskEnterprise = async (req, res, next) => {
  try {
    const enterpriseData = req.body;
    const id = `ENT${Date.now()}${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

    // 检查是否重复
    const [existing] = await db.query(
      'SELECT enterprise_id FROM risk_enterprise_list WHERE unified_credit_code = ?',
      [enterpriseData.unifiedCreditCode]
    );

    if (existing.length > 0) {
      return res.status(400).json({ error: '该企业已存在于风险名单中' });
    }

    // 计算综合风险评分（基于标签）
    let riskScore = 0;
    if (enterpriseData.riskTags && enterpriseData.riskTags.length > 0) {
      const [tagScores] = await db.query(
        `SELECT risk_score FROM risk_tag_dictionary 
         WHERE tag_code IN (${enterpriseData.riskTags.map(() => '?').join(',')})`,
        enterpriseData.riskTags
      );
      if (tagScores.length > 0) {
        riskScore = Math.max(...tagScores.map(t => t.risk_score));
      }
    }

    // 自动使用第一个风险标签作为主要风险标签（如果前端没有提供）
    // 支持驼峰和下划线命名
    const riskTags = enterpriseData.riskTags || enterpriseData.risk_tags || [];
    const primaryRiskTag = enterpriseData.primaryRiskTag || 
                           enterpriseData.primary_risk_tag ||
                           (riskTags.length > 0 ? riskTags[0] : null);
    
    // 如果仍然为null，根据名单类型设置默认值
    const finalPrimaryRiskTag = primaryRiskTag || 
                                (enterpriseData.listType === '黑名单' || enterpriseData.list_type === '黑名单' ? '虚开发票' : '其他风险');

    await db.query(
      `INSERT INTO risk_enterprise_list (
        enterprise_id, enterprise_name, unified_credit_code, taxpayer_id,
        list_type, list_type_code, risk_tags, primary_risk_tag, risk_level, risk_score,
        legal_representative, registered_capital, establishment_date, business_status,
        industry_category, registered_address, contact_phone,
        risk_description, risk_points, risk_evidence, impact_scope,
        added_by, added_by_role, added_at, status, effective_date, expire_date, is_enabled, data_source
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?, ?, ?, ?, ?)`,
      [
        id,
        enterpriseData.enterpriseName || enterpriseData.enterprise_name,
        enterpriseData.unifiedCreditCode || enterpriseData.unified_credit_code,
        enterpriseData.taxpayerId || enterpriseData.taxpayer_id || enterpriseData.unifiedCreditCode || enterpriseData.unified_credit_code,
        enterpriseData.listType || enterpriseData.list_type,
        enterpriseData.listTypeCode || enterpriseData.list_type_code,
        JSON.stringify(riskTags),
        finalPrimaryRiskTag,
        enterpriseData.riskLevel || enterpriseData.risk_level,
        riskScore,
        enterpriseData.legalRepresentative || enterpriseData.legal_representative,
        enterpriseData.registeredCapital || enterpriseData.registered_capital,
        enterpriseData.establishmentDate || enterpriseData.establishment_date,
        enterpriseData.businessStatus || enterpriseData.business_status,
        enterpriseData.industryCategory || enterpriseData.industry_category,
        enterpriseData.registeredAddress || enterpriseData.registered_address,
        enterpriseData.contactPhone || enterpriseData.contact_phone,
        enterpriseData.riskDescription || enterpriseData.risk_description,
        JSON.stringify(enterpriseData.riskPoints || enterpriseData.risk_points || []),
        JSON.stringify(enterpriseData.riskEvidence || enterpriseData.risk_evidence || []),
        enterpriseData.impactScope || enterpriseData.impact_scope,
        req.user?.username || 'system',
        req.user?.role || 'admin',
        'active',
        enterpriseData.effectiveDate || enterpriseData.effective_date || new Date(),
        enterpriseData.expireDate || enterpriseData.expire_date || null,
        true,
        enterpriseData.dataSource || enterpriseData.data_source || '人工添加'
      ]
    );

    // 记录操作日志
    const logId = `LOG${Date.now()}${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    await db.query(
      `INSERT INTO risk_enterprise_log (
        log_id, enterprise_id, enterprise_name, operation_type, operation_detail,
        operator, operator_role, operation_time, operation_reason
      ) VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), ?)`,
      [
        logId,
        id,
        enterpriseData.enterpriseName || enterpriseData.enterprise_name,
        '新增',
        JSON.stringify({
          action: 'create',
          listType: enterpriseData.listType || enterpriseData.list_type,
          riskTags: enterpriseData.riskTags || enterpriseData.risk_tags || []
        }),
        req.user?.username || 'system',
        req.user?.role || 'admin',
        enterpriseData.operationReason || enterpriseData.operation_reason || '新增风险企业'
      ]
    );

    const [newEnterprise] = await db.query(
      'SELECT * FROM risk_enterprise_list WHERE enterprise_id = ?',
      [id]
    );

    res.status(201).json(newEnterprise[0]);
  } catch (error) {
    next(error);
  }
};

// 更新风险企业
export const updateRiskEnterprise = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // 获取更新前的数据
    const [beforeData] = await db.query(
      'SELECT * FROM risk_enterprise_list WHERE enterprise_id = ?',
      [id]
    );

    if (beforeData.length === 0) {
      return res.status(404).json({ error: '风险企业不存在' });
    }

    // 构建更新语句
    const updateFields = [];
    const params = [];

    if (updates.enterpriseName) {
      updateFields.push('enterprise_name = ?');
      params.push(updates.enterpriseName);
    }
    if (updates.listType) {
      updateFields.push('list_type = ?', 'list_type_code = ?');
      params.push(updates.listType, updates.listTypeCode);
    }
    if (updates.riskTags) {
      updateFields.push('risk_tags = ?');
      params.push(JSON.stringify(updates.riskTags));
      
      // 如果没有提供primaryRiskTag，自动使用第一个风险标签
      if (!updates.primaryRiskTag && updates.riskTags.length > 0) {
        updateFields.push('primary_risk_tag = ?');
        params.push(updates.riskTags[0]);
      }
    }
    if (updates.primaryRiskTag) {
      updateFields.push('primary_risk_tag = ?');
      params.push(updates.primaryRiskTag);
    }
    if (updates.riskLevel) {
      updateFields.push('risk_level = ?');
      params.push(updates.riskLevel);
    }
    if (updates.riskScore !== undefined) {
      updateFields.push('risk_score = ?');
      params.push(updates.riskScore);
    }
    if (updates.riskDescription) {
      updateFields.push('risk_description = ?');
      params.push(updates.riskDescription);
    }
    if (updates.riskPoints) {
      updateFields.push('risk_points = ?');
      params.push(JSON.stringify(updates.riskPoints));
    }
    if (updates.status) {
      updateFields.push('status = ?');
      params.push(updates.status);
    }
    if (updates.isEnabled !== undefined || updates.is_enabled !== undefined) {
      updateFields.push('is_enabled = ?');
      params.push(updates.isEnabled !== undefined ? updates.isEnabled : updates.is_enabled);
    }

    updateFields.push('updated_by = ?', 'updated_at = NOW()');
    params.push(req.user?.username || 'system');
    params.push(id);

    if (updateFields.length > 2) {
      await db.query(
        `UPDATE risk_enterprise_list SET ${updateFields.join(', ')} WHERE enterprise_id = ?`,
        params
      );
    }

    // 记录操作日志
    const logId = `LOG${Date.now()}${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    await db.query(
      `INSERT INTO risk_enterprise_log (
        log_id, enterprise_id, enterprise_name, operation_type, operation_detail,
        before_data, operator, operator_role, operation_time, operation_reason
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?)`,
      [
        logId,
        id,
        updates.enterpriseName || beforeData[0].enterprise_name,
        '修改',
        JSON.stringify({ updates: Object.keys(updates) }),
        JSON.stringify(beforeData[0]),
        req.user?.username || 'system',
        req.user?.role || 'admin',
        updates.operationReason || '更新风险企业信息'
      ]
    );

    const [updated] = await db.query(
      'SELECT * FROM risk_enterprise_list WHERE enterprise_id = ?',
      [id]
    );

    res.json(updated[0]);
  } catch (error) {
    next(error);
  }
};

// 删除风险企业
export const deleteRiskEnterprise = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      'DELETE FROM risk_enterprise_list WHERE enterprise_id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: '风险企业不存在' });
    }

    res.json({ message: '风险企业已删除' });
  } catch (error) {
    next(error);
  }
};

// 获取风险标签列表
export const getRiskTags = async (req, res, next) => {
  try {
    const { category, isEnabled } = req.query;

    let query = 'SELECT * FROM risk_tag_dictionary WHERE 1=1';
    const params = [];

    if (category) {
      query += ' AND tag_category = ?';
      params.push(category);
    }

    if (isEnabled !== undefined) {
      query += ' AND is_enabled = ?';
      params.push(isEnabled === 'true');
    }

    query += ' ORDER BY sort_order ASC, tag_id ASC';

    const [tags] = await db.query(query, params);

    res.json(tags);
  } catch (error) {
    next(error);
  }
};

// 获取风险企业统计
export const getRiskEnterpriseStatistics = async (req, res, next) => {
  try {
    // 按名单类型统计
    const [listTypeCounts] = await db.query(`
      SELECT list_type, COUNT(*) as count
      FROM risk_enterprise_list
      WHERE is_enabled = TRUE AND status = 'active'
      GROUP BY list_type
    `);

    // 按风险等级统计
    const [riskLevelCounts] = await db.query(`
      SELECT risk_level, COUNT(*) as count
      FROM risk_enterprise_list
      WHERE is_enabled = TRUE AND status = 'active'
      GROUP BY risk_level
    `);

    // 高频命中企业Top10
    const [topHitEnterprises] = await db.query(`
      SELECT enterprise_id, enterprise_name, list_type, hit_count, last_hit_date
      FROM risk_enterprise_list
      WHERE is_enabled = TRUE
      ORDER BY hit_count DESC
      LIMIT 10
    `);

    // 高拒绝率企业Top10
    const [topRejectionEnterprises] = await db.query(`
      SELECT enterprise_id, enterprise_name, list_type, rejection_count, hit_count,
             ROUND(rejection_count * 100.0 / NULLIF(hit_count, 0), 2) as rejection_rate
      FROM risk_enterprise_list
      WHERE is_enabled = TRUE AND hit_count > 0
      ORDER BY rejection_rate DESC, rejection_count DESC
      LIMIT 10
    `);

    // 本月新增数量
    const [monthlyNew] = await db.query(`
      SELECT COUNT(*) as count
      FROM risk_enterprise_list
      WHERE added_at >= DATE_FORMAT(NOW(), '%Y-%m-01')
    `);

    // 待审核数量
    const [pendingCount] = await db.query(`
      SELECT COUNT(*) as count
      FROM risk_enterprise_list
      WHERE status = 'pending'
    `);

    // 即将失效的企业
    const [expiringEnterprises] = await db.query(`
      SELECT enterprise_id, enterprise_name, list_type, expire_date
      FROM risk_enterprise_list
      WHERE expire_date IS NOT NULL 
      AND expire_date >= NOW()
      AND expire_date <= DATE_ADD(NOW(), INTERVAL 30 DAY)
      ORDER BY expire_date ASC
      LIMIT 10
    `);

    res.json({
      listTypeCounts: listTypeCounts.reduce((acc, item) => {
        acc[item.list_type] = item.count;
        return acc;
      }, {}),
      riskLevelCounts: riskLevelCounts.reduce((acc, item) => {
        acc[item.risk_level] = item.count;
        return acc;
      }, {}),
      topHitEnterprises,
      topRejectionEnterprises,
      monthlyNew: monthlyNew[0].count,
      pendingCount: pendingCount[0].count,
      expiringEnterprises
    });
  } catch (error) {
    next(error);
  }
};

// 检测销售方风险（供规则引擎调用）
export const checkSupplierRisk = async (supplierName, unifiedCreditCode) => {
  try {
    const [enterprises] = await db.query(
      `SELECT * FROM risk_enterprise_list 
       WHERE is_enabled = TRUE 
       AND status = 'active'
       AND (enterprise_name = ? OR unified_credit_code = ?)`,
      [supplierName, unifiedCreditCode]
    );

    if (enterprises.length === 0) {
      return {
        inRiskList: false,
        riskData: null
      };
    }

    const enterprise = enterprises[0];

    // 更新命中次数
    await db.query(
      `UPDATE risk_enterprise_list 
       SET hit_count = hit_count + 1, last_hit_date = NOW()
       WHERE enterprise_id = ?`,
      [enterprise.enterprise_id]
    );

    return {
      inRiskList: true,
      riskData: {
        enterpriseId: enterprise.enterprise_id,
        listType: enterprise.list_type,
        listTypeCode: enterprise.list_type_code,
        riskTags: JSON.parse(enterprise.risk_tags || '[]'),
        riskLevel: enterprise.risk_level,
        riskScore: enterprise.risk_score,
        riskDescription: enterprise.risk_description
      }
    };
  } catch (error) {
    console.error('检测销售方风险失败:', error);
    return {
      inRiskList: false,
      riskData: null
    };
  }
};
