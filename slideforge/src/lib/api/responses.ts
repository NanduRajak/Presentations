import { Prisma } from "@/generated/prisma/client";
import { DatabaseConfigurationError } from "@/lib/db/client";

export type ApiErrorPayload = {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
};

export function jsonError(
  code: string,
  message: string,
  status: number,
  details?: unknown,
) {
  const payload: ApiErrorPayload = {
    error: {
      code,
      message,
      ...(details === undefined ? {} : { details }),
    },
  };

  return Response.json(payload, { status });
}

export function presentationPersistenceError(error: unknown) {
  if (error instanceof DatabaseConfigurationError) {
    return jsonError("database-not-configured", error.message, 503);
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return jsonError(
        "presentation-conflict",
        "A saved presentation already uses this deck id.",
        409,
        error.meta,
      );
    }

    if (error.code === "P2025") {
      return jsonError(
        "presentation-not-found",
        "Saved presentation was not found.",
        404,
      );
    }
  }

  return jsonError(
    "presentation-persistence-failed",
    "Presentation persistence request failed.",
    500,
  );
}
