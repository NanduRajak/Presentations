import type { FoundationMilestone, RecentPresentation } from "@/types/foundation";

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
    status: "active",
    summary: "Slide schema, presentation state, layout catalog, and validation contract.",
    tasksCompleted: 0,
    tasksTotal: 4,
  },
  {
    id: "3-generator",
    title: "Generator",
    status: "planned",
    summary: "AI prompt contract, structured slide output, and generation stream states.",
    tasksCompleted: 0,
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

export const recentPresentations: RecentPresentation[] = [
  {
    id: "seed-board-review",
    title: "Board Review Draft",
    status: "planned",
    updatedAt: "Not generated yet",
    slideCount: 0,
  },
  {
    id: "seed-market-map",
    title: "Market Map",
    status: "planned",
    updatedAt: "Not generated yet",
    slideCount: 0,
  },
];

export const appStats = [
  { label: "Foundation tasks", value: "6/6" },
  { label: "Planned milestones", value: "8" },
  { label: "Runtime AI calls", value: "0" },
];
