import express from 'express';
import { 
  getMaterials, 
  uploadMaterial, 
  downloadMaterial, 
  updateMaterial,
  deleteMaterial 
} from '../controllers/materialsController.js';
import { upload } from '../middleware/uploadMiddleware.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// 所有路由都需要认证
router.use(authenticateToken);

// 获取列表
router.get('/', getMaterials);

// 上传文件
router.post('/upload', upload.single('file'), uploadMaterial);

// 下载文件
router.get('/download/:id', downloadMaterial);

// 更新材料信息
router.put('/:id', updateMaterial);

// 删除文件
router.delete('/:id', deleteMaterial);

export default router;
