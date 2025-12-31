import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';

// 修复文件名编码问题：将Latin1编码的文件名转换为UTF-8
function fixFilename(filename) {
  try {
    // 将Latin1编码的字符串转换为Buffer，然后用UTF-8解码
    return Buffer.from(filename, 'latin1').toString('utf8');
  } catch (error) {
    console.error('文件名编码转换失败:', error);
    return filename;
  }
}

// 确保上传目录存在
const uploadDir = path.join(process.cwd(), 'uploads');
const templatesDir = path.join(uploadDir, 'templates');
const archivesDir = path.join(uploadDir, 'archives');

[uploadDir, templatesDir, archivesDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// 配置存储引擎
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // 根据类型决定存储目录
    // 默认存到 archives，如果是模板则存到 templates
    // 这里可以通过 req.body.type 来判断，但 multer 处理时 body 可能还未解析完全
    // 所以简单起见，先统一处理，或者依赖前端传参。
    // 更稳妥的方式是在 controller 里移动文件，这里先统一放到 temp 或者根据字段判断
    // 为了简单，我们暂定所有文件先放 uploads/temp，或者根据约定
    // 这里我们简单逻辑：如果 req.query.type === 'template'
    
    // 注意：multer处理multipart/form-data，req.body在file之后才可用（除非先用multer.none()等）
    // 简化处理：全部存到 uploads/temp，然后在 controller 里 rename/move
    
    const tempDir = path.join(uploadDir, 'temp');
    if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });
    cb(null, tempDir);
  },
  filename: (req, file, cb) => {
    // 保留原始扩展名，文件名前加UUID防止冲突
    const ext = path.extname(file.originalname);
    const uniqueName = `${uuidv4()}${ext}`;
    cb(null, uniqueName);
  }
});

// 文件过滤
const fileFilter = (req, file, cb) => {
  // 支持的格式
  const allowedTypes = [
    'application/msword', // .doc
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
    'application/vnd.ms-excel', // .xls
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
    'application/pdf', // .pdf
    'image/jpeg', // .jpg, .jpeg
    'image/png', // .png
    'application/zip', // .zip
    'application/x-zip-compressed'
  ];
  
  // 也可以简单检查扩展名
  const allowedExts = ['.doc', '.docx', '.xls', '.xlsx', '.pdf', '.jpg', '.jpeg', '.png', '.zip', '.rar'];
  const ext = path.extname(file.originalname).toLowerCase();
  
  if (allowedExts.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('不支持的文件格式'), false);
  }
};

export const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 限制 50MB
  },
  fileFilter: fileFilter
});
