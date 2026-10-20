-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PersonalizationSettings" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "language" TEXT NOT NULL DEFAULT 'auto',
    "tone" TEXT NOT NULL DEFAULT 'natural',
    "formality" TEXT NOT NULL DEFAULT 'casual',
    "messageLength" TEXT NOT NULL DEFAULT 'balanced',
    "emojiLevel" TEXT NOT NULL DEFAULT 'some',
    "punctuationStyle" TEXT NOT NULL DEFAULT 'standard',
    "capitalizationStyle" TEXT NOT NULL DEFAULT 'standard',
    "useSlang" BOOLEAN NOT NULL DEFAULT true,
    "useAbbreviations" BOOLEAN NOT NULL DEFAULT true,
    "conversationalInitiative" TEXT NOT NULL DEFAULT 'balanced',
    "autoReplyEnabled" BOOLEAN NOT NULL DEFAULT false,
    "defaultReplyMode" TEXT NOT NULL DEFAULT 'draft_only',
    "replyDelaySeconds" INTEGER NOT NULL DEFAULT 0,
    "confidenceThreshold" INTEGER NOT NULL DEFAULT 80,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PersonalizationSettings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PersonalizationSettings_userId_key" ON "PersonalizationSettings"("userId");

-- AddForeignKey
ALTER TABLE "PersonalizationSettings" ADD CONSTRAINT "PersonalizationSettings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
