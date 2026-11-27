-- AlterTable
ALTER TABLE "User" ADD COLUMN     "defaultShoeId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "User_defaultShoeId_key" ON "User"("defaultShoeId");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_defaultShoeId_fkey" FOREIGN KEY ("defaultShoeId") REFERENCES "Shoe"("id") ON DELETE SET NULL ON UPDATE CASCADE;

