import type {
  PresentationGenerationResult,
} from "@/types/presentation-generation";
import type { ValidationIssue, ValidationResult } from "@/types/presentation-skills";
import { validatePresentationPlan, validateSkillRegistry } from "@/lib/ai/skills";
import { validateDeckContract } from "@/lib/presentations";
import type { PresentationGenerationModelOutput } from "./schemas";

function mergeValidationIssues(
  result: PresentationGenerationModelOutput,
): ValidationIssue[] {
  const registryValidation = validateSkillRegistry();
  const planValidation = validatePresentationPlan({
    brief: result.brief,
    deckPlan: result.deckPlan,
    slidePlans: result.slidePlans,
  });
  const deckValidation = validateDeckContract(result.deck);

  const deckIssues: ValidationIssue[] = deckValidation.issues.map((issue) => ({
    code: issue.code,
    severity: "blocking",
    message: issue.slideId
      ? `${issue.message} Slide: ${issue.slideId}.`
      : issue.message,
    skillId: "final-validation",
  }));

  if (result.deck.status !== "ready") {
    deckIssues.push({
      code: "deck-not-ready",
      severity: "blocking",
      message: "Generated deck must use ready status before completion.",
      skillId: "final-validation",
    });
  }

  return [
    ...registryValidation.issues,
    ...planValidation.issues,
    ...deckIssues,
    ...result.validation.issues,
  ];
}

export function validateGenerationResult(
  result: PresentationGenerationModelOutput,
): PresentationGenerationResult {
  const issues = mergeValidationIssues(result);
  const validation: ValidationResult = {
    ok: issues.every((issue) => issue.severity !== "blocking"),
    issues,
  };

  return {
    ...result,
    validation,
  };
}
