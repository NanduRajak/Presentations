import type { PresentationGenerationRequest } from "@/types/presentation-generation";
import { generationRequestSchema } from "./schemas";

export type ParsedGenerationRequest =
  | {
      ok: true;
      value: PresentationGenerationRequest;
    }
  | {
      ok: false;
      errors: string[];
    };

export function parsePresentationGenerationRequest(
  value: unknown,
): ParsedGenerationRequest {
  const parsed = generationRequestSchema.safeParse(value);

  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.issues.map((issue) => issue.message),
    };
  }

  return {
    ok: true,
    value: parsed.data,
  };
}
