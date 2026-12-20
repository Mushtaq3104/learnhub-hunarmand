// Admins can't register through the website (on purpose). Create one here:
//   node scripts/createAdmin.js "Your Name" you@example.com YourPassword1
// or set ADMIN_NAME / ADMIN_EMAIL / ADMIN_PASSWORD in the environment.
// If the email already exists, that user is promoted to admin.
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const { EMAIL_RE, passwordProblem } = require('../utils/validate');

const [argName, argEmail, argPassword] = process.argv.slice(2);
const name = argName || process.env.ADMIN_NAME || 'Admin';
const email = (argEmail || process.env.ADMIN_EMAIL || '').toLowerCase();
const password = argPassword || process.env.ADMIN_PASSWORD || '';

(async () => {
  if (!EMAIL_RE.test(email)) throw new Error('Provide a valid admin email');
  const problem = passwordProblem(password);
  if (problem) throw new Error(problem);

  await mongoose.connect(process.env.MONGO_URI);
  let user = await User.findOne({ email });
  if (user) {
    user.role = 'admin';
    await user.save();
    console.log(`Existing user ${email} promoted to admin`);
  } else {
    user = await User.create({ name, email, password, role: 'admin' });
    console.log(`Admin created: ${email}`);
  }
  await mongoose.disconnect();
})().catch((err) => {
  console.error('Failed:', err.message);
  process.exit(1);
});
