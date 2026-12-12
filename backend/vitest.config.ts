// vitest.config.js
import { defineConfig } from 'vitest/config';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.test' });

export default defineConfig({
  test: {
    environment: 'node',
    globalSetup: './tests/globalSetup.ts',
    setupFiles: ['./tests/setup.ts'],
    fileParallelism: false, // replaces Jest's --runInBand
    testTimeout: 15000,
    env: process.env,       // pass .env.test values into the test workers
  },
});