import type { PresentationGenerationError } from "@/types/presentation-generation";

export type PresentationModelConfig =
  | {
      ok: true;
      model: string;
    }
  | {
      ok: false;
      error: PresentationGenerationError;
    };

export function resolvePresentationModelConfig(): PresentationModelConfig {
  const hasGatewayKey = Boolean(process.env.AI_GATEWAY_API_KEY?.trim());
  const model = process.env.SLIDEFORGE_AI_MODEL?.trim();

  if (!hasGatewayKey || !model) {
    return {
      ok: false,
      error: {
        code: "provider-config-missing",
        message: "Presentation generation requires AI_GATEWAY_API_KEY and SLIDEFORGE_AI_MODEL.",
        details: [
          hasGatewayKey ? "AI_GATEWAY_API_KEY is configured." : "AI_GATEWAY_API_KEY is missing.",
          model ? "SLIDEFORGE_AI_MODEL is configured." : "SLIDEFORGE_AI_MODEL is missing.",
        ],
      },
    };
  }

  return {
    ok: true,
    model,
  };
}
