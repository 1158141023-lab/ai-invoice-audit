import db from '../config/database.js';
import path from 'path';
import fs from 'fs/promises';
import { existsSync, createReadStream } from 'fs';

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

// 获取材料列表
export const getMaterials = async (req, res, next) => {
  try {
    const { 
      type, 
      category, 
      studio_name, 
      search,
      page = 1, 
      limit = 20 
    } = req.query;

    const offset = (page - 1) * limit;
    let query = 'SELECT * FROM materials WHERE 1=1';
    const params = [];

    if (type) {
      query += ' AND type = ?';
      params.push(type);
    }

    if (category && category !== 'all' && category !== 'undefined' && category !== 'null') {
      query += ' AND category = ?';
      params.push(category);
    }

    if (studio_name && studio_name !== 'undefined' && studio_name !== 'null') {
      query += ' AND studio_name LIKE ?';
      params.push(`%${studio_name}%`);
    }

    if (search && search !== 'undefined' && search !== 'null') {
      query += ' AND (name LIKE ? OR studio_name LIKE ? OR studio_tax_id LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    // 排序：优先按创建时间倒序
    query += ' ORDER BY created_at DESC';

    // 分页
    query += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [rows] = await db.query(query, params);

    // 获取总数
    let countQuery = 'SELECT COUNT(*) as total FROM materials WHERE 1=1';
    const countParams = [];

    if (type) {
      countQuery += ' AND type = ?';
      countParams.push(type);
    }
    if (category && category !== 'all') {
      countQuery += ' AND category = ?';
      countParams.push(category);
    }
    if (studio_name) {
      countQuery += ' AND studio_name LIKE ?';
      countParams.push(`%${studio_name}%`);
    }
    if (search) {
      countQuery += ' AND (name LIKE ? OR studio_name LIKE ? OR studio_tax_id LIKE ?)';
      countParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    const [countResult] = await db.query(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      data: rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

// 上传材料
export const uploadMaterial = async (req, res, next) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ error: '请选择要上传的文件' });
    }

    const { 
      type = 'archive', 
      category, 
      studioName,
      studioTaxId,
      archiveDate,
      validDateStart,
      validDateEnd
    } = req.body;
    
    // 移动文件到最终目录
    const uploadDir = path.join(process.cwd(), 'uploads');
    const targetDir = type === 'template' ? 'templates' : 'archives';
    const finalDir = path.join(uploadDir, targetDir);
    
    // 确保目标目录存在（虽然中间件里检查了，但这更安全）
    try {
      await fs.access(finalDir);
    } catch {
      await fs.mkdir(finalDir, { recursive: true });
    }

    const finalPath = path.join(finalDir, file.filename);
    
    // 从临时目录移动到最终目录
    await fs.rename(file.path, finalPath);

    // 相对路径，用于存库
    const relativePath = path.join(targetDir, file.filename);

    // 修复文件名编码
    const fixedFilename = fixFilename(file.originalname);
    
    const [result] = await db.query(
      `INSERT INTO materials (
        name, type, category, studio_name, studio_tax_id, 
        archive_date, valid_date_start, valid_date_end,
        file_path, file_size, file_format, uploaded_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        fixedFilename,
        type,
        category,
        studioName || null,
        studioTaxId || null,
        archiveDate || null,
        validDateStart || null,
        validDateEnd || null,
        relativePath,
        file.size,
        path.extname(fixedFilename).substring(1), // 去掉点
        req.user?.username || 'system'
      ]
    );

    const [newMaterial] = await db.query('SELECT * FROM materials WHERE id = ?', [result.insertId]);
    res.status(201).json(newMaterial[0]);

  } catch (error) {
    // 如果出错，尝试删除临时文件
    if (req.file) {
      try {
        await fs.unlink(req.file.path);
      } catch (e) {
        console.error('删除临时文件失败:', e);
      }
    }
    next(error);
  }
};

// 下载材料
export const downloadMaterial = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query('SELECT * FROM materials WHERE id = ?', [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ error: '文件不存在' });
    }

    const material = rows[0];
    const filePath = path.join(process.cwd(), 'uploads', material.file_path);

    if (!existsSync(filePath)) {
      return res.status(404).json({ error: '物理文件不存在' });
    }

    // 更新下载次数
    await db.query('UPDATE materials SET download_count = download_count + 1 WHERE id = ?', [id]);

    // 设置响应头
    const disposition = req.query.inline === 'true' ? 'inline' : 'attachment';
    res.setHeader('Content-Disposition', `${disposition}; filename*=UTF-8''${encodeURIComponent(material.name)}`);
    
    // 根据文件扩展名设置 Content-Type
    const ext = path.extname(material.name).toLowerCase();
    let contentType = 'application/octet-stream';
    if (ext === '.pdf') contentType = 'application/pdf';
    else if (ext === '.jpg' || ext === '.jpeg') contentType = 'image/jpeg';
    else if (ext === '.png') contentType = 'image/png';
    else if (ext === '.txt') contentType = 'text/plain';
    else if (ext === '.docx') contentType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    else if (ext === '.doc') contentType = 'application/msword';
    else if (ext === '.xlsx') contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    else if (ext === '.xls') contentType = 'application/vnd.ms-excel';
    
    res.setHeader('Content-Type', contentType);

    const fileStream = createReadStream(filePath);
    fileStream.pipe(res);

  } catch (error) {
    next(error);
  }
};

// 更新材料信息
export const updateMaterial = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { 
      studio_name, 
      studio_tax_id, 
      archive_date, 
      valid_date_start, 
      valid_date_end 
    } = req.body;

    // 检查材料是否存在
    const [rows] = await db.query('SELECT * FROM materials WHERE id = ?', [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ error: '文件不存在' });
    }

    // 更新材料信息
    await db.query(
      `UPDATE materials 
       SET studio_name = ?, 
           studio_tax_id = ?, 
           archive_date = ?, 
           valid_date_start = ?, 
           valid_date_end = ?,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        studio_name || null,
        studio_tax_id || null,
        archive_date || null,
        valid_date_start || null,
        valid_date_end || null,
        id
      ]
    );

    // 返回更新后的材料信息
    const [updatedMaterial] = await db.query('SELECT * FROM materials WHERE id = ?', [id]);
    res.json(updatedMaterial[0]);
  } catch (error) {
    next(error);
  }
};

// 删除材料
export const deleteMaterial = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query('SELECT * FROM materials WHERE id = ?', [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ error: '文件不存在' });
    }

    const material = rows[0];
    
    // 物理删除
    const filePath = path.join(process.cwd(), 'uploads', material.file_path);
    try {
      await fs.unlink(filePath);
    } catch (e) {
      console.warn('物理文件删除失败(可能已丢失):', e.message);
    }

    // 数据库删除
    await db.query('DELETE FROM materials WHERE id = ?', [id]);

    res.json({ message: '文件已删除' });
  } catch (error) {
    next(error);
  }
};
