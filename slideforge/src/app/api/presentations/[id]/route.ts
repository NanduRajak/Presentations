import {
  DatabaseConfigurationError,
  getSavedPresentation,
  parseSavePresentationRequest,
  updateSavedPresentation,
} from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type PresentationRouteContext = {
  params: Promise<{
    id: string;
  }>;
};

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

export async function GET(_: Request, context: PresentationRouteContext) {
  const { id } = await context.params;

  try {
    const presentation = await getSavedPresentation(id);

    if (!presentation) {
      return Response.json(
        {
          error: {
            code: "presentation-not-found",
            message: "Saved presentation was not found.",
          },
        },
        { status: 404 },
      );
    }

    return Response.json({
      presentation,
    });
  } catch (error) {
    return persistenceError(error);
  }
}

export async function PATCH(request: Request, context: PresentationRouteContext) {
  const { id } = await context.params;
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
    const result = await updateSavedPresentation(id, parsed.value);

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

    if (!result.record) {
      return Response.json(
        {
          error: {
            code: "presentation-not-found",
            message: "Saved presentation was not found.",
          },
        },
        { status: 404 },
      );
    }

    return Response.json({
      presentation: result.record,
    });
  } catch (error) {
    return persistenceError(error);
  }
}
