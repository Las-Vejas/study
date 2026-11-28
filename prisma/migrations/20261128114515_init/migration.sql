-- CreateEnum
CREATE TYPE "MistakeType" AS ENUM ('NONE', 'KNOWLEDGE_GAP', 'ALGEBRA_ERROR', 'MISREAD_QUESTION', 'UNITS', 'CALCULATOR_ERROR', 'EXPLANATION_TOO_SHORT', 'OTHER');

-- CreateTable
CREATE TABLE "Subject" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT,
    "level" TEXT,
    "colour" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Subject_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Topic" (
    "id" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "level" TEXT,

    CONSTRAINT "Topic_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Subtopic" (
    "id" TEXT NOT NULL,
    "topicId" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Subtopic_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Paper" (
    "id" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Paper_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuestionLog" (
    "id" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "paperId" TEXT,
    "topicId" TEXT NOT NULL,
    "session" TEXT NOT NULL,
    "variant" TEXT NOT NULL DEFAULT '',
    "questionNumber" TEXT NOT NULL,
    "subtopic" TEXT,
    "marks" INTEGER NOT NULL,
    "scoreGained" INTEGER NOT NULL,
    "commandWord" TEXT,
    "mistakeType" "MistakeType" NOT NULL DEFAULT 'NONE',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "QuestionLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Subject_name_key" ON "Subject"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Topic_subjectId_number_key" ON "Topic"("subjectId", "number");

-- CreateIndex
CREATE UNIQUE INDEX "Topic_id_subjectId_key" ON "Topic"("id", "subjectId");

-- CreateIndex
CREATE UNIQUE INDEX "Paper_subjectId_code_key" ON "Paper"("subjectId", "code");

-- CreateIndex
CREATE INDEX "QuestionLog_subjectId_createdAt_idx" ON "QuestionLog"("subjectId", "createdAt");

-- CreateIndex
CREATE INDEX "QuestionLog_topicId_idx" ON "QuestionLog"("topicId");

-- AddForeignKey
ALTER TABLE "Topic" ADD CONSTRAINT "Topic_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Subtopic" ADD CONSTRAINT "Subtopic_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Paper" ADD CONSTRAINT "Paper_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionLog" ADD CONSTRAINT "QuestionLog_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionLog" ADD CONSTRAINT "QuestionLog_paperId_fkey" FOREIGN KEY ("paperId") REFERENCES "Paper"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionLog" ADD CONSTRAINT "QuestionLog_topicId_subjectId_fkey" FOREIGN KEY ("topicId", "subjectId") REFERENCES "Topic"("id", "subjectId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Database-level guard for the score rule (the API validates this too).
ALTER TABLE "QuestionLog" ADD CONSTRAINT "QuestionLog_score_range" CHECK ("scoreGained" >= 0 AND "scoreGained" <= "marks" AND "marks" >= 1);
