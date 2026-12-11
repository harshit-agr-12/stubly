// tests/setup.js
import { beforeEach, afterAll } from 'vitest';
import {prisma} from '../src/lib/prisma.js';

beforeEach(async () => {
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});