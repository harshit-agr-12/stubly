// tests/globalSetup.js  (runs once before all tests)
import { exec, execSync } from 'node:child_process';
import dotenv from 'dotenv';

export default function setup() {
  dotenv.config({ path: '.env.test' });
  if (!process.env.DATABASE_URL?.includes('_test')) {
    throw new Error('Refusing to run tests against a non-test database');
  }
  execSync('npx prisma migrate deploy', { stdio: 'inherit', env: process.env });
}