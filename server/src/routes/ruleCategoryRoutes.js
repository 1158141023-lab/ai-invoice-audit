import express from 'express';
import {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
} from '../controllers/ruleCategoryController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// 获取所有规则分类（不需要认证，用于测试）
router.get('/', getAllCategories);

// 获取单个规则分类
router.get('/:id', getCategoryById);

// 创建规则分类
router.post('/', createCategory);

// 更新规则分类
router.put('/:id', updateCategory);

// 删除规则分类
router.delete('/:id', deleteCategory);

export default router;
