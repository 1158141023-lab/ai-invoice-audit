import express from 'express';
import {
  getRiskEnterprises,
  getRiskEnterpriseById,
  createRiskEnterprise,
  updateRiskEnterprise,
  deleteRiskEnterprise,
  getRiskTags,
  getRiskEnterpriseStatistics
} from '../controllers/riskEnterpriseController.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// 所有路由都需要认证
router.use(authenticateToken);

// 风险企业管理
router.get('/', getRiskEnterprises); // 所有角色可查看
router.get('/statistics', getRiskEnterpriseStatistics); // 统计数据
router.get('/:id', getRiskEnterpriseById); // 查看详情
router.post('/', authorizeRoles('admin', 'auditor'), createRiskEnterprise); // 仅管理员和审核员可创建
router.put('/:id', authorizeRoles('admin', 'auditor'), updateRiskEnterprise); // 仅管理员和审核员可更新
router.delete('/:id', authorizeRoles('admin'), deleteRiskEnterprise); // 仅管理员可删除

// 风险标签管理
router.get('/tags/list', getRiskTags); // 获取风险标签列表

export default router;
