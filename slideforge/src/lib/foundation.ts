import type {
  FoundationMilestone,
  GenerationProgressStep,
  RecentPresentation,
} from "@/types/foundation";
import { sampleDecks, slideLayoutCatalog } from "@/lib/presentations";

export const foundationMilestones: FoundationMilestone[] = [
  {
    id: "0-foundation",
    title: "Foundation",
    status: "done",
    summary: "Project structure, maintained plan, task tracker, metadata, and app shell.",
    tasksCompleted: 6,
    tasksTotal: 6,
  },
  {
    id: "1-runtime-skills",
    title: "Runtime skills",
    status: "done",
    summary: "Provider-neutral presentation skills, staged generation flow, and final validation.",
    tasksCompleted: 4,
    tasksTotal: 4,
  },
  {
    id: "2-core-types",
    title: "Core types",
    status: "done",
    summary: "Slide schema, presentation state, layout catalog, and validation contract.",
    tasksCompleted: 6,
    tasksTotal: 6,
  },
  {
    id: "3-generator",
    title: "Generator",
    status: "active",
    summary: "AI prompt contract, structured slide output, and generation stream states.",
    tasksCompleted: 4,
    tasksTotal: 4,
  },
  {
    id: "4-editor",
    title: "Editor",
    status: "planned",
    summary: "16:9 slide canvas, slide navigation, selected slide editing, and empty states.",
    tasksCompleted: 0,
    tasksTotal: 4,
  },
  {
    id: "5-export",
    title: "Export",
    status: "planned",
    summary: "Editable PowerPoint export through a server-side PPTX builder.",
    tasksCompleted: 0,
    tasksTotal: 4,
  },
  {
    id: "6-persistence-auth",
    title: "Persistence and auth",
    status: "planned",
    summary: "Prisma, PostgreSQL, authentication, and dashboard CRUD.",
    tasksCompleted: 0,
    tasksTotal: 4,
  },
  {
    id: "7-polish",
    title: "Polish",
    status: "planned",
    summary: "Upload context, accessibility checks, tests, and production error handling.",
    tasksCompleted: 0,
    tasksTotal: 4,
  },
];

export const recentPresentations: RecentPresentation[] = sampleDecks.map((deck) => ({
  id: deck.id,
  title: deck.title,
  status: deck.status,
  updatedAt: "Sample deck",
  slideCount: deck.slides.length,
}));

export const appStats = [
  { label: "Deck samples", value: String(sampleDecks.length) },
  { label: "Slide layouts", value: String(slideLayoutCatalog.length) },
  { label: "Generator route", value: "SSE" },
];

export const generationProgressSteps: GenerationProgressStep[] = [
  {
    status: "received",
    title: "Receive brief",
    detail: "Validate prompt, slide count, tone, audience, and constraints.",
    state: "done",
  },
  {
    status: "planning",
    title: "Plan deck",
    detail: "Apply runtime skills, layout catalog, and narrative checks before slide JSON.",
    state: "done",
  },
  {
    status: "generating",
    title: "Generate structure",
    detail: "Stream AI SDK v6 structured output through the provider-neutral contract.",
    state: "active",
  },
  {
    status: "validating",
    title: "Validate output",
    detail: "Block unsafe decks with skill validation and core deck contract checks.",
    state: "pending",
  },
  {
    status: "complete",
    title: "Return deck",
    detail: "Emit complete event only after blocking issues are clear.",
    state: "pending",
  },
];
