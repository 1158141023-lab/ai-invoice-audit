import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import {
  getRpaTasks,
  getRpaTaskById,
  getTasksByAccountId,
  createRpaTask,
  updateRpaTask,
  deleteRpaTask,
  pauseTask,
  resumeTask,
  retryTask,
  callbackTask,
  getTaskTypes,
  getTaskStats
} from '../controllers/rpaTasksController.js';

const router = express.Router();

// 所有路由都需要认证
router.use(authenticateToken);

// 获取任务类型列表
router.get('/types', getTaskTypes);

// 获取任务统计
router.get('/stats', getTaskStats);

// 获取任务列表
router.get('/', getRpaTasks);

// 获取账号的任务列表
router.get('/account/:accountId', getTasksByAccountId);

// 获取单个任务详情
router.get('/:id', getRpaTaskById);

// 创建任务
router.post('/', createRpaTask);

// 更新任务
router.put('/:id', updateRpaTask);

// 删除任务
router.delete('/:id', deleteRpaTask);

// 暂停任务
router.patch('/:id/pause', pauseTask);

// 恢复任务
router.patch('/:id/resume', resumeTask);

// 重试任务
router.patch('/:id/retry', retryTask);

// 手动回调
router.patch('/:id/callback', callbackTask);

export default router;
