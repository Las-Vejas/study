-- AlterTable
ALTER TABLE "QuestionLog" ADD COLUMN     "sourceUrl" TEXT;

-- CreateTable
CREATE TABLE "BracketConnection" (
    "userId" TEXT NOT NULL,
    "keyEnc" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "connectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "syncingAt" TIMESTAMP(3),
    "triedAt" TIMESTAMP(3),
    "syncedAt" TIMESTAMP(3),
    "error" TEXT,
    "missing" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "skipped" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "topicMap" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "BracketConnection_pkey" PRIMARY KEY ("userId")
);

-- AddForeignKey
ALTER TABLE "BracketConnection" ADD CONSTRAINT "BracketConnection_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

