import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { testConnection } from './config/database.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

// 路由导入
import authRoutes from './routes/authRoutes.js';
import invoiceRoutes from './routes/invoiceRoutes.js';
import statisticsRoutes from './routes/statisticsRoutes.js';
import riskEnterpriseRoutes from './routes/riskEnterpriseRoutes.js';
import ruleCategoryRoutes from './routes/ruleCategoryRoutes.js';
import auditRuleRoutes from './routes/auditRuleRoutes.js';
import expenseCategoryRoutes from './routes/expenseCategoryRoutes.js';
import expenseMappingRoutes from './routes/expenseMappingRoutes.js';
import materialsRoutes from './routes/materialsRoutes.js';
import studioTaxDeductionsRoutes from './routes/studioTaxDeductionsRoutes.js';
import rpaAccountsRoutes from './routes/rpaAccountsRoutes.js';
import rpaTasksRoutes from './routes/rpaTasksRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// 中间件
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000', /^http:\/\/127\.0\.0\.1:\d+$/],
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// API 路由
app.use('/api/auth', authRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/statistics', statisticsRoutes);
app.use('/api/risk-enterprises', riskEnterpriseRoutes);
app.use('/api/rule-categories', ruleCategoryRoutes);
app.use('/api/audit-rules', auditRuleRoutes);
app.use('/api/expense-categories', expenseCategoryRoutes);
app.use('/api/expense-mapping', expenseMappingRoutes);
app.use('/api/materials', materialsRoutes);
app.use('/api/studio-tax-deductions', studioTaxDeductionsRoutes);
app.use('/api/rpa-accounts', rpaAccountsRoutes);
app.use('/api/rpa-tasks', rpaTasksRoutes);

// 错误处理
app.use(notFoundHandler);
app.use(errorHandler);

// 启动服务器
const startServer = async () => {
  try {
    // 测试数据库连接
    const dbConnected = await testConnection();
    
    if (!dbConnected) {
      console.error('⚠️  数据库连接失败，请检查配置');
      process.exit(1);
    }

    app.listen(PORT, () => {
      console.log(`
╔══════════════════════════════════════════╗
║   AI智能审核引擎 - 后端服务已启动        ║
╠══════════════════════════════════════════╣
║   端口: ${PORT}                           
║   环境: ${process.env.NODE_ENV || 'development'}            
║   数据库: ${process.env.DB_NAME}          
╚══════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('启动服务器失败:', error);
    process.exit(1);
  }
};

startServer();
