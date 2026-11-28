-- AlterTable
ALTER TABLE "AccessToken" ADD COLUMN     "scopes" TEXT[] DEFAULT ARRAY['read', 'write', 'files']::TEXT[];

