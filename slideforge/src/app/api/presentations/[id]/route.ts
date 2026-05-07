import {
  getSavedPresentation,
  parseSavePresentationRequest,
  updateSavedPresentation,
} from "@/lib/db";
import { jsonError, presentationPersistenceError } from "@/lib/api/responses";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type PresentationRouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_: Request, context: PresentationRouteContext) {
  const { id } = await context.params;

  try {
    const presentation = await getSavedPresentation(id);

    if (!presentation) {
      return jsonError(
        "presentation-not-found",
        "Saved presentation was not found.",
        404,
      );
    }

    return Response.json({
      presentation,
    });
  } catch (error) {
    return presentationPersistenceError(error);
  }
}

export async function PATCH(request: Request, context: PresentationRouteContext) {
  const { id } = await context.params;
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return jsonError("invalid-json", "Request body must be valid JSON.", 400);
  }

  const parsed = parseSavePresentationRequest(body);

  if (!parsed.ok) {
    return jsonError(
      "invalid-save-request",
      "Presentation save request is invalid.",
      400,
      parsed.errors,
    );
  }

  try {
    const result = await updateSavedPresentation(id, parsed.value);

    if (!result.validation.ok) {
      return jsonError(
        "deck-validation-failed",
        "Deck must pass validation before saving.",
        422,
        result.validation.issues,
      );
    }

    if (!result.record) {
      return jsonError(
        "presentation-not-found",
        "Saved presentation was not found.",
        404,
      );
    }

    return Response.json({
      presentation: result.record,
    });
  } catch (error) {
    return presentationPersistenceError(error);
  }
}
