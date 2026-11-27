/*
  Warnings:

  - You are about to drop the column `gearId` on the `Activity` table. All the data in the column will be lost.
  - You are about to drop the column `stravaGearId` on the `Shoe` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "Activity_userId_gearId_idx";

-- DropIndex
DROP INDEX "Shoe_userId_stravaGearId_key";

-- AlterTable
ALTER TABLE "Activity" DROP COLUMN "gearId",
ADD COLUMN     "shoeId" TEXT;

-- AlterTable
ALTER TABLE "Shoe" DROP COLUMN "stravaGearId";

-- CreateIndex
CREATE INDEX "Activity_userId_shoeId_idx" ON "Activity"("userId", "shoeId");

-- AddForeignKey
ALTER TABLE "Activity" ADD CONSTRAINT "Activity_shoeId_fkey" FOREIGN KEY ("shoeId") REFERENCES "Shoe"("id") ON DELETE SET NULL ON UPDATE CASCADE;
