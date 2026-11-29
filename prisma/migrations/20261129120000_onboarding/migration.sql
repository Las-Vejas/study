-- AlterTable
ALTER TABLE "User" ADD COLUMN     "onboardedAt" TIMESTAMP(3);

-- Existing accounts already have their subjects, so they skip the welcome picker.
UPDATE "User" SET "onboardedAt" = "createdAt";
