import {
  listSavedPresentations,
  parseSavePresentationRequest,
  savePresentation,
} from "@/lib/db";
import { jsonError, presentationPersistenceError } from "@/lib/api/responses";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const presentations = await listSavedPresentations();

    return Response.json({
      presentations,
    });
  } catch (error) {
    return presentationPersistenceError(error);
  }
}

export async function POST(request: Request) {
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
    const result = await savePresentation(parsed.value);

    if (!result.validation.ok) {
      return jsonError(
        "deck-validation-failed",
        "Deck must pass validation before saving.",
        422,
        result.validation.issues,
      );
    }

    return Response.json(
      {
        presentation: result.record,
      },
      { status: 201 },
    );
  } catch (error) {
    return presentationPersistenceError(error);
  }
}
