import type { PresentationDeck } from "./presentation";
import type {
  DeckBrief,
  DeckPlan,
  SlidePlan,
  ValidationResult,
} from "./presentation-skills";

export type PresentationGenerationStatus =
  | "received"
  | "planning"
  | "generating"
  | "validating"
  | "complete"
  | "error";

export type PresentationGenerationRequest = {
  prompt: string;
  slideCount?: number;
  tone?: string;
  audience?: string;
  constraints?: string[];
};

export type PresentationDesignSystem = {
  palette: {
    background: string;
    foreground: string;
    primary: string;
    secondary: string;
    accent: string;
    muted: string;
  };
  typography: {
    heading: string;
    body: string;
  };
  motif: string;
  spacing: string;
  accessibility: string;
};

export type PresentationGenerationResult = {
  brief: DeckBrief;
  deckPlan: DeckPlan;
  slidePlans: SlidePlan[];
  designSystem: PresentationDesignSystem;
  deck: PresentationDeck;
  validation: ValidationResult;
};

export type PresentationGenerationError = {
  code: string;
  message: string;
  details?: string[];
};

export type DeepPartial<T> = T extends Array<infer Item>
  ? (DeepPartial<Item> | undefined)[]
  : T extends object
    ? {
        [Key in keyof T]?: DeepPartial<T[Key]>;
      }
    : T;

export type PresentationGenerationEvent =
  | {
      type: "status";
      status: Exclude<PresentationGenerationStatus, "complete" | "error">;
      message: string;
    }
  | {
      type: "partial";
      status: "generating";
      partial: DeepPartial<PresentationGenerationResult>;
    }
  | {
      type: "complete";
      result: PresentationGenerationResult;
    }
  | {
      type: "error";
      error: PresentationGenerationError;
    };
