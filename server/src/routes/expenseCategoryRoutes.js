import express from 'express';
import {
  getAllExpenseCategories,
  getActiveExpenseCategories,
  getExpenseCategoryById,
  createExpenseCategory,
  updateExpenseCategory,
  deleteExpenseCategory
} from '../controllers/expenseCategoryController.js';

const router = express.Router();

// 获取所有费用分类
router.get('/', getAllExpenseCategories);

// 获取启用的费用分类
router.get('/active', getActiveExpenseCategories);

// 获取单个费用分类
router.get('/:id', getExpenseCategoryById);

// 创建费用分类
router.post('/', createExpenseCategory);

// 更新费用分类
router.put('/:id', updateExpenseCategory);

// 删除费用分类
router.delete('/:id', deleteExpenseCategory);

export default router;
