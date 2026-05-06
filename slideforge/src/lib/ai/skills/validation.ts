import type {
  DeckBrief,
  DeckPlan,
  PresentationSkillId,
  SlidePlan,
  ValidationIssue,
  ValidationResult,
} from "@/types/presentation-skills";
import { presentationSkillStages, presentationSkills } from "./registry";

export type PresentationPlanValidationInput = {
  brief: DeckBrief;
  deckPlan: DeckPlan;
  slidePlans: SlidePlan[];
};

const placeholderPattern = /\b(lorem|ipsum|placeholder|xxxx|tbd|todo|replace me|sample text)\b/i;

function blocking(
  code: string,
  message: string,
  skillId: PresentationSkillId,
): ValidationIssue {
  return {
    code,
    severity: "blocking",
    message,
    skillId,
  };
}

function warning(
  code: string,
  message: string,
  skillId: PresentationSkillId,
): ValidationIssue {
  return {
    code,
    severity: "warning",
    message,
    skillId,
  };
}

export function validateSkillRegistry(): ValidationResult {
  const issues: ValidationIssue[] = [];
  const ids = new Set<string>();

  for (const skill of presentationSkills) {
    if (ids.has(skill.id)) {
      issues.push(
        blocking("duplicate-skill-id", `Duplicate skill id: ${skill.id}.`, "final-validation"),
      );
    }

    ids.add(skill.id);
  }

  for (const stage of presentationSkillStages) {
    const hasSkill = presentationSkills.some((skill) => skill.stage === stage);

    if (!hasSkill) {
      issues.push(
        blocking("missing-stage-skill", `No presentation skill registered for ${stage}.`, "final-validation"),
      );
    }
  }

  return {
    ok: issues.every((issue) => issue.severity !== "blocking"),
    issues,
  };
}

export function validatePresentationPlan({
  brief,
  deckPlan,
  slidePlans,
}: PresentationPlanValidationInput): ValidationResult {
  const issues: ValidationIssue[] = [];
  const allText = [
    brief.topic,
    brief.audience,
    brief.goal,
    deckPlan.title,
    deckPlan.goal,
    deckPlan.narrativeArc,
    ...deckPlan.successCriteria,
    ...slidePlans.flatMap((slide) => [
      slide.title,
      slide.intent,
      slide.requiredVisual,
      slide.responsiveNotes,
      slide.exportNotes,
    ]),
  ].join(" ");

  if (!brief.audience.trim() || !deckPlan.audience.trim()) {
    issues.push(
      blocking(
        "missing-audience",
        "Audience must be known before the deck can be planned or generated.",
        "brief-intake",
      ),
    );
  }

  if (!brief.goal.trim() || !deckPlan.goal.trim()) {
    issues.push(
      blocking(
        "missing-goal",
        "User goal must be explicit before slide generation.",
        "brief-intake",
      ),
    );
  }

  if (brief.slideCount > 0 && slidePlans.length !== brief.slideCount) {
    issues.push(
      warning(
        "slide-count-mismatch",
        "Planned slide count does not match the requested brief slide count.",
        "layout-planning",
      ),
    );
  }

  if (deckPlan.sections.length === 0 || slidePlans.length === 0) {
    issues.push(
      blocking(
        "missing-deck-structure",
        "DeckPlan and SlidePlan[] are required before slide JSON generation.",
        "narrative-architecture",
      ),
    );
  }

  const indexes = slidePlans.map((slide) => slide.index);
  const hasInvalidOrder = indexes.some((index, position) => index !== position + 1);

  if (hasInvalidOrder) {
    issues.push(
      blocking(
        "invalid-slide-order",
        "Slide plans must use contiguous 1-based indexes in presentation order.",
        "narrative-architecture",
      ),
    );
  }

  const hasRepeatedLayouts = slidePlans.some(
    (slide, index) => index > 0 && slide.layout === slidePlans[index - 1]?.layout,
  );

  if (slidePlans.length > 2 && hasRepeatedLayouts) {
    issues.push(
      blocking(
        "repeated-adjacent-layouts",
        "Adjacent slide layouts repeat; vary layout or document a deliberate pattern.",
        "layout-planning",
      ),
    );
  }

  const textOnlySlides = slidePlans.filter((slide) => !slide.requiredVisual.trim());

  if (textOnlySlides.length > 0) {
    issues.push(
      blocking(
        "text-only-slides",
        "Every slide must include a planned visual element, chart, icon system, table, quote, or shape system.",
        "slide-content-discipline",
      ),
    );
  }

  const denseSlides = slidePlans.filter((slide) => slide.contentDensity === "high");

  if (denseSlides.length > Math.max(1, Math.floor(slidePlans.length / 4))) {
    issues.push(
      blocking(
        "excessive-content-density",
        "Too many high-density slides; simplify, split, or redesign before generation.",
        "slide-content-discipline",
      ),
    );
  }

  const missingResponsiveNotes = slidePlans.filter((slide) => !slide.responsiveNotes.trim());

  if (missingResponsiveNotes.length > 0) {
    issues.push(
      blocking(
        "missing-responsive-plan",
        "Every slide needs responsive 16:9 preview notes before rendering.",
        "layout-planning",
      ),
    );
  }

  const missingExportNotes = slidePlans.filter((slide) => !slide.exportNotes.trim());

  if (missingExportNotes.length > 0) {
    issues.push(
      blocking(
        "missing-export-plan",
        "Every slide needs PPTX export notes before export generation.",
        "pptx-export-readiness",
      ),
    );
  }

  if (placeholderPattern.test(allText)) {
    issues.push(
      blocking(
        "placeholder-content",
        "Placeholder content was found and must be removed before final output.",
        "final-validation",
      ),
    );
  }

  return {
    ok: issues.every((issue) => issue.severity !== "blocking"),
    issues,
  };
}
