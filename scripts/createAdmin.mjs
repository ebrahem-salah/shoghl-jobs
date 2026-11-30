import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

// Read .env
const envPath = path.resolve(process.cwd(), '.env');
const env = fs.readFileSync(envPath, 'utf8');
const uri = env.match(/MONGODB_URI=(.*)/)?.[1]?.trim();

if (!uri) {
  console.error('❌ MONGODB_URI not found in .env');
  process.exit(1);
}

const email = process.argv[2] || 'admin@suezjobs.com';
const password = process.argv[3] || 'Admin@123456';
const firstName = process.argv[4] || 'إبراهيم';
const lastName = process.argv[5] || 'صلاح';

async function main() {
  console.log(`🔌 Connecting to MongoDB...`);
  await mongoose.connect(uri);

  const db = mongoose.connection.db;
  const usersCollection = db.collection('users');

  const existing = await usersCollection.findOne({ email: email.toLowerCase() });

  const hashedPassword = await bcrypt.hash(password, 10);

  if (existing) {
    await usersCollection.updateOne(
      { _id: existing._id },
      {
        $set: {
          role: 'admin',
          password: hashedPassword,
          isBlocked: false,
          updatedAt: new Date(),
        },
      }
    );
    console.log(`✅ تم ترقية الحساب الحالي إلى مسؤول (Admin) بنجاح!`);
  } else {
    await usersCollection.insertOne({
      firstName,
      lastName,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: 'admin',
      isBlocked: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    console.log(`✅ تم إنشاء حساب مسؤول جديد (Admin) بنجاح!`);
  }

  console.log(`\n========================================`);
  console.log(`👤 بيانات تسجيل الدخول كـ مسؤول (Admin):`);
  console.log(`📧 البريد الإلكتروني: ${email}`);
  console.log(`🔑 كلمة المرور: ${password}`);
  console.log(`🔗 رابط تسجيل الدخول: http://localhost:3007/login`);
  console.log(`👑 رابط لوحة الإدارة: http://localhost:3007/admin`);
  console.log(`========================================\n`);

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
