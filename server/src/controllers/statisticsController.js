import db from '../config/database.js';

export const getStatistics = async (req, res, next) => {
  try {
    // 获取总体统计
    const [totals] = await db.query(`
      SELECT 
        COUNT(*) as totalInvoices,
        SUM(CASE WHEN status = 'pending_review' THEN 1 ELSE 0 END) as pendingReview,
        SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved,
        SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected,
        SUM(CASE WHEN status = 'exception' THEN 1 ELSE 0 END) as exception,
        SUM(CASE WHEN DATE(upload_time) = CURDATE() THEN 1 ELSE 0 END) as todayUploaded,
        SUM(CASE WHEN DATE(ai_review_time) = CURDATE() OR DATE(manual_review_time) = CURDATE() THEN 1 ELSE 0 END) as todayReviewed
      FROM invoices
    `);

    const stats = totals[0];
    
    // 计算通过率
    const totalReviewed = stats.approved + stats.rejected;
    stats.approvalRate = totalReviewed > 0 
      ? parseFloat(((stats.approved / totalReviewed) * 100).toFixed(2))
      : 0;

    // 计算AI初审和财务复审结果不一致的数量
    const [inconsistent] = await db.query(`
      SELECT COUNT(*) as count
      FROM invoices
      WHERE ai_audit_result IS NOT NULL 
        AND second_review_status IS NOT NULL
        AND ai_audit_result != second_review_status
    `);

    stats.aiVsManualInconsistent = inconsistent[0].count || 0;
    
    // 计算不一致率（基于已完成复审的发票）
    const [reviewedCount] = await db.query(`
      SELECT COUNT(*) as count
      FROM invoices
      WHERE second_review_status IS NOT NULL
    `);
    
    const totalSecondReviewed = reviewedCount[0].count || 0;
    stats.inconsistentRate = totalSecondReviewed > 0
      ? parseFloat(((stats.aiVsManualInconsistent / totalSecondReviewed) * 100).toFixed(2))
      : 0;

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

export const getTrendData = async (req, res, next) => {
  try {
    const { days = 30 } = req.query;

    const [trends] = await db.query(`
      SELECT 
        DATE(upload_time) as date,
        COUNT(*) as count,
        SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved,
        SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected,
        SUM(CASE WHEN status = 'exception' THEN 1 ELSE 0 END) as exception
      FROM invoices
      WHERE upload_time >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
      GROUP BY DATE(upload_time)
      ORDER BY date ASC
    `, [days]);

    res.json(trends);
  } catch (error) {
    next(error);
  }
};
