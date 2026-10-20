-- CreateTable
CREATE TABLE "AiUse" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AiUse_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AiUse_userId_createdAt_idx" ON "AiUse"("userId", "createdAt");

-- AddForeignKey
ALTER TABLE "AiUse" ADD CONSTRAINT "AiUse_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
