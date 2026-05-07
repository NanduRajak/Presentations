import { Prisma } from "@/generated/prisma/client";
import { validateDeckContract } from "@/lib/presentations";
import type { DeckContractValidationResult, PresentationDeck } from "@/types/presentation";
import type {
  SavedPresentation,
  SavedPresentationSummary,
  SavePresentationRequest,
} from "@/types/presentation-persistence";
import { getPrismaClient } from "./client";

type PresentationRow = Awaited<
  ReturnType<ReturnType<typeof getPrismaClient>["presentation"]["findFirstOrThrow"]>
>;

function toJsonValue(value: unknown): Prisma.InputJsonValue {
  return value as Prisma.InputJsonValue;
}

function toSummary(row: PresentationRow): SavedPresentationSummary {
  return {
    id: row.id,
    deckId: row.deckId,
    title: row.title,
    description: row.description,
    status: row.status as PresentationDeck["status"],
    audience: row.audience,
    goal: row.goal,
    slideCount: row.slideCount,
    validationOk: row.validationOk,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    lastExportedAt: row.lastExportedAt?.toISOString() ?? null,
  };
}

function toSavedPresentation(row: PresentationRow): SavedPresentation {
  return {
    ...toSummary(row),
    deck: row.deck as PresentationDeck,
    validation: row.validationData as DeckContractValidationResult,
    generationData: row.generationData,
  };
}

export async function listSavedPresentations(): Promise<SavedPresentationSummary[]> {
  const rows = await getPrismaClient().presentation.findMany({
    orderBy: {
      updatedAt: "desc",
    },
    take: 50,
  });

  return rows.map(toSummary);
}

export async function getSavedPresentation(id: string): Promise<SavedPresentation | null> {
  const row = await getPrismaClient().presentation.findUnique({
    where: {
      id,
    },
  });

  return row ? toSavedPresentation(row) : null;
}

export async function savePresentation({
  deck,
  generationData,
}: SavePresentationRequest): Promise<{
  record: SavedPresentation | null;
  validation: DeckContractValidationResult;
}> {
  const validation = validateDeckContract(deck);

  if (!validation.ok) {
    return {
      record: null,
      validation,
    };
  }

  const row = await getPrismaClient().presentation.upsert({
    where: {
      deckId: deck.id,
    },
    create: {
      deckId: deck.id,
      title: deck.title,
      description: deck.description,
      status: deck.status,
      audience: deck.audience,
      goal: deck.goal,
      slideCount: deck.slides.length,
      validationOk: validation.ok,
      validationData: toJsonValue(validation),
      deck: toJsonValue(deck),
      generationData: generationData === undefined ? undefined : toJsonValue(generationData),
    },
    update: {
      title: deck.title,
      description: deck.description,
      status: deck.status,
      audience: deck.audience,
      goal: deck.goal,
      slideCount: deck.slides.length,
      validationOk: validation.ok,
      validationData: toJsonValue(validation),
      deck: toJsonValue(deck),
      generationData: generationData === undefined ? undefined : toJsonValue(generationData),
    },
  });

  return {
    record: toSavedPresentation(row),
    validation,
  };
}

export async function updateSavedPresentation(
  id: string,
  request: SavePresentationRequest,
): Promise<{
  record: SavedPresentation | null;
  validation: DeckContractValidationResult;
}> {
  const validation = validateDeckContract(request.deck);

  if (!validation.ok) {
    return {
      record: null,
      validation,
    };
  }

  const existing = await getPrismaClient().presentation.findUnique({
    where: {
      id,
    },
  });

  if (!existing) {
    return {
      record: null,
      validation,
    };
  }

  const row = await getPrismaClient().presentation.update({
    where: {
      id,
    },
    data: {
      deckId: request.deck.id,
      title: request.deck.title,
      description: request.deck.description,
      status: request.deck.status,
      audience: request.deck.audience,
      goal: request.deck.goal,
      slideCount: request.deck.slides.length,
      validationOk: validation.ok,
      validationData: toJsonValue(validation),
      deck: toJsonValue(request.deck),
      generationData:
        request.generationData === undefined
          ? undefined
          : toJsonValue(request.generationData),
    },
  });

  return {
    record: toSavedPresentation(row),
    validation,
  };
}
