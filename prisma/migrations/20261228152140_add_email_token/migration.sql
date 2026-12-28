/*
  Warnings:

  - A unique constraint covering the columns `[emailTokenHash]` on the table `User` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "User" ADD COLUMN     "emailTokenExpiresAt" TIMESTAMP(3),
ADD COLUMN     "emailTokenHash" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "User_emailTokenHash_key" ON "User"("emailTokenHash");
