/**
 * Prisma client singleton (Prisma 7 with @prisma/adapter-pg).
 * Cached on globalThis in development so hot reloads reuse one connection pool.
 */

import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is missing!");
}

// globalThis has no `prisma` property in its type, so cast it to a type that has one
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createPrismaClient() {
  const adapter = new PrismaPg({ connectionString });
  return new PrismaClient({ adapter });
}

// Reuse the client from before a hot reload, if any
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
