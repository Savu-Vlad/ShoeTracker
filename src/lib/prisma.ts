/**
 * Prisma Client Singleton
 *
 * In Next.js development mode, hot-reloading can cause new instances of PrismaClient
 * to be instantiated on every code change, exhausting the PostgreSQL connection pool.
 * So in development the instance is cached on `globalThis` and reused across reloads.
 * Prisma 7 requires a driver adapter; we use @prisma/adapter-pg for PostgreSQL.
 */

import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is missing!");
}

// TypeScript knows every property of `globalThis` and `prisma` is not one of them,
// so writing `globalThis.prisma` would be a type error.
// `as unknown as` tells TypeScript: "forget the real type, treat this object as one that
// may have a `prisma` property". It's still the same object as globalThis, only the type changes.
// (Going through `unknown` is needed because TypeScript refuses a direct cast between unrelated types.)
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createPrismaClient() {
  const adapter = new PrismaPg({ connectionString });
  return new PrismaClient({ adapter });
}

// Reuse the client saved on globalThis by a previous hot reload, otherwise create a new one.
function getPrismaClient() {
  if (globalForPrisma.prisma !== undefined) {
    return globalForPrisma.prisma;
  }
  return createPrismaClient();
}

export const prisma = getPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
