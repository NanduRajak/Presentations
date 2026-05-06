import type { PresentationGenerationRequest } from "@/types/presentation-generation";
import { getOrderedPresentationSkills } from "@/lib/ai/skills";
import { slideLayoutCatalog } from "@/lib/presentations";

export function buildPresentationGenerationPrompt(
  request: PresentationGenerationRequest,
): string {
  const skills = getOrderedPresentationSkills()
    .map((skill) => {
      const instructions = skill.instructions.map((item) => `- ${item}`).join("\n");
      const outputContract = skill.outputContract.map((item) => `- ${item}`).join("\n");

      return [
        `Skill: ${skill.id}`,
        `Stage: ${skill.stage}`,
        `Activation: ${skill.activation}`,
        "Instructions:",
        instructions,
        "Output contract:",
        outputContract,
      ].join("\n");
    })
    .join("\n\n");

  const layouts = slideLayoutCatalog
    .map(
      (layout) =>
        `- ${layout.id}: ${layout.purpose} Default visual role: ${layout.defaultVisualRole}. Export safe: ${layout.exportSafe}.`,
    )
    .join("\n");

  return [
    "You are the SlideForge presentation generator.",
    "You must plan before generating slide JSON.",
    "Return only the structured object required by the schema.",
    "Do not include placeholder content.",
    "Every slide must include at least one visual or chart element.",
    "Slide indexes must be contiguous and 1-based.",
    "Use export-safe editable PPTX assumptions.",
    "Use responsive 16:9 preview notes for every slide plan.",
    "",
    "User request:",
    request.prompt,
    "",
    `Requested slide count: ${request.slideCount ?? "infer a practical count between 5 and 10"}`,
    `Audience hint: ${request.audience ?? "infer from prompt and mark missingInfo only when blocking"}`,
    `Tone hint: ${request.tone ?? "professional and concise"}`,
    `Constraints: ${(request.constraints ?? []).join("; ") || "none provided"}`,
    "",
    "Required runtime skills:",
    skills,
    "",
    "Allowed layouts:",
    layouts,
    "",
    "Output requirements:",
    "- brief must capture topic, audience, goal, tone, slideCount, sourceMaterial, constraints, and missingInfo.",
    "- deckPlan must define narrativeArc, sections, and successCriteria.",
    "- slidePlans must define layout, visualRole, contentDensity, requiredVisual, responsiveNotes, and exportNotes.",
    "- designSystem must include palette, typography, motif, spacing, and accessibility.",
    "- deck must be a PresentationDeck with ready status, matching brief and slide plans.",
    "- validation must reflect your own final validation, but the app will run blocking validation again.",
  ].join("\n");
}
