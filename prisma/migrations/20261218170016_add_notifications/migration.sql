-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "milestoneMeters" INTEGER NOT NULL,
    "readAt" TIMESTAMP(3),
    "shoeId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Notification_userId_createdAt_idx" ON "Notification"("userId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Notification_shoeId_milestoneMeters_key" ON "Notification"("shoeId", "milestoneMeters");

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_shoeId_fkey" FOREIGN KEY ("shoeId") REFERENCES "Shoe"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
