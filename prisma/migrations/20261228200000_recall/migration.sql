-- AlterEnum
ALTER TYPE "SessionOrigin" ADD VALUE 'RECALL';

-- CreateTable
CREATE TABLE "RecallConnection" (
    "userId" TEXT NOT NULL,
    "keyEnc" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "logFrom" TIMESTAMP(3) NOT NULL,
    "syncingAt" TIMESTAMP(3),
    "triedAt" TIMESTAMP(3),
    "syncedAt" TIMESTAMP(3),
    "error" TEXT,
    "folders" JSONB NOT NULL DEFAULT '{}',
    "doneTo" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "RecallConnection_pkey" PRIMARY KEY ("userId")
);

-- AddForeignKey
ALTER TABLE "RecallConnection" ADD CONSTRAINT "RecallConnection_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
