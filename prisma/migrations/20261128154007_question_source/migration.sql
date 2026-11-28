-- CreateEnum
CREATE TYPE "QuestionSource" AS ENUM ('PAST_PAPER', 'TEST', 'QUIZ');

-- AlterTable
ALTER TABLE "QuestionLog" ADD COLUMN     "clientId" TEXT,
ADD COLUMN     "source" "QuestionSource" NOT NULL DEFAULT 'PAST_PAPER';

-- CreateIndex
CREATE UNIQUE INDEX "QuestionLog_subjectId_clientId_key" ON "QuestionLog"("subjectId", "clientId");

