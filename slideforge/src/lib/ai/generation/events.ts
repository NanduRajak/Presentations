import { Output, streamText } from "ai";
import type {
  PresentationGenerationEvent,
  PresentationGenerationRequest,
} from "@/types/presentation-generation";
import { buildPresentationGenerationPrompt } from "./prompt";
import { resolvePresentationModelConfig } from "./config";
import { presentationGenerationOutputSchema } from "./schemas";
import { validateGenerationResult } from "./validation";

export async function* generatePresentationEvents(
  request: PresentationGenerationRequest,
  abortSignal?: AbortSignal,
): AsyncGenerator<PresentationGenerationEvent> {
  yield {
    type: "status",
    status: "received",
    message: "Generation request received.",
  };

  const config = resolvePresentationModelConfig();

  if (!config.ok) {
    yield {
      type: "error",
      error: config.error,
    };
    return;
  }

  yield {
    type: "status",
    status: "planning",
    message: "Building prompt from runtime skills and layout catalog.",
  };

  const prompt = buildPresentationGenerationPrompt(request);

  yield {
    type: "status",
    status: "generating",
    message: "Generating structured deck plan and slide JSON.",
  };

  const result = streamText({
    model: config.model,
    output: Output.object({
      schema: presentationGenerationOutputSchema,
      name: "SlideForgePresentationGenerationResult",
      description: "A planned, validated SlideForge presentation deck.",
    }),
    prompt,
    abortSignal,
  });

  for await (const partial of result.partialOutputStream) {
    yield {
      type: "partial",
      status: "generating",
      partial,
    };
  }

  yield {
    type: "status",
    status: "validating",
    message: "Running SlideForge validation pipeline.",
  };

  const output = await result.output;
  const validated = validateGenerationResult(output);

  if (!validated.validation.ok) {
    yield {
      type: "error",
      error: {
        code: "validation-blocked-generation",
        message: "Generated deck failed blocking validation.",
        details: validated.validation.issues
          .filter((issue) => issue.severity === "blocking")
          .map((issue) => `${issue.code}: ${issue.message}`),
      },
    };
    return;
  }

  yield {
    type: "complete",
    result: validated,
  };
}

export function encodePresentationGenerationEvent(
  event: PresentationGenerationEvent,
): string {
  return `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`;
}

export function createPresentationGenerationErrorEvent(
  code: string,
  message: string,
  details?: string[],
): PresentationGenerationEvent {
  return {
    type: "error",
    error: {
      code,
      message,
      details,
    },
  };
}
