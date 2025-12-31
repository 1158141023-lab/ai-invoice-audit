// Node.js v18+ native fetch
const BASE_URL = 'http://localhost:3001/api';

async function verifyTemplates() {
  try {
    // 1. Login
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin123' })
    });
    
    if (!loginRes.ok) throw new Error('Login failed');
    const { token } = await loginRes.json();

    // 2. Fetch Templates
    const res = await fetch(`${BASE_URL}/materials?type=template&limit=100`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (!res.ok) throw new Error('Fetch materials failed');
    const { data } = await res.json();

    console.log(`Found ${data.length} templates:`);
    data.forEach(t => console.log(`- [${t.category}] ${t.name}`));

  } catch (error) {
    console.error('Verify failed:', error);
  }
}

verifyTemplates();
