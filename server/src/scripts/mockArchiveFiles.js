import db from '../config/database.js';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Mock数据：8个已归档文件
const mockArchives = [
  {
    name: '主播业务合作协议-星辰工作室.pdf',
    category: '业务运营管理',
    studio_name: '星辰传媒工作室',
    studio_tax_id: '91110108MA01234567',
    archive_date: '2024-01-15',
    valid_date_start: '2024-01-01',
    valid_date_end: '2024-12-31',
    file_format: 'pdf'
  },
  {
    name: '房屋租赁合同-月光工作室.pdf',
    category: '场地与资产管理',
    studio_name: '月光直播工作室',
    studio_tax_id: '91110108MA01234568',
    archive_date: '2024-02-20',
    valid_date_start: '2024-02-01',
    valid_date_end: '2025-01-31',
    file_format: 'pdf'
  },
  {
    name: '全职劳动合同-李明.docx',
    category: '人员与用工管理',
    studio_name: '星辰传媒工作室',
    studio_tax_id: '91110108MA01234567',
    archive_date: '2024-03-10',
    valid_date_start: '2024-03-01',
    valid_date_end: '2027-02-28',
    file_format: 'docx'
  },
  {
    name: '私车公用协议-张伟.docx',
    category: '财税风控管理',
    studio_name: '阳光娱乐工作室',
    studio_tax_id: '91110108MA01234569',
    archive_date: '2024-04-05',
    valid_date_start: '2024-04-01',
    valid_date_end: '2025-03-31',
    file_format: 'docx'
  },
  {
    name: '业务真实性承诺书-梦想工作室.pdf',
    category: '财税风控管理',
    studio_name: '梦想直播工作室',
    studio_tax_id: '91110108MA01234570',
    archive_date: '2024-05-12',
    valid_date_start: '2024-05-01',
    valid_date_end: '2025-04-30',
    file_format: 'pdf'
  },
  {
    name: '兼职劳务合同-王芳.docx',
    category: '人员与用工管理',
    studio_name: '月光直播工作室',
    studio_tax_id: '91110108MA01234568',
    archive_date: '2024-06-18',
    valid_date_start: '2024-06-01',
    valid_date_end: '2024-11-30',
    file_format: 'docx'
  },
  {
    name: '设备采购合同-摄影器材.pdf',
    category: '场地与资产管理',
    studio_name: '阳光娱乐工作室',
    studio_tax_id: '91110108MA01234569',
    archive_date: '2024-07-22',
    valid_date_start: '2024-07-15',
    valid_date_end: '2024-12-31',
    file_format: 'pdf'
  },
  {
    name: '主播分成协议-赵丽.pdf',
    category: '业务运营管理',
    studio_name: '梦想直播工作室',
    studio_tax_id: '91110108MA01234570',
    archive_date: '2024-08-30',
    valid_date_start: '2024-09-01',
    valid_date_end: '2025-08-31',
    file_format: 'pdf'
  }
];

async function createMockArchives() {
  try {
    console.log('开始创建8个已归档文件的mock数据...\n');
    
    // 确保archives目录存在
    const archivesDir = path.join(process.cwd(), 'uploads', 'archives');
    try {
      await fs.access(archivesDir);
    } catch {
      await fs.mkdir(archivesDir, { recursive: true });
      console.log('✅ 创建archives目录\n');
    }
    
    let successCount = 0;
    
    for (let i = 0; i < mockArchives.length; i++) {
      const archive = mockArchives[i];
      const fileNum = i + 1;
      
      console.log(`${fileNum}. 创建: ${archive.name}`);
      
      // 生成唯一的文件名（使用时间戳和索引）
      const timestamp = Date.now();
      const uniqueFileName = `mock_archive_${timestamp}_${fileNum}.${archive.file_format}`;
      const filePath = path.join(archivesDir, uniqueFileName);
      
      // 创建一个简单的占位文件
      const fileContent = `Mock归档文件
文件名: ${archive.name}
工作室: ${archive.studio_name}
税号: ${archive.studio_tax_id}
归档日期: ${archive.archive_date}
有效期: ${archive.valid_date_start} 至 ${archive.valid_date_end}
分类: ${archive.category}

这是一个用于测试的mock文件。
`;
      
      await fs.writeFile(filePath, fileContent, 'utf-8');
      
      // 获取文件大小
      const stats = await fs.stat(filePath);
      const fileSize = stats.size;
      
      // 插入数据库
      const relativePath = path.join('archives', uniqueFileName);
      
      await db.query(
        `INSERT INTO materials (
          name, type, category, studio_name, studio_tax_id,
          archive_date, valid_date_start, valid_date_end,
          file_path, file_size, file_format, uploaded_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          archive.name,
          'archive',
          archive.category,
          archive.studio_name,
          archive.studio_tax_id,
          archive.archive_date,
          archive.valid_date_start,
          archive.valid_date_end,
          relativePath,
          fileSize,
          archive.file_format,
          'system'
        ]
      );
      
      console.log(`   ✅ 已创建文件并插入数据库`);
      console.log(`   - 工作室: ${archive.studio_name}`);
      console.log(`   - 税号: ${archive.studio_tax_id}`);
      console.log(`   - 归档日期: ${archive.archive_date}`);
      console.log(`   - 有效期: ${archive.valid_date_start} 至 ${archive.valid_date_end}`);
      console.log('');
      
      successCount++;
    }
    
    console.log(`\n✅ 成功创建 ${successCount} 个已归档文件的mock数据！`);
    console.log('\n数据分布：');
    console.log('- 星辰传媒工作室: 2个文件');
    console.log('- 月光直播工作室: 2个文件');
    console.log('- 阳光娱乐工作室: 2个文件');
    console.log('- 梦想直播工作室: 2个文件');
    console.log('\n分类分布：');
    console.log('- 业务运营管理: 2个');
    console.log('- 场地与资产管理: 2个');
    console.log('- 人员与用工管理: 2个');
    console.log('- 财税风控管理: 2个');
    
  } catch (error) {
    console.error('❌ 创建失败:', error);
  } finally {
    process.exit(0);
  }
}

createMockArchives();
