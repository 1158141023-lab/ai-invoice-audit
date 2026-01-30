import db from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';
import { checkSupplierRisk } from './riskEnterpriseController.js';

// 获取发票列表
export const getInvoices = async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM invoices WHERE 1=1';
    const params = [];

    if (status && status !== 'all') {
      query += ' AND status = ?';
      params.push(status);
    }

    if (search) {
      query += ' AND (code LIKE ? OR number LIKE ? OR purchaser_name LIKE ?)';
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern, searchPattern);
    }

    query += ' ORDER BY upload_time DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [invoices] = await db.query(query, params);

    // 获取总数
    let countQuery = 'SELECT COUNT(*) as total FROM invoices WHERE 1=1';
    const countParams = [];
    
    if (status && status !== 'all') {
      countQuery += ' AND status = ?';
      countParams.push(status);
    }
    
    if (search) {
      countQuery += ' AND (code LIKE ? OR number LIKE ? OR purchaser_name LIKE ?)';
      const searchPattern = `%${search}%`;
      countParams.push(searchPattern, searchPattern, searchPattern);
    }

    const [countResult] = await db.query(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      success: true,
      data: invoices,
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

// 获取单个发票详情
export const getInvoiceById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [invoices] = await db.query('SELECT * FROM invoices WHERE id = ?', [id]);

    if (invoices.length === 0) {
      return res.status(404).json({ error: '发票不存在' });
    }

    // 获取审核日志
    const [logs] = await db.query(
      `SELECT al.*, u.username as review_user_name 
       FROM audit_logs al 
       LEFT JOIN users u ON al.review_user_id = u.id 
       WHERE al.invoice_id = ? 
       ORDER BY al.review_time DESC`,
      [id]
    );

    res.json({
      invoice: invoices[0],
      auditLogs: logs
    });
  } catch (error) {
    next(error);
  }
};

// 创建发票
export const createInvoice = async (req, res, next) => {
  try {
    const invoiceData = req.body;
    const id = uuidv4();

    // 检查是否重复
    const [existing] = await db.query(
      'SELECT id FROM invoices WHERE code = ? AND number = ?',
      [invoiceData.code, invoiceData.number]
    );

    if (existing.length > 0) {
      return res.status(400).json({ error: '发票代码和号码已存在' });
    }

    await db.query(
      `INSERT INTO invoices (id, code, number, type, issue_date, amount, tax_amount, total_amount,
       category, invoice_items, purchaser_name, purchaser_tax_id, seller_name, seller_tax_id, status, upload_user_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id, invoiceData.code, invoiceData.number, invoiceData.type, 
        invoiceData.issueDate, invoiceData.amount, invoiceData.taxAmount, 
        invoiceData.totalAmount, invoiceData.category, invoiceData.invoiceItems || null,
        invoiceData.purchaserName, invoiceData.purchaserTaxId, invoiceData.sellerName, 
        invoiceData.sellerTaxId, 'pending_review', req.user.id
      ]
    );

    // 不自动触发AI审核，保持待初审状态
    // await performAIReview(id);

    const [newInvoice] = await db.query('SELECT * FROM invoices WHERE id = ?', [id]);

    res.status(201).json({ success: true, data: newInvoice[0] });
  } catch (error) {
    next(error);
  }
};

// 更新发票状态
export const updateInvoiceStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, remarks } = req.body;

    await db.query(
      'UPDATE invoices SET status = ?, manual_review_time = NOW(), manual_review_user_id = ? WHERE id = ?',
      [status, req.user.id, id]
    );

    // 记录审核日志
    const logId = uuidv4();
    await db.query(
      'INSERT INTO audit_logs (id, invoice_id, review_type, review_result, review_user_id, remarks) VALUES (?, ?, ?, ?, ?, ?)',
      [logId, id, 'manual', status === 'approved' ? 'pass' : 'reject', req.user.id, remarks]
    );

    const [updated] = await db.query('SELECT * FROM invoices WHERE id = ?', [id]);
    res.json(updated[0]);
  } catch (error) {
    next(error);
  }
};

// 删除发票
export const deleteInvoice = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [result] = await db.query('DELETE FROM invoices WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: '发票不存在' });
    }

    res.json({ message: '发票已删除' });
  } catch (error) {
    next(error);
  }
};

// AI审核逻辑（含风险企业检测）
async function performAIReview(invoiceId) {
  const [invoices] = await db.query('SELECT * FROM invoices WHERE id = ?', [invoiceId]);
  const invoice = invoices[0];

  const exceptionReasons = [];
  let status = 'approved';
  let riskScore = 0;

  // ====== 风险企业检测 ======
  const riskCheck = await checkSupplierRisk(
    invoice.seller_name,
    invoice.seller_tax_id
  );

  if (riskCheck.inRiskList) {
    const { riskData } = riskCheck;
    
    // 更新发票的风险字段
    await db.query(
      `UPDATE invoices SET 
       supplier_in_risk_list = TRUE,
       supplier_risk_list_type = ?,
       supplier_risk_tags = ?,
       supplier_risk_score = ?,
       supplier_risk_level = ?
       WHERE id = ?`,
      [
        riskData.listType,
        JSON.stringify(riskData.riskTags),
        riskData.riskScore,
        riskData.riskLevel,
        invoiceId
      ]
    );

    riskScore += riskData.riskScore;

    // 根据名单类型决定审核结果
    if (riskData.listTypeCode === 'BLACKLIST') {
      exceptionReasons.push(`销售方为黑名单企业：${riskData.riskDescription}`);
      status = 'rejected';
    } else if (riskData.listTypeCode === 'GREYLIST') {
      exceptionReasons.push(`销售方为灰名单企业，需人工复核：${riskData.riskDescription}`);
      status = 'exception';
    } else if (riskData.listTypeCode === 'WATCHLIST') {
      exceptionReasons.push(`销售方在观察名单中，请注意：${riskData.riskDescription}`);
      if (status === 'approved') {
        status = 'exception';
      }
    }

    // 记录关联关系
    const relationId = `REL${Date.now()}${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    await db.query(
      `INSERT INTO risk_enterprise_relation (
        relation_id, enterprise_id, relation_type, invoice_id,
        relation_date, invoice_amount, handle_result
      ) VALUES (?, ?, ?, ?, NOW(), ?, ?)`,
      [relationId, riskData.enterpriseId, '发票关联', invoiceId, invoice.amount, status]
    );

    // 更新企业拒绝次数
    if (status === 'rejected') {
      await db.query(
        'UPDATE risk_enterprise_list SET rejection_count = rejection_count + 1 WHERE enterprise_id = ?',
        [riskData.enterpriseId]
      );
    }
  }

  // ====== 其他审核规则 ======
  
  // 规则1: 金额超过10000需人工复核
  if (invoice.amount > 10000) {
    exceptionReasons.push('金额超过10000元需人工复核');
    if (status === 'approved') {
      status = 'exception';
    }
    riskScore += 30;
  }

  // 规则2: 零金额或负金额
  if (invoice.amount <= 0) {
    exceptionReasons.push('发票金额异常');
    status = 'rejected';
    riskScore += 50;
  }

  // 规则3: 税号格式验证
  if (invoice.seller_tax_id && !/^[0-9A-Z]{15,20}$/.test(invoice.seller_tax_id)) {
    exceptionReasons.push('销售方税号格式异常');
    if (status === 'approved') {
      status = 'exception';
    }
    riskScore += 40;
  }

  // 更新发票状态
  await db.query(
    'UPDATE invoices SET status = ?, ai_review_time = NOW() WHERE id = ?',
    [status, invoiceId]
  );

  // 记录审核日志
  const logId = uuidv4();
  await db.query(
    `INSERT INTO audit_logs (id, invoice_id, review_type, review_result, exception_reasons, remarks) 
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      logId, 
      invoiceId, 
      'ai', 
      status === 'approved' ? 'pass' : 'reject', 
      JSON.stringify(exceptionReasons),
      `AI审核完成，风险评分：${riskScore}`
    ]
  );
}
