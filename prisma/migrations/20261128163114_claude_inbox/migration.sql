-- CreateEnum
CREATE TYPE "AiTaskKind" AS ENUM ('MARK_ANSWER', 'EXTRACT_QUESTIONS', 'MARK_TEST', 'MARK_QUIZ');

-- CreateEnum
CREATE TYPE "AiTaskStatus" AS ENUM ('WAITING', 'IN_PROGRESS', 'NEEDS_REVIEW', 'DONE', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "DraftStatus" AS ENUM ('PENDING_REVIEW', 'ACCEPTED', 'REJECTED');

-- CreateTable
CREATE TABLE "AiTask" (
    "id" TEXT NOT NULL,
    "number" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "kind" "AiTaskKind" NOT NULL,
    "status" "AiTaskStatus" NOT NULL DEFAULT 'WAITING',
    "subjectId" TEXT,
    "testId" TEXT,
    "quizAttemptId" TEXT,
    "instructions" TEXT,
    "markSchemeText" TEXT,
    "error" TEXT,
    "claimedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AiTask_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MarkingDraft" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "status" "DraftStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
    "summary" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMP(3),

    CONSTRAINT "MarkingDraft_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MarkingDraftItem" (
    "id" TEXT NOT NULL,
    "draftId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "questionNumber" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "topicId" TEXT,
    "suggestedTopic" TEXT,
    "paperId" TEXT,
    "session" TEXT,
    "marks" INTEGER NOT NULL,
    "score" INTEGER NOT NULL,
    "commandWord" TEXT,
    "mistakeType" "MistakeType" NOT NULL DEFAULT 'NONE',
    "feedback" TEXT NOT NULL,
    "fullMarkAnswer" TEXT,
    "confidence" DOUBLE PRECISION NOT NULL,
    "usedMarkScheme" BOOLEAN NOT NULL,
    "fileId" TEXT,
    "page" INTEGER,
    "quizAnswerId" TEXT,
    "include" BOOLEAN NOT NULL DEFAULT true,
    "questionLogId" TEXT,

    CONSTRAINT "MarkingDraftItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_TaskFiles" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_TaskFiles_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "AiTask_number_key" ON "AiTask"("number");

-- CreateIndex
CREATE INDEX "AiTask_userId_status_idx" ON "AiTask"("userId", "status");

-- CreateIndex
CREATE INDEX "MarkingDraft_userId_status_idx" ON "MarkingDraft"("userId", "status");

-- CreateIndex
CREATE INDEX "MarkingDraftItem_draftId_idx" ON "MarkingDraftItem"("draftId");

-- CreateIndex
CREATE INDEX "_TaskFiles_B_index" ON "_TaskFiles"("B");

-- AddForeignKey
ALTER TABLE "AiTask" ADD CONSTRAINT "AiTask_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiTask" ADD CONSTRAINT "AiTask_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiTask" ADD CONSTRAINT "AiTask_testId_fkey" FOREIGN KEY ("testId") REFERENCES "Test"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarkingDraft" ADD CONSTRAINT "MarkingDraft_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarkingDraft" ADD CONSTRAINT "MarkingDraft_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "AiTask"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarkingDraftItem" ADD CONSTRAINT "MarkingDraftItem_draftId_fkey" FOREIGN KEY ("draftId") REFERENCES "MarkingDraft"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarkingDraftItem" ADD CONSTRAINT "MarkingDraftItem_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES "File"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_TaskFiles" ADD CONSTRAINT "_TaskFiles_A_fkey" FOREIGN KEY ("A") REFERENCES "AiTask"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_TaskFiles" ADD CONSTRAINT "_TaskFiles_B_fkey" FOREIGN KEY ("B") REFERENCES "File"("id") ON DELETE CASCADE ON UPDATE CASCADE;

