import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import {prisma} from '../lib/prisma.js';
import { AppError } from '../common/errors/AppError.js';

dotenv.config();

async function seedAdmin() {
  const adminEmail : string = process.env.ADMIN_EMAIL || "admin@example.com";
  const adminPassword : string = process.env.ADMIN_PASSWORD || "adminpassword";

  if (!adminEmail || !adminPassword) {
    throw new AppError(400, 'ADMIN_EMAIL and ADMIN_PASSWORD must be set in the environment variables.');
  }

  try{

  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (existingAdmin) {
    console.log('Admin user already exists. Skipping seeding.');
    return;
  }

  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  await prisma.user.create({
    data: {
      name : 'Admin',
      email: adminEmail,
      password: hashedPassword,
      role: 'ADMIN',
    }
  });

  console.log('Admin user seeded successfully.');

    }catch (error) {
      console.error('Error seeding admin user:', error);
      throw new AppError(500, 'Error seeding admin user');
    }finally {
      await prisma.$disconnect();
    }
}

export default seedAdmin;