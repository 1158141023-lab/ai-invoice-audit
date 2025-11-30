import express from 'express';
import { getStatistics, getTrendData } from '../controllers/statisticsController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/', getStatistics);
router.get('/trends', getTrendData);

export default router;
