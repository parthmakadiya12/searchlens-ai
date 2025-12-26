-- AlterTable: Change aiModels from AiProvider[] enum to TEXT[] for Prompt table
-- This allows storing specific model IDs like "gpt-4o", "claude-sonnet-4" instead of just provider names
ALTER TABLE "Prompt"
  DROP COLUMN "aiModels",
  ADD COLUMN "aiModels" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable: Change aiModel from AiProvider enum to TEXT for PromptRun table
-- This allows storing specific model IDs instead of just provider names
ALTER TABLE "PromptRun"
  DROP COLUMN "aiModel",
  ADD COLUMN "aiModel" TEXT NOT NULL DEFAULT '';
