import "dotenv/config";
import assert from "node:assert/strict";
import { config as loadEnv } from "dotenv";
import { buildPresentationPptx } from "@/lib/presentations/export";
import {
  getSavedPresentation,
  listSavedPresentations,
  savePresentation,
  updateSavedPresentation,
} from "@/lib/db";
import { sampleDecks } from "@/lib/presentations";
import type { PresentationDeck } from "@/types/presentation";

loadEnv({ path: "../.env", override: false, quiet: true });

function requireEnv(name: string) {
  assert.ok(process.env[name], `${name} is required for persistence verification.`);
}

function cloneDeck(deck: PresentationDeck): PresentationDeck {
  return JSON.parse(JSON.stringify(deck)) as PresentationDeck;
}

function createVerificationDeck() {
  const deck = cloneDeck(sampleDecks[0]);
  const now = new Date().toISOString();

  return {
    ...deck,
    id: `verification-${deck.id}`,
    title: `Verification ${deck.title}`,
    updatedAt: now,
    createdAt: deck.createdAt || now,
  };
}

async function main() {
  requireEnv("DATABASE_URL");

  const validDeck = createVerificationDeck();
  const invalidDeck: PresentationDeck = {
    ...validDeck,
    id: `${validDeck.id}-invalid`,
    audience: "",
  };

  const invalidSave = await savePresentation({ deck: invalidDeck });
  assert.equal(invalidSave.record, null);
  assert.equal(invalidSave.validation.ok, false);

  const saved = await savePresentation({
    deck: validDeck,
    generationData: {
      verifiedAt: new Date().toISOString(),
      source: "scripts/verify-persistence.ts",
    },
  });
  assert.equal(saved.validation.ok, true);
  assert.ok(saved.record);
  assert.equal(saved.record.deck.id, validDeck.id);
  assert.equal(saved.record.slideCount, validDeck.slides.length);

  const savedList = await listSavedPresentations();
  assert.ok(savedList.some((item) => item.id === saved.record?.id));

  const loaded = await getSavedPresentation(saved.record.id);
  assert.ok(loaded);
  assert.equal(loaded.deck.id, validDeck.id);
  assert.equal(loaded.deck.slides.length, validDeck.slides.length);

  const updatedDeck: PresentationDeck = {
    ...loaded.deck,
    title: `${loaded.deck.title} Updated`,
    updatedAt: new Date().toISOString(),
  };
  const updated = await updateSavedPresentation(saved.record.id, {
    deck: updatedDeck,
  });
  assert.equal(updated.validation.ok, true);
  assert.equal(updated.record?.title, updatedDeck.title);

  const pptx = await buildPresentationPptx(updatedDeck);
  assert.ok(pptx.length > 0);

  console.log(
    JSON.stringify(
      {
        ok: true,
        presentationId: saved.record.id,
        slideCount: updatedDeck.slides.length,
        pptxBytes: pptx.length,
      },
      null,
      2,
    ),
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
