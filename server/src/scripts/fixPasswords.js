import bcrypt from 'bcrypt';
import db from '../config/database.js';

async function fixPasswords() {
  try {
    console.log('🔐 正在生成密码哈希...');
    
    // 生成 admin123 的哈希
    const passwordHash = await bcrypt.hash('admin123', 10);
    
    console.log('📝 更新用户密码...');
    
    // 更新所有用户的密码
    await db.query(
      'UPDATE users SET password = ? WHERE username IN (?, ?, ?)',
      [passwordHash, 'admin', 'auditor1', 'operator1']
    );
    
    console.log('✅ 密码更新成功！');
    console.log('\n默认账号（密码都是 admin123）:');
    console.log('  - admin / admin123');
    console.log('  - auditor1 / admin123');
    console.log('  - operator1 / admin123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ 密码更新失败:', error.message);
    process.exit(1);
  }
}

fixPasswords();
