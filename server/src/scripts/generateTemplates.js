import { Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel, Table, TableRow, TableCell, BorderStyle, WidthType } from 'docx';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const TEMPLATES_DIR = path.join(__dirname, '../../uploads/templates');

// 确保目录存在
if (!fs.existsSync(TEMPLATES_DIR)) {
  fs.mkdirSync(TEMPLATES_DIR, { recursive: true });
}

// 通用文档生成函数
async function createDocx(filename, title, contentBlocks) {
  const doc = new Document({
    sections: [{
      properties: {},
      children: [
        new Paragraph({
          text: title,
          heading: HeadingLevel.TITLE,
          alignment: AlignmentType.CENTER,
          spacing: { after: 300 }
        }),
        ...contentBlocks
      ],
    }],
  });

  const buffer = await Packer.toBuffer(doc);
  const filePath = path.join(TEMPLATES_DIR, filename);
  fs.writeFileSync(filePath, buffer);
  console.log(`✅ 已生成: ${filename}`);
  return { filename, size: buffer.length };
}

// 生成《私车公用协议》
async function generateCarAgreement() {
  const content = [
    new Paragraph({
      children: [new TextRun({ text: "甲方（公司）：__________________________", bold: true })],
      spacing: { after: 200 }
    }),
    new Paragraph({
      children: [new TextRun({ text: "乙方（员工）：__________________________ 身份证号：____________________", bold: true })],
      spacing: { after: 400 }
    }),
    new Paragraph({ text: "鉴于乙方因工作需要，经常需使用个人车辆处理公司事务。为规范管理，明确双方权利义务，经协商一致，签订本协议：", spacing: { after: 200 } }),
    
    new Paragraph({ text: "一、车辆信息", heading: HeadingLevel.HEADING_1 }),
    new Paragraph({ text: "车牌号：__________ 品牌型号：__________ 所有人：乙方本人", spacing: { after: 200 } }),

    new Paragraph({ text: "二、合作模式", heading: HeadingLevel.HEADING_1 }),
    new Paragraph({ text: "双方确认采用“无偿借用 + 费用报销”模式。甲方不向乙方支付车辆租金，但在公用期间产生的相关费用由甲方承担。", spacing: { after: 200 } }),

    new Paragraph({ text: "三、报销范围（仅限“油/路/停”）", heading: HeadingLevel.HEADING_1 }),
    new Paragraph({ text: "1. 燃油费：乙方需提供正规增值税发票，且时间与公出记录相符。", bullet: { level: 0 } }),
    new Paragraph({ text: "2. 过路过桥费：凭ETC记录单或通行费发票报销。", bullet: { level: 0 } }),
    new Paragraph({ text: "3. 停车费：凭正规停车发票报销。", bullet: { level: 0 } }),
    new Paragraph({ text: "4. 特别说明：车辆保险费、年检费、维修保养费、车船税及交通违章罚款均由乙方自行承担，公司不予报销。", bold: true, spacing: { after: 200 } }),

    new Paragraph({ text: "四、责任界定", heading: HeadingLevel.HEADING_1 }),
    new Paragraph({ text: "私车公用期间发生交通事故，造成车辆损坏或第三人及其财产损失的，由驾驶员（乙方）承担相关责任，甲方不承担连带赔偿责任。", spacing: { after: 200 } }),

    new Paragraph({ text: "五、生效与期限", heading: HeadingLevel.HEADING_1 }),
    new Paragraph({ text: "本协议自签字之日起生效，有效期一年。期满无异议自动顺延。", spacing: { after: 400 } }),

    new Paragraph({
      children: [
        new TextRun({ text: "甲方签字（盖章）：                      乙方签字：", bold: true })
      ],
      spacing: { before: 800 }
    }),
    new Paragraph({
      children: [
        new TextRun({ text: "日期：____年__月__日                    日期：____年__月__日" })
      ]
    })
  ];
  return createDocx('私车公用协议_标准版.docx', '私车公用协议', content);
}

// 生成《主播业务合作协议》
async function generateAnchorAgreement() {
  const content = [
    new Paragraph({
      children: [new TextRun({ text: "甲方（MCN/平台）：__________________________", bold: true })],
      spacing: { after: 200 }
    }),
    new Paragraph({
      children: [new TextRun({ text: "乙方（工作室）：__________________________ 负责人：____________________", bold: true })],
      spacing: { after: 400 }
    }),
    new Paragraph({ text: "甲乙双方本着平等互利原则，就乙方为甲方提供网络直播/演艺服务事宜，达成如下商业合作协议：", spacing: { after: 200 } }),

    new Paragraph({ text: "一、合作性质", heading: HeadingLevel.HEADING_1 }),
    new Paragraph({ text: "双方确认为平等商事合作关系，不构成劳动、劳务派遣或雇佣关系。乙方自行负责其工作人员的社保、公积金及个税申报。", spacing: { after: 200 } }),

    new Paragraph({ text: "二、结算方式（对公结算）", heading: HeadingLevel.HEADING_1 }),
    new Paragraph({ text: "1. 乙方应通过其设立的个体工商户（工作室）或个人独资企业银行账户进行收款。", bullet: { level: 0 } }),
    new Paragraph({ text: "2. 乙方需向甲方开具正规增值税发票（项目：现代服务-直播服务费/演艺服务费）。", bullet: { level: 0 } }),
    new Paragraph({ text: "3. 若乙方未能提供合规发票，甲方有权暂缓支付服务费。", bullet: { level: 0 } }),

    new Paragraph({ text: "三、税务合规承诺", heading: HeadingLevel.HEADING_1 }),
    new Paragraph({ text: "乙方承诺依法诚信纳税。若因乙方偷逃税款导致甲方受到税务机关处罚或牵连的，乙方应全额赔偿甲方因此遭受的损失（包括但不限于补税款、滞纳金、罚款及律师费）。", spacing: { after: 200 } }),

    new Paragraph({ text: "四、账号归属", heading: HeadingLevel.HEADING_1 }),
    new Paragraph({ text: "合作期间使用的直播账号（ID:__________）归甲方所有，粉丝数据及衍生资产属于甲方商业机密。", spacing: { after: 200 } }),

    new Paragraph({
      children: [
        new TextRun({ text: "甲方代表签字：                          乙方代表签字：", bold: true })
      ],
      spacing: { before: 800 }
    })
  ];
  return createDocx('主播业务合作协议_对公版.docx', '主播业务合作协议', content);
}

// 生成《业务真实性承诺书》
async function generateCommitment() {
  const content = [
    new Paragraph({
      children: [new TextRun({ text: "致：__________________________（代理记账服务方）", bold: true })],
      spacing: { after: 400 }
    }),
    new Paragraph({ text: "本单位/本人郑重承诺，在委托贵司办理代理记账及报税业务期间，严格遵守《会计法》、《税收征收管理法》等法律法规，并做出如下承诺：", spacing: { after: 200 } }),

    new Paragraph({ text: "一、业务真实性", heading: HeadingLevel.HEADING_1 }),
    new Paragraph({ text: "承诺提供给贵司的所有原始凭证（包括但不限于合同、发票、银行回单、收据）均基于真实发生的业务，绝无虚构交易、资金空转或回流等违法行为。", spacing: { after: 200 } }),

    new Paragraph({ text: "二、发票合规性", heading: HeadingLevel.HEADING_1 }),
    new Paragraph({ text: "1. 承诺取得的进项发票渠道合法，严禁买卖发票、虚开发票。", bullet: { level: 0 } }),
    new Paragraph({ text: "2. 若因上游供应商走逃失联等原因导致发票异常，承诺配合税务机关调查并承担相应的补税及滞纳金责任。", bullet: { level: 0 } }),

    new Paragraph({ text: "三、责任承担", heading: HeadingLevel.HEADING_1 }),
    new Paragraph({ text: "本承诺书一经签署，长期有效（入驻即生效）。若因违反上述承诺导致税务行政处罚、刑事责任或经济损失，概由本单位/本人自行承担，与代理记账服务方无关。", bold: true, spacing: { after: 200 } }),

    new Paragraph({
      children: [
        new TextRun({ text: "承诺单位（公章）：", bold: true })
      ],
      spacing: { before: 600 }
    }),
    new Paragraph({
      children: [
        new TextRun({ text: "法定代表人/实际控制人签字：", bold: true })
      ],
      spacing: { before: 300 }
    }),
    new Paragraph({
      children: [
        new TextRun({ text: "日期：____年__月__日" })
      ],
      spacing: { before: 300 }
    })
  ];
  return createDocx('业务真实性承诺书_入驻版.docx', '业务真实性及合规承诺书', content);
}

async function main() {
  try {
    console.log('🚀 开始生成合规文档模板...');
    
    const file1 = await generateCarAgreement();
    const file2 = await generateAnchorAgreement();
    const file3 = await generateCommitment();

    // 更新数据库
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'ai_invoice_audit'
    });

    // 预置数据映射
    const templates = [
      { 
        name: '私车公用协议（无偿+费用报销）.docx', 
        path: `templates/${file1.filename}`, 
        size: file1.size, 
        category: '场地与资产管理',
        type: 'template'
      },
      { 
        name: '主播业务合作协议（工作室对公结算）.docx', 
        path: `templates/${file2.filename}`, 
        size: file2.size, 
        category: '业务运营管理',
        type: 'template'
      },
      { 
        name: '业务真实性及合规承诺书（入驻版）.docx', 
        path: `templates/${file3.filename}`, 
        size: file3.size, 
        category: '财税风控管理',
        type: 'template'
      }
    ];

    console.log('📝 正在更新数据库记录...');
    
    // 先清理旧的同名或相关测试模板
    await connection.query('DELETE FROM materials WHERE name LIKE ? OR name LIKE ? OR name LIKE ?', 
      ['%私车公用%', '%主播业务%', '%承诺书%']);

    // 插入新记录
    const insertSql = `
      INSERT INTO materials (name, type, category, file_path, file_size, file_format, uploaded_by)
      VALUES ?
    `;
    
    const values = templates.map(t => [t.name, t.type, t.category, t.path, t.size, 'docx', 'system']);
    
    await connection.query(insertSql, [values]);
    
    console.log('✅ 数据库更新成功');
    await connection.end();
    
    console.log('✨ 模板生成与部署完成！');

  } catch (error) {
    console.error('❌ 生成失败:', error);
    process.exit(1);
  }
}

main();
