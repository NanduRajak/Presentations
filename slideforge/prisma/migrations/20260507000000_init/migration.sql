CREATE SCHEMA IF NOT EXISTS "public";

CREATE TABLE "Presentation" (
    "id" TEXT NOT NULL,
    "deckId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "audience" TEXT NOT NULL,
    "goal" TEXT NOT NULL,
    "slideCount" INTEGER NOT NULL,
    "validationOk" BOOLEAN NOT NULL,
    "validationData" JSONB NOT NULL,
    "deck" JSONB NOT NULL,
    "generationData" JSONB,
    "lastExportedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Presentation_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Presentation_deckId_key" ON "Presentation"("deckId");

CREATE INDEX "Presentation_updatedAt_idx" ON "Presentation"("updatedAt");

CREATE INDEX "Presentation_validationOk_idx" ON "Presentation"("validationOk");
