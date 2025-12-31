import fetch from 'node-fetch';

const API_BASE = 'http://localhost:3001/api';

// 模拟登录获取token（如果需要的话）
async function getToken() {
  try {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'admin',
        password: 'admin123'
      })
    });
    const data = await response.json();
    return data.token;
  } catch (error) {
    console.log('⚠️  无法获取token，尝试不使用认证...');
    return null;
  }
}

async function insertMockData() {
  console.log('开始通过后端API插入mock数据...\n');

  const mockData = [
    {
      studioName: '星光传媒工作室',
      studioTaxId: '91110000MA01234567',
      year: 2024,
      totalIncome: 5000000.00,
      totalDeduction: 1200000.00,
      taxRate: 20.00
    },
    {
      studioName: '梦想娱乐工作室',
      studioTaxId: '91110000MA01234568',
      year: 2024,
      totalIncome: 3500000.00,
      totalDeduction: 800000.00,
      taxRate: 20.00
    },
    {
      studioName: '繁星文化工作室',
      studioTaxId: '91110000MA01234569',
      year: 2024,
      totalIncome: 2800000.00,
      totalDeduction: 650000.00,
      taxRate: 15.00
    },
    {
      studioName: '星光传媒工作室',
      studioTaxId: '91110000MA01234567',
      year: 2023,
      totalIncome: 4200000.00,
      totalDeduction: 950000.00,
      taxRate: 20.00
    },
    {
      studioName: '云端传媒工作室',
      studioTaxId: '91110000MA01234570',
      year: 2024,
      totalIncome: 6200000.00,
      totalDeduction: 1500000.00,
      taxRate: 25.00
    }
  ];

  const token = await getToken();
  const headers = {
    'Content-Type': 'application/json'
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let successCount = 0;
  let failCount = 0;

  for (const data of mockData) {
    try {
      const response = await fetch(`${API_BASE}/studio-tax-deductions`, {
        method: 'POST',
        headers,
        body: JSON.stringify(data)
      });

      if (response.ok) {
        successCount++;
        console.log(`✅ 成功插入: ${data.studioName} (${data.year}年)`);
      } else {
        const error = await response.json();
        if (error.error && error.error.includes('已存在')) {
          console.log(`⚠️  已存在: ${data.studioName} (${data.year}年)`);
        } else {
          failCount++;
          console.log(`❌ 插入失败: ${data.studioName} (${data.year}年) - ${error.error || '未知错误'}`);
        }
      }
    } catch (error) {
      failCount++;
      console.log(`❌ 插入失败: ${data.studioName} (${data.year}年) - ${error.message}`);
    }
  }

  console.log('\n' + '='.repeat(50));
  console.log('✅ Mock数据插入完成！');
  console.log(`   成功: ${successCount} 条`);
  console.log(`   失败: ${failCount} 条`);
  console.log('='.repeat(50));
}

// 检查后端服务是否运行
async function checkBackend() {
  try {
    const response = await fetch(`${API_BASE}/../health`);
    if (response.ok) {
      console.log('✅ 后端服务正在运行\n');
      return true;
    }
  } catch (error) {
    console.log('❌ 后端服务未运行，请先启动后端服务：');
    console.log('   cd server && npm run dev\n');
    return false;
  }
}

async function main() {
  const isRunning = await checkBackend();
  if (isRunning) {
    await insertMockData();
  }
}

main();
