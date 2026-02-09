// Script để tạo password hash cho "password123"
const bcrypt = require('bcryptjs');

async function generateHash() {
  const password = 'password123';
  const hash = await bcrypt.hash(password, 10);
  console.log('Password:', password);
  console.log('Hash:', hash);
  console.log('\nSQL Update command:');
  console.log(`UPDATE users SET password_hash = '${hash}';`);
}

generateHash().catch(console.error);
