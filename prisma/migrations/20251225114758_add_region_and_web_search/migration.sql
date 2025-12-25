-- AlterTable
ALTER TABLE "Prompt" ADD COLUMN     "enableWebSearch" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "region" TEXT;
