// import { fetch, FormData, Blob } from 'undici';
// Node.js v18+ has native fetch, FormData, and Blob. Using native globals.

const BASE_URL = 'http://localhost:3001/api';
let TOKEN = '';

// 颜色输出
const colors = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m"
};

function log(msg, type = 'info') {
  const color = type === 'success' ? colors.green : 
                type === 'error' ? colors.red : 
                type === 'warn' ? colors.yellow : colors.blue;
  console.log(`${color}[${type.toUpperCase()}] ${msg}${colors.reset}`);
}

async function login() {
  log('正在登录...', 'info');
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'admin123' })
  });

  if (!res.ok) throw new Error(`登录失败: ${res.status}`);
  const data = await res.json();
  TOKEN = data.token;
  log(`登录成功，Token: ${TOKEN.substring(0, 10)}...`, 'success');
}

async function uploadFile() {
  log('测试文件上传...', 'info');
  const formData = new FormData();
  
  // 创建一个模拟文件
  const content = 'This is a test file content for automated testing.';
  const blob = new Blob([content], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  
  formData.append('file', blob, 'auto-test-file.docx');
  formData.append('type', 'archive');
  formData.append('category', '业务运营管理');
  formData.append('studioName', '测试自动化工作室');

  const res = await fetch(`${BASE_URL}/materials/upload`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${TOKEN}`
      // fetch 会自动设置 multipart/form-data 的 boundary，不要手动设置 Content-Type
    },
    body: formData
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`上传失败: ${res.status} - ${err}`);
  }

  const data = await res.json();
  log(`上传成功，文件ID: ${data.id}, 路径: ${data.file_path}`, 'success');
  return data.id;
}

async function getList(expectedId) {
  log('测试列表查询...', 'info');
  const res = await fetch(`${BASE_URL}/materials?type=archive&search=auto-test`, {
    headers: { 'Authorization': `Bearer ${TOKEN}` }
  });

  if (!res.ok) throw new Error(`查询列表失败: ${res.status}`);
  
  const json = await res.json();
  const found = json.data.find(item => item.id === expectedId);
  
  if (found) {
    log(`列表查询验证通过，找到文件ID: ${found.id}`, 'success');
  } else {
    throw new Error('上传的文件未在列表中找到');
  }
}

async function downloadFile(id) {
  log(`测试文件下载 (ID: ${id})...`, 'info');
  const res = await fetch(`${BASE_URL}/materials/download/${id}`, {
    headers: { 'Authorization': `Bearer ${TOKEN}` }
  });

  if (!res.ok) throw new Error(`下载失败: ${res.status}`);
  
  const text = await res.text();
  if (text.includes('This is a test file content')) {
    log('下载内容验证通过', 'success');
  } else {
    throw new Error('下载的文件内容不匹配');
  }
}

async function deleteFile(id) {
  log(`测试文件删除 (ID: ${id})...`, 'info');
  const res = await fetch(`${BASE_URL}/materials/${id}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${TOKEN}` }
  });

  if (!res.ok) throw new Error(`删除失败: ${res.status}`);
  
  log('删除请求成功', 'success');

  // 验证确实删除了
  const checkRes = await fetch(`${BASE_URL}/materials?type=archive&search=auto-test`, {
    headers: { 'Authorization': `Bearer ${TOKEN}` }
  });
  const json = await checkRes.json();
  const found = json.data.find(item => item.id === id);
  
  if (!found) {
    log('删除验证通过 (列表中已消失)', 'success');
  } else {
    throw new Error('文件删除后仍然存在于列表中');
  }
}

async function runTests() {
  try {
    console.log('🚀 开始自动化测试: 材料归档库模块\n');
    
    await login();
    const fileId = await uploadFile();
    await getList(fileId);
    await downloadFile(fileId);
    await deleteFile(fileId);
    
    console.log('\n✨ 所有测试用例通过！模块功能正常。');
  } catch (error) {
    log(`\n❌ 测试失败: ${error.message}`, 'error');
    if (error.stack) console.error(error.stack);
    process.exit(1);
  }
}

runTests();
