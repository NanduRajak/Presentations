import type { DeckContractValidationResult, PresentationDeck } from "./presentation";

export type SavedPresentationSummary = {
  id: string;
  deckId: string;
  title: string;
  description: string;
  status: PresentationDeck["status"];
  audience: string;
  goal: string;
  slideCount: number;
  validationOk: boolean;
  createdAt: string;
  updatedAt: string;
  lastExportedAt: string | null;
};

export type SavedPresentation = SavedPresentationSummary & {
  deck: PresentationDeck;
  validation: DeckContractValidationResult;
  generationData: unknown;
};

export type SavePresentationRequest = {
  deck: PresentationDeck;
  generationData?: unknown;
};

export type PresentationPersistenceError = {
  code: string;
  message: string;
  details?: unknown;
};
