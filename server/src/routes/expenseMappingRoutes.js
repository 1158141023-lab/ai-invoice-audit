import express from 'express';
import {
  getAllExpenseMappings,
  getExpenseMappingById,
  createExpenseMapping,
  updateExpenseMapping,
  deleteExpenseMapping,
  findExpenseCategoryByContent
} from '../controllers/expenseMappingController.js';

const router = express.Router();

// 获取所有费用归类明细
router.get('/', getAllExpenseMappings);

// 根据发票内容查找匹配的费用分类
router.get('/find-by-content', findExpenseCategoryByContent);

// 获取单个费用归类明细
router.get('/:id', getExpenseMappingById);

// 创建费用归类明细
router.post('/', createExpenseMapping);

// 更新费用归类明细
router.put('/:id', updateExpenseMapping);

// 删除费用归类明细
router.delete('/:id', deleteExpenseMapping);

export default router;
