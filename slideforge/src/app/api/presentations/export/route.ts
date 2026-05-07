import {
  buildPresentationPptx,
  getPptxFileName,
  parseExportRequest,
} from "@/lib/presentations/export";
import { validateDeckContract } from "@/lib/presentations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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

  const parsedRequest = parseExportRequest(body);

  if (!parsedRequest.ok) {
    return Response.json(
      {
        error: {
          code: "invalid-export-request",
          message: "Presentation export request is invalid.",
          details: parsedRequest.issues,
        },
      },
      { status: 400 },
    );
  }

  const validation = validateDeckContract(parsedRequest.deck);

  if (!validation.ok) {
    return Response.json(
      {
        error: {
          code: "deck-validation-failed",
          message: "Deck must pass validation before export.",
          issues: validation.issues,
        },
      },
      { status: 422 },
    );
  }

  try {
    const pptx = await buildPresentationPptx(parsedRequest.deck);
    const fileName = getPptxFileName(parsedRequest.deck.title);

    return new Response(new Uint8Array(pptx), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Content-Length": String(pptx.length),
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return Response.json(
      {
        error: {
          code: "pptx-export-failed",
          message: "PPTX export failed.",
        },
      },
      { status: 500 },
    );
  }
}
