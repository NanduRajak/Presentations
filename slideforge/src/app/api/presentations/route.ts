import {
  DatabaseConfigurationError,
  listSavedPresentations,
  parseSavePresentationRequest,
  savePresentation,
} from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function persistenceError(error: unknown) {
  if (error instanceof DatabaseConfigurationError) {
    return Response.json(
      {
        error: {
          code: "database-not-configured",
          message: error.message,
        },
      },
      { status: 503 },
    );
  }

  return Response.json(
    {
      error: {
        code: "presentation-persistence-failed",
        message: "Presentation persistence request failed.",
      },
    },
    { status: 500 },
  );
}

export async function GET() {
  try {
    const presentations = await listSavedPresentations();

    return Response.json({
      presentations,
    });
  } catch (error) {
    return persistenceError(error);
  }
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      {
        error: {
          code: "invalid-json",
          message: "Request body must be valid JSON.",
        },
      },
      { status: 400 },
    );
  }

  const parsed = parseSavePresentationRequest(body);

  if (!parsed.ok) {
    return Response.json(
      {
        error: {
          code: "invalid-save-request",
          message: "Presentation save request is invalid.",
          details: parsed.errors,
        },
      },
      { status: 400 },
    );
  }

  try {
    const result = await savePresentation(parsed.value);

    if (!result.validation.ok) {
      return Response.json(
        {
          error: {
            code: "deck-validation-failed",
            message: "Deck must pass validation before saving.",
            issues: result.validation.issues,
          },
        },
        { status: 422 },
      );
    }

    return Response.json(
      {
        presentation: result.record,
      },
      { status: 201 },
    );
  } catch (error) {
    return persistenceError(error);
  }
}
