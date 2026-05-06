import type {
  PresentationSkill,
  PresentationSkillId,
  PresentationSkillStage,
} from "@/types/presentation-skills";

export const presentationSkillStages = [
  "briefing",
  "narrative",
  "layout",
  "design",
  "content",
  "export",
  "validation",
] as const satisfies readonly PresentationSkillStage[];

export const presentationSkills = [
  {
    id: "brief-intake",
    title: "Brief intake",
    stage: "briefing",
    required: true,
    activation: "Always run first for any generated deck.",
    instructions: [
      "Extract the audience, goal, tone, slide count, source material, constraints, and missing information before planning slides.",
      "Ask for missing high-impact information only when it blocks a useful first deck.",
      "Do not generate slide JSON during intake.",
    ],
    outputContract: [
      "Return a DeckBrief.",
      "Keep missingInfo explicit when the user prompt is underspecified.",
    ],
    sourceInfluences: ["skills.sh/docs", "anthropics/skills/pptx"],
  },
  {
    id: "narrative-architecture",
    title: "Narrative architecture",
    stage: "narrative",
    required: true,
    activation: "Run after brief intake and before layout planning.",
    instructions: [
      "Convert the brief into a beginning, middle, and end with a clear decision or takeaway.",
      "Group slides into sections with a distinct job for each section.",
      "Remove redundant points before they become slides.",
    ],
    outputContract: [
      "Return a DeckPlan.",
      "Every section must map to one or more slide indexes.",
    ],
    sourceInfluences: ["slides-generator", "pptx-presentation-builder"],
  },
  {
    id: "layout-planning",
    title: "Layout planning",
    stage: "layout",
    required: true,
    activation: "Run after narrative planning and before content drafting.",
    instructions: [
      "Select a layout for every slide based on that slide's intent.",
      "Vary layouts across adjacent slides unless repetition is deliberate and explained.",
      "Plan responsive 16:9 preview behavior before rendering content.",
    ],
    outputContract: [
      "Return SlidePlan[] with layout, intent, visual role, responsive notes, and export notes.",
      "Do not allow text-only slide plans.",
    ],
    sourceInfluences: ["anthropics/skills/pptx", "slidev"],
  },
  {
    id: "visual-design-system",
    title: "Visual design system",
    stage: "design",
    required: true,
    activation: "Run before slide JSON generation.",
    instructions: [
      "Choose a content-informed palette, typography direction, motif, spacing rhythm, and contrast rules.",
      "Use one dominant visual direction with supporting accents instead of equal-weight colors.",
      "Keep design choices compatible with browser preview and editable PPTX export.",
    ],
    outputContract: [
      "Return palette, typography, motif, spacing, and accessibility guidance.",
      "Explain how the design supports the user's audience and goal.",
    ],
    sourceInfluences: ["anthropics/skills/pptx", "pptx-presentation-builder"],
  },
  {
    id: "slide-content-discipline",
    title: "Slide content discipline",
    stage: "content",
    required: true,
    activation: "Run while drafting and revising slide content.",
    instructions: [
      "Use concise headings, focused supporting copy, and meaningful visuals.",
      "Prevent walls of text, weak generic titles, repeated layouts, and placeholder copy.",
      "Prefer charts, comparisons, timelines, stat callouts, images, or icon systems over plain bullets.",
    ],
    outputContract: [
      "Every slide must have a visual role.",
      "High-density slides must be redesigned or split unless the user explicitly asks for reference-heavy material.",
    ],
    sourceInfluences: ["anthropics/skills/pptx", "slides-generator"],
  },
  {
    id: "pptx-export-readiness",
    title: "PPTX export readiness",
    stage: "export",
    required: true,
    activation: "Run before accepting final slide JSON for PPTX generation.",
    instructions: [
      "Keep slides in 16:9 structure with export-safe text, shapes, charts, images, and tables.",
      "Avoid design decisions that rely on browser-only effects when an editable PPTX is required.",
      "Flag any unsupported animation, overflow, clipping, or non-editable content assumption.",
    ],
    outputContract: [
      "Every slide plan must include export notes.",
      "Blocking issues must be returned before PPTX generation.",
    ],
    sourceInfluences: ["anthropics/skills/pptx"],
  },
  {
    id: "final-validation",
    title: "Final validation",
    stage: "validation",
    required: true,
    activation: "Always run before returning generated slides or PPTX output.",
    instructions: [
      "Check goal alignment, slide order, layout variety, density, visual coverage, contrast, responsive safety, export safety, and placeholder content.",
      "Return blocking issues when quality is unsafe.",
      "Revise the plan or slide JSON until blocking issues are cleared.",
    ],
    outputContract: [
      "Return ValidationResult.",
      "Do not mark ok true when blocking issues exist.",
    ],
    sourceInfluences: ["anthropics/skills/pptx", "verification-before-completion"],
  },
] as const satisfies readonly PresentationSkill[];

export const requiredGenerationSkillIds = presentationSkills
  .filter((skill) => skill.required)
  .map((skill) => skill.id);

export function getSkillById(id: PresentationSkillId): PresentationSkill | undefined {
  return presentationSkills.find((skill) => skill.id === id);
}

export function getSkillsForStage(stage: PresentationSkillStage): PresentationSkill[] {
  return presentationSkills.filter((skill) => skill.stage === stage);
}

export function getOrderedPresentationSkills(): PresentationSkill[] {
  return presentationSkillStages.flatMap((stage) => getSkillsForStage(stage));
}
