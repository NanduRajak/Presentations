import {
  createPresentationGenerationErrorEvent,
  encodePresentationGenerationEvent,
  generatePresentationEvents,
  parsePresentationGenerationRequest,
} from "@/lib/ai/generation";
import type { PresentationGenerationEvent } from "@/types/presentation-generation";

export const dynamic = "force-dynamic";

const streamHeaders = {
  "Content-Type": "text/event-stream; charset=utf-8",
  "Cache-Control": "no-cache, no-transform",
  Connection: "keep-alive",
};

function createEventStream(
  events: AsyncIterable<PresentationGenerationEvent>,
  status = 200,
): Response {
  const encoder = new TextEncoder();

  return new Response(
    new ReadableStream({
      async start(controller) {
        try {
          for await (const event of events) {
            controller.enqueue(
              encoder.encode(encodePresentationGenerationEvent(event)),
            );
          }
        } catch (error) {
          const message =
            error instanceof Error ? error.message : "Generation stream failed.";

          controller.enqueue(
            encoder.encode(
              encodePresentationGenerationEvent(
                createPresentationGenerationErrorEvent(
                  "generation-stream-failed",
                  message,
                ),
              ),
            ),
          );
        } finally {
          controller.close();
        }
      },
    }),
    {
      status,
      headers: streamHeaders,
    },
  );
}

async function* singleErrorEvent(
  code: string,
  message: string,
  details?: string[],
) {
  yield createPresentationGenerationErrorEvent(code, message, details);
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return createEventStream(
      singleErrorEvent("invalid-json", "Request body must be valid JSON."),
      400,
    );
  }

  const parsed = parsePresentationGenerationRequest(body);

  if (!parsed.ok) {
    return createEventStream(
      singleErrorEvent(
        "invalid-generation-request",
        "Presentation generation request is invalid.",
        parsed.errors,
      ),
      400,
    );
  }

  return createEventStream(
    generatePresentationEvents(parsed.value, request.signal),
  );
}
