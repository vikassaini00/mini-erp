// createSuperAdminHash.js
const bcrypt = require('bcryptjs');

// --- CHOOSE YOUR PASSWORD ---
const myPassword = 'Nokia@710'; // <-- CHANGE THIS
// -------------------------

if (myPassword === 'your-secure-password-here') {
  console.error("\n\n❌ PLEASE CHANGE THE PASSWORD in the script before running!\n\n");
  return;
}

const salt = bcrypt.genSaltSync(10);
const hash = bcrypt.hashSync(myPassword, salt);

console.log(`\n✅ Your password has been securely hashed.`);
console.log(`\n   Password: ${myPassword}`);
console.log(`   Hashed Value (copy this): \n\n${hash}\n`);