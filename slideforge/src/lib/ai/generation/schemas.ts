import { z } from "zod";

export const generationRequestSchema = z.object({
  prompt: z.string().trim().min(1, "Prompt is required."),
  slideCount: z.number().int().min(1).max(30).optional(),
  tone: z.string().trim().min(1).optional(),
  audience: z.string().trim().min(1).optional(),
  constraints: z.array(z.string().trim().min(1)).optional(),
});

const slideLayoutSchema = z.enum([
  "title",
  "agenda",
  "section-divider",
  "title-content",
  "two-column",
  "image-led",
  "stat-cards",
  "comparison",
  "timeline",
  "chart",
  "quote",
  "closing",
]);

const slideVisualRoleSchema = z.enum([
  "image",
  "chart",
  "icon-system",
  "shape-system",
  "table",
  "quote",
]);

const contentDensitySchema = z.enum(["low", "medium", "high"]);

const deckBriefSchema = z.object({
  topic: z.string().trim().min(1),
  audience: z.string().trim().min(1),
  goal: z.string().trim().min(1),
  tone: z.string().trim().min(1),
  slideCount: z.number().int().min(1).max(30),
  sourceMaterial: z.array(z.string()),
  constraints: z.array(z.string()),
  missingInfo: z.array(z.string()),
});

const deckPlanSchema = z.object({
  title: z.string().trim().min(1),
  audience: z.string().trim().min(1),
  goal: z.string().trim().min(1),
  narrativeArc: z.string().trim().min(1),
  sections: z.array(
    z.object({
      title: z.string().trim().min(1),
      purpose: z.string().trim().min(1),
      slideIndexes: z.array(z.number().int().min(1)),
    }),
  ),
  successCriteria: z.array(z.string().trim().min(1)),
});

const slidePlanSchema = z.object({
  index: z.number().int().min(1),
  title: z.string().trim().min(1),
  intent: z.string().trim().min(1),
  layout: slideLayoutSchema,
  visualRole: slideVisualRoleSchema,
  contentDensity: contentDensitySchema,
  requiredVisual: z.string().trim().min(1),
  responsiveNotes: z.string().trim().min(1),
  exportNotes: z.string().trim().min(1),
});

const designSystemSchema = z.object({
  palette: z.object({
    background: z.string().trim().min(1),
    foreground: z.string().trim().min(1),
    primary: z.string().trim().min(1),
    secondary: z.string().trim().min(1),
    accent: z.string().trim().min(1),
    muted: z.string().trim().min(1),
  }),
  typography: z.object({
    heading: z.string().trim().min(1),
    body: z.string().trim().min(1),
  }),
  motif: z.string().trim().min(1),
  spacing: z.string().trim().min(1),
  accessibility: z.string().trim().min(1),
});

const textSlideElementSchema = z.object({
  id: z.string().trim().min(1),
  type: z.literal("text"),
  text: z.string().trim().min(1),
  role: z.enum(["title", "subtitle", "body", "caption", "stat"]),
});

const visualSlideElementSchema = z.object({
  id: z.string().trim().min(1),
  type: z.literal("visual"),
  visualRole: slideVisualRoleSchema,
  description: z.string().trim().min(1),
  alt: z.string().trim().min(1),
});

const chartSlideElementSchema = z.object({
  id: z.string().trim().min(1),
  type: z.literal("chart"),
  chartType: z.enum(["bar", "line", "pie", "doughnut"]),
  title: z.string().trim().min(1),
  labels: z.array(z.string().trim().min(1)),
  datasets: z.array(
    z.object({
      name: z.string().trim().min(1),
      values: z.array(z.number()),
    }),
  ),
});

const slideElementSchema = z.discriminatedUnion("type", [
  textSlideElementSchema,
  visualSlideElementSchema,
  chartSlideElementSchema,
]);

export const presentationDeckSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  status: z.enum(["draft", "planning", "generating", "ready", "exporting", "error"]),
  audience: z.string().trim().min(1),
  goal: z.string().trim().min(1),
  theme: z.object({
    id: z.string().trim().min(1),
    name: z.string().trim().min(1),
    palette: designSystemSchema.shape.palette,
    typography: designSystemSchema.shape.typography,
    motif: z.string().trim().min(1),
  }),
  slides: z.array(
    z.object({
      id: z.string().trim().min(1),
      index: z.number().int().min(1),
      title: z.string().trim().min(1),
      layout: slideLayoutSchema,
      visualRole: slideVisualRoleSchema,
      contentDensity: contentDensitySchema,
      speakerNotes: z.string(),
      elements: z.array(slideElementSchema),
    }),
  ),
  createdAt: z.string().trim().min(1),
  updatedAt: z.string().trim().min(1),
});

const validationIssueSchema = z.object({
  code: z.string().trim().min(1),
  severity: z.enum(["blocking", "warning"]),
  message: z.string().trim().min(1),
  skillId: z.enum([
    "brief-intake",
    "narrative-architecture",
    "layout-planning",
    "visual-design-system",
    "slide-content-discipline",
    "pptx-export-readiness",
    "final-validation",
  ]),
});

export const presentationGenerationOutputSchema = z.object({
  brief: deckBriefSchema,
  deckPlan: deckPlanSchema,
  slidePlans: z.array(slidePlanSchema),
  designSystem: designSystemSchema,
  deck: presentationDeckSchema,
  validation: z.object({
    ok: z.boolean(),
    issues: z.array(validationIssueSchema),
  }),
});

export type PresentationGenerationModelOutput = z.infer<
  typeof presentationGenerationOutputSchema
>;
