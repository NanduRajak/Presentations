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

export type SlideLayout =
  | "title"
  | "agenda"
  | "section-divider"
  | "title-content"
  | "two-column"
  | "image-led"
  | "stat-cards"
  | "comparison"
  | "timeline"
  | "chart"
  | "quote"
  | "closing";

export type ContentDensity = "low" | "medium" | "high";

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
  visualRole: "image" | "chart" | "icon-system" | "shape-system" | "table" | "quote";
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
