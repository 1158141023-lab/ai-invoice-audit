import express from 'express';
import {
  getStudioTaxDeductions,
  getStudioTaxDeductionById,
  createStudioTaxDeduction,
  updateStudioTaxDeduction,
  deleteStudioTaxDeduction,
  getYearList
} from '../controllers/studioTaxDeductionsController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// 所有路由都需要认证
router.use(authenticateToken);

// 获取年度列表
router.get('/years', getYearList);

// 获取列表
router.get('/', getStudioTaxDeductions);

// 获取单个记录
router.get('/:id', getStudioTaxDeductionById);

// 创建记录
router.post('/', createStudioTaxDeduction);

// 更新记录
router.put('/:id', updateStudioTaxDeduction);

// 删除记录
router.delete('/:id', deleteStudioTaxDeduction);

export default router;
