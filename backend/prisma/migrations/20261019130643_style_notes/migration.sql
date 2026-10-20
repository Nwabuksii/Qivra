-- CreateTable
CREATE TABLE "StyleNote" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StyleNote_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "StyleNote_userId_idx" ON "StyleNote"("userId");

-- AddForeignKey
ALTER TABLE "StyleNote" ADD CONSTRAINT "StyleNote_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
