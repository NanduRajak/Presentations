# SlideForge Build Plan

SlideForge is an AI-assisted presentation workspace for generating, editing, previewing, and exporting editable 16:9 PowerPoint decks.

This is the maintained project plan. The original source plan remains outside the repository at `/Users/nandurajak/Downloads/PLAN(1).md` and must not be edited.

## Current Stack

- Next.js 16.2.5 with App Router
- React 19.2.4
- TypeScript 5
- Tailwind CSS v4 through `@tailwindcss/postcss`
- AI SDK v6 with Vercel AI Gateway model strings
- Zod 4 for generation request and output schemas
- PptxGenJS 4 for editable PowerPoint export
- Prisma 7 with Prisma Postgres for saved editable deck JSON
- shadcn/ui-owned components and Lucide icons for the app workspace
- pnpm workspace

## Product Direction

The app should feel like a focused production tool, not a marketing page. The first screen should help a user start a deck, understand build progress, and see where generated presentations will appear.

Core product requirements:

- Generate structured slide JSON from a prompt.
- Preview slides in a browser using the same slide model used for export.
- Export fully editable `.pptx` files.
- Support later conversational edits such as changing a slide, theme, chart, or section.
- Keep the slide schema as the contract between AI generation, preview rendering, persistence, and PPTX export.

## Milestones

### 0-foundation

Set up a maintainable project foundation before building AI, database, or export features.

- Add this maintained plan and a task tracker.
- Keep App Router routes in `src/app`.
- Add shared application code outside routes only when it has real content.
- Replace the default Next.js starter page with a minimal SlideForge app shell.
- Update app metadata from starter defaults.
- Avoid broad dependency installation.

### 1-runtime-skills

Create the provider-neutral skill layer that forces planning before slide generation.

- Add app-owned runtime skills for brief intake, narrative planning, layout planning, visual design, content discipline, PPTX export readiness, and final validation.
- Keep skills concise and typed so future AI routes can select and execute them consistently.
- Require final validation before returning generated slides or PPTX output.
- Distill guidance from external presentation skills without copying their full content into the app.

### 2-core-types

Define the data contract for generated decks.

- Add TypeScript slide and presentation types.
- Define supported slide layouts and chart shapes.
- Add dependency-free contract validation until a runtime schema library is introduced.
- Add a shared layout catalog for AI prompts, browser preview, and PPTX export.
- Add lightweight sample decks for local UI preview without AI calls.
- Keep the schema small enough for reliable AI output.

## Slide JSON Contract

Generated decks must use the shared `PresentationDeck` shape:

- A deck has `id`, `title`, `description`, `status`, `audience`, `goal`, `theme`, timestamps, and ordered `slides`.
- A slide has a contiguous 1-based `index`, `title`, `layout`, `visualRole`, `contentDensity`, `speakerNotes`, and `elements`.
- Slide elements are typed as `text`, `visual`, or `chart`.
- Every slide must have at least one visual or chart element.
- Layouts must come from the shared layout catalog.
- Placeholder content is invalid.

### 3-generator

Build the AI generation contract and streaming route.

- Use AI SDK v6 `streamText` with `Output.object` for structured generation.
- Read the model from `SLIDEFORGE_AI_MODEL` and credentials from `AI_GATEWAY_API_KEY`.
- Add generation prompts and layout instructions from runtime skills and the layout catalog.
- Stream generation status to the UI through `/api/presentations/generate`.
- Return structured slide JSON only after validation passes.
- Persist generated slides after persistence is available.

### 4-editor

Build the browser editing and preview surface.

- Render 16:9 slide previews from slide JSON.
- Add slide navigation and selected-slide editing.
- Add empty states and contract validation feedback for local edits.
- Keep editor components separate from generation logic.

### 5-export

Build PowerPoint export.

- Convert slide JSON to `.pptx` using PptxGenJS.
- Use a 16:9 layout.
- Preserve editability of text, shapes, charts, and images where possible.
- Add a download route after server-side builder logic exists.
- Keep export server-side so the client editor stays small.

### 6-persistence-flow

Add durable saved decks without adding authentication yet.

- Add Prisma and Prisma Postgres for presentation storage.
- Store editable `PresentationDeck` JSON, validation state, generation metadata, and export metadata.
- Add routes for listing, saving, loading, and updating saved presentations.
- Wire the generation/edit/export workspace to save only valid decks.
- Add a repeatable persistence verification script for DB-backed save, load, update, validation, and export checks.
- Keep local environment variables untracked.
- Defer authentication until saved deck workflows are stable.

### 7-polish

Improve reliability and user experience.

- Add file upload context for PDF, DOCX, and text sources.
- Add accessibility and keyboard interaction checks.
- Add focused tests for schemas, generation contracts, API routes, and PPTX export.
- Add production error handling and observability hooks.

## Runtime Skill Flow

The future LLM generation route must run these steps in order:

1. Convert the user prompt into a deck brief.
2. Select applicable runtime skills from the registry.
3. Produce a narrative deck plan.
4. Produce slide-by-slide layout plans.
5. Produce a visual design system.
6. Generate slide JSON only after planning passes.
7. Run final validation.
8. Revise the plan or slide JSON until blocking validation issues are cleared.

## Architecture Defaults

- Prefer server components unless client interactivity is required.
- Keep route handlers thin and move domain logic into `src/lib`.
- Keep reusable UI in `src/components`.
- Keep shared types in `src/types`.
- Keep hooks in `src/hooks` only when client state needs reuse.
- Add dependencies per milestone, not all at once.

## Git Workflow

- Use a feature branch for each implementation milestone.
- Commit semantic chunks rather than one large mixed commit.
- Keep commit subjects short and action-oriented.
- Run lint and build before finalizing a milestone.

## Reference Docs

- Next.js App Router project structure: https://nextjs.org/docs/app/getting-started/project-structure
- Tailwind CSS v4 with Next.js: https://tailwindcss.com/docs/installation/framework-guides/nextjs
- Prisma with Next.js: https://docs.prisma.io/docs/guides/frameworks/nextjs
- Git commit guidance: https://git-scm.com/docs/git-commit
