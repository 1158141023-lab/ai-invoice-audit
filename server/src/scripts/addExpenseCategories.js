import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';

dotenv.config();

async function addExpenseCategories() {
  let connection;

  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: 'ai_invoice_audit'
    });

    console.log('✅ 已连接到数据库\n');

    // 定义费用分类数据（从图片中提取）
    const categories = [
      { name: '租赁费及物业管理费', description: '场地租金、物业管理、水电费等' },
      { name: '咨询服务费', description: '法律、财务、税务等专业咨询服务费用' },
      { name: '主播颜值管理支出', description: '主播形象管理、美容美发等相关支出' },
      { name: '主播所穿服饰品', description: '主播直播所需服装、配饰等' },
      { name: '主播问装修支出', description: '直播间装修、布置等相关支出' },
      { name: '主播技能提升', description: '主播培训、技能学习等费用' },
      { name: '直播必须硬件设备', description: '摄像头、麦克风、灯光等直播设备' },
      { name: '直播办公家具用品', description: '办公桌椅、文具等办公用品' },
      { name: '直播办公场地支出', description: '直播办公场地的相关支出' },
      { name: '业务招待费', description: '客户接待、商务宴请等费用' },
      { name: '业务宣传费', description: '广告投放、推广活动等宣传费用' },
      { name: '投流支出', description: '平台推广、流量采购等投流费用' },
      { name: '其他业务成本', description: '其他与业务相关的成本支出' },
      { name: '萌宠主播相关支出', description: '宠物主播相关的道具、用品等支出' },
      { name: '美食探店相关支出', description: '美食探店、试吃等相关支出' },
      { name: '差旅费', description: '出差交通、住宿、餐饮等费用' },
      { name: '办公费', description: '日常办公所需的各类费用' }
    ];

    console.log(`📋 准备添加 ${categories.length} 条费用分类:\n`);

    // 逐个插入分类
    for (let i = 0; i < categories.length; i++) {
      const category = categories[i];
      const id = `expense-cat-${String(i + 1).padStart(3, '0')}`;
      
      console.log(`${i + 1}. ${category.name}`);
      
      try {
        await connection.query(
          `INSERT INTO expense_categories 
           (id, name, description, usage_count, is_active, sort_order, created_by)
           VALUES (?, ?, ?, 0, TRUE, ?, 'admin-001')`,
          [id, category.name, category.description, i + 1]
        );
        console.log(`   ✅ 添加成功 (${id})`);
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          console.log(`   ⚠️  分类已存在，跳过`);
        } else {
          throw error;
        }
      }
    }

    console.log('\n\n📊 最终验证 - 查询所有费用分类:\n');
    const [allCategories] = await connection.query(
      `SELECT id, name, description, usage_count, is_active 
       FROM expense_categories 
       ORDER BY sort_order`
    );

    allCategories.forEach((cat, index) => {
      console.log(`${index + 1}. ${cat.name}`);
      console.log(`   ID: ${cat.id}, 状态: ${cat.is_active ? '启用' : '禁用'}`);
    });

    console.log(`\n✅ 费用分类添加完成！共 ${allCategories.length} 条分类\n`);

  } catch (error) {
    console.error('❌ 操作失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

addExpenseCategories();
