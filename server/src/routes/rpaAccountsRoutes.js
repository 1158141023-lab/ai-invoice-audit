import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import {
  getRpaAccounts,
  getRpaAccountById,
  createRpaAccount,
  updateRpaAccount,
  deleteRpaAccount,
  updateLoginStatus,
  toggleEnabled
} from '../controllers/rpaAccountsController.js';

const router = express.Router();

// 所有路由都需要认证
router.use(authenticateToken);

// 获取账号列表
router.get('/', getRpaAccounts);

// 获取单个账号详情
router.get('/:id', getRpaAccountById);

// 创建账号
router.post('/', createRpaAccount);

// 更新账号
router.put('/:id', updateRpaAccount);

// 删除账号
router.delete('/:id', deleteRpaAccount);

// 更新登录状态
router.patch('/:id/status', updateLoginStatus);

// 切换启用状态
router.patch('/:id/toggle', toggleEnabled);

export default router;
