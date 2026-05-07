import { z } from "zod";
import { presentationDeckSchema } from "@/lib/ai/generation/schemas";
import type { SavePresentationRequest } from "@/types/presentation-persistence";

const savePresentationRequestSchema = z.object({
  deck: presentationDeckSchema,
  generationData: z.unknown().optional(),
});

export function parseSavePresentationRequest(body: unknown):
  | {
      ok: true;
      value: SavePresentationRequest;
    }
  | {
      ok: false;
      errors: string[];
    } {
  const parsed = savePresentationRequestSchema.safeParse(body);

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
