import bcrypt from 'bcryptjs';

async function hashPassword(plainPassword) {
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(plainPassword, salt);
  console.log(hashedPassword); // Use this hashed password to update your database entry
}

// Call this function with the plain password you want to hash
// For example, if 'misbi' was a plain password:
// hashPassword('misbi');