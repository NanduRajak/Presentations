import type { SlideLayout, SlideVisualRole } from "@/types/presentation";

export type SlideLayoutDefinition = {
  id: SlideLayout;
  label: string;
  purpose: string;
  bestFor: string[];
  defaultVisualRole: SlideVisualRole;
  exportSafe: boolean;
};

export const slideLayoutCatalog = [
  {
    id: "title",
    label: "Title",
    purpose: "Open the deck with a clear promise, audience signal, and framing line.",
    bestFor: ["deck opening", "executive framing", "keynote start"],
    defaultVisualRole: "shape-system",
    exportSafe: true,
  },
  {
    id: "agenda",
    label: "Agenda",
    purpose: "Preview the deck structure with short numbered sections.",
    bestFor: ["meeting flow", "workshop sequence", "review structure"],
    defaultVisualRole: "icon-system",
    exportSafe: true,
  },
  {
    id: "section-divider",
    label: "Section divider",
    purpose: "Create a strong transition between narrative sections.",
    bestFor: ["chapter break", "topic shift", "pace reset"],
    defaultVisualRole: "shape-system",
    exportSafe: true,
  },
  {
    id: "title-content",
    label: "Title and content",
    purpose: "Explain one idea with concise supporting copy.",
    bestFor: ["single insight", "recommendation", "context slide"],
    defaultVisualRole: "icon-system",
    exportSafe: true,
  },
  {
    id: "two-column",
    label: "Two column",
    purpose: "Compare, balance, or pair an idea with supporting evidence.",
    bestFor: ["before and after", "problem and solution", "tradeoff"],
    defaultVisualRole: "image",
    exportSafe: true,
  },
  {
    id: "image-led",
    label: "Image led",
    purpose: "Anchor a slide around a strong visual with minimal text.",
    bestFor: ["product story", "customer scenario", "place or object"],
    defaultVisualRole: "image",
    exportSafe: true,
  },
  {
    id: "stat-cards",
    label: "Stat cards",
    purpose: "Make metrics scannable through large numeric callouts.",
    bestFor: ["KPI update", "traction", "survey results"],
    defaultVisualRole: "shape-system",
    exportSafe: true,
  },
  {
    id: "comparison",
    label: "Comparison",
    purpose: "Show differences between options, segments, or states.",
    bestFor: ["vendor choice", "strategy options", "market segments"],
    defaultVisualRole: "table",
    exportSafe: true,
  },
  {
    id: "timeline",
    label: "Timeline",
    purpose: "Show sequence, roadmap, dependencies, or progress over time.",
    bestFor: ["roadmap", "milestones", "process history"],
    defaultVisualRole: "shape-system",
    exportSafe: true,
  },
  {
    id: "chart",
    label: "Chart",
    purpose: "Make data patterns and comparisons explicit.",
    bestFor: ["trend", "distribution", "ranking", "forecast"],
    defaultVisualRole: "chart",
    exportSafe: true,
  },
  {
    id: "quote",
    label: "Quote",
    purpose: "Use a customer, stakeholder, or source quote as the main evidence.",
    bestFor: ["voice of customer", "market proof", "testimony"],
    defaultVisualRole: "quote",
    exportSafe: true,
  },
  {
    id: "closing",
    label: "Closing",
    purpose: "End with the decision, ask, next action, or call to action.",
    bestFor: ["next steps", "approval ask", "summary close"],
    defaultVisualRole: "shape-system",
    exportSafe: true,
  },
] as const satisfies readonly SlideLayoutDefinition[];

export function getSlideLayoutDefinition(
  layout: SlideLayout,
): SlideLayoutDefinition | undefined {
  return slideLayoutCatalog.find((definition) => definition.id === layout);
}
