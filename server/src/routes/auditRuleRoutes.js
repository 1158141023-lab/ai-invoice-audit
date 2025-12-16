import express from 'express';
import {
  getAllRules,
  getRuleById,
  createRule,
  updateRule,
  deleteRule
} from '../controllers/auditRuleController.js';

const router = express.Router();

// 获取所有审核规则（不需要认证，用于测试）
router.get('/', getAllRules);

// 获取单个审核规则
router.get('/:id', getRuleById);

// 创建审核规则
router.post('/', createRule);

// 更新审核规则
router.put('/:id', updateRule);

// 删除审核规则
router.delete('/:id', deleteRule);

export default router;
