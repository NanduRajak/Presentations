import type { ContentDensity, SlideLayout, SlideVisualRole } from "./presentation";

export type PresentationSkillStage =
  | "briefing"
  | "narrative"
  | "layout"
  | "design"
  | "content"
  | "export"
  | "validation";

export type PresentationSkillId =
  | "brief-intake"
  | "narrative-architecture"
  | "layout-planning"
  | "visual-design-system"
  | "slide-content-discipline"
  | "pptx-export-readiness"
  | "final-validation";

export type PresentationSkill = {
  id: PresentationSkillId;
  title: string;
  stage: PresentationSkillStage;
  required: boolean;
  activation: string;
  instructions: string[];
  outputContract: string[];
  sourceInfluences: string[];
};

export type DeckBrief = {
  topic: string;
  audience: string;
  goal: string;
  tone: string;
  slideCount: number;
  sourceMaterial: string[];
  constraints: string[];
  missingInfo: string[];
};

export type DeckSection = {
  title: string;
  purpose: string;
  slideIndexes: number[];
};

export type DeckPlan = {
  title: string;
  audience: string;
  goal: string;
  narrativeArc: string;
  sections: DeckSection[];
  successCriteria: string[];
};

export type SlidePlan = {
  index: number;
  title: string;
  intent: string;
  layout: SlideLayout;
  visualRole: SlideVisualRole;
  contentDensity: ContentDensity;
  requiredVisual: string;
  responsiveNotes: string;
  exportNotes: string;
};

export type ValidationIssue = {
  code: string;
  severity: "blocking" | "warning";
  message: string;
  skillId: PresentationSkillId;
};

export type ValidationResult = {
  ok: boolean;
  issues: ValidationIssue[];
};
