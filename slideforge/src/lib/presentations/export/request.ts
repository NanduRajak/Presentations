import type { PresentationDeck } from "@/types/presentation";

export type ExportRequestParseResult =
  | { ok: true; deck: PresentationDeck }
  | { ok: false; issues: string[] };

type JsonObject = Record<string, unknown>;

export function parseExportRequest(input: unknown): ExportRequestParseResult {
  if (!isObject(input)) {
    return {
      ok: false,
      issues: ["Request body must be a presentation deck object."],
    };
  }

  const issues: string[] = [];

  for (const field of [
    "id",
    "title",
    "description",
    "status",
    "audience",
    "goal",
    "createdAt",
    "updatedAt",
  ]) {
    if (typeof input[field] !== "string") {
      issues.push(`${field} must be a string.`);
    }
  }

  if (!isObject(input.theme)) {
    issues.push("theme must be an object.");
  } else {
    if (!isObject(input.theme.palette)) {
      issues.push("theme.palette must be an object.");
    }

    if (!isObject(input.theme.typography)) {
      issues.push("theme.typography must be an object.");
    }
  }

  if (!Array.isArray(input.slides)) {
    issues.push("slides must be an array.");
  }

  if (issues.length > 0) {
    return { ok: false, issues };
  }

  return {
    ok: true,
    deck: input as PresentationDeck,
  };
}

function isObject(input: unknown): input is JsonObject {
  return typeof input === "object" && input !== null && !Array.isArray(input);
}
