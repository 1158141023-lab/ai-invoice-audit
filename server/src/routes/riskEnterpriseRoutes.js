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

// 开发环境暂时关闭认证，生产环境请取消注释
// router.use(authenticateToken);

// 风险企业管理
router.get('/', getRiskEnterprises); // 所有角色可查看
router.get('/statistics', getRiskEnterpriseStatistics); // 统计数据
router.get('/tags/list', getRiskTags); // 获取风险标签列表（必须在 /:id 之前）
router.get('/:id', getRiskEnterpriseById); // 查看详情
router.post('/', createRiskEnterprise); // 创建企业（开发环境暂不需要权限）
router.put('/:id', updateRiskEnterprise); // 更新企业（开发环境暂不需要权限）
router.delete('/:id', deleteRiskEnterprise); // 删除企业（开发环境暂不需要权限）

// 生产环境路由配置（带认证和权限控制）：
// router.post('/', authenticateToken, authorizeRoles('admin', 'auditor'), createRiskEnterprise);
// router.put('/:id', authenticateToken, authorizeRoles('admin', 'auditor'), updateRiskEnterprise);
// router.delete('/:id', authenticateToken, authorizeRoles('admin'), deleteRiskEnterprise);

export default router;
