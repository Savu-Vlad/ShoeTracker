-- CreateEnum
CREATE TYPE "EmailStatus" AS ENUM ('PENDING', 'SENT', 'FAILED', 'SKIPPED');

-- AlterTable
ALTER TABLE "Notification" ADD COLUMN     "emailAttempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "emailStatus" "EmailStatus" NOT NULL DEFAULT 'SKIPPED';

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "emailAddress" TEXT,
ADD COLUMN     "emailConfirmedAt" TIMESTAMP(3),
ADD COLUMN     "emailConsentAt" TIMESTAMP(3);
