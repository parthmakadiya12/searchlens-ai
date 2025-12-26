-- AlterTable
ALTER TABLE "ApiKey" ADD COLUMN     "selectedModels" TEXT[] DEFAULT ARRAY[]::TEXT[];
