# SlideForge Task Tracker

Track implementation here. Update this file when scope changes or tasks are completed. Do not edit `/Users/nandurajak/Downloads/PLAN(1).md`.

## 0-foundation

- [x] Add maintained project plan in `docs/PLAN.md`.
- [x] Add task tracker in `docs/TASKS.md`.
- [x] Update app metadata to SlideForge.
- [x] Add useful shared foundation data or types.
- [x] Replace starter page with a production-style app shell.
- [x] Run lint and build.
- [x] Commit foundation work in clean semantic commits.

## 1-runtime-skills

- [x] Define runtime presentation skill types.
- [x] Add provider-neutral skill registry.
- [x] Add final validation contract.
- [x] Document runtime skill flow.
- [x] Run lint and build for runtime skills.

## 2-core-types

- [x] Define slide layout types.
- [x] Define presentation and generation state types.
- [x] Add dependency-free deck contract validation.
- [x] Add shared layout catalog.
- [x] Add lightweight sample deck data.
- [x] Document the slide JSON contract.

## 3-generator

- [x] Choose AI SDK integration after checking current official docs.
- [x] Add generation prompt contract.
- [x] Add streaming generation route.
- [x] Add UI status states for generation progress.

## 4-editor

- [x] Add 16:9 slide canvas.
- [x] Add slide list and selected slide state.
- [x] Add basic slide detail editing.
- [x] Add empty and error states.

## 5-export

- [x] Choose and install PPTX dependency at export milestone.
- [x] Add JSON-to-PPTX builder.
- [x] Add export route.
- [x] Verify export returns non-empty PPTX bytes and invalid deck errors.

## 6-persistence-flow

- [x] Choose Prisma Postgres environment strategy.
- [x] Add Prisma schema and generated client workflow.
- [x] Add initial presentation migration artifact.
- [x] Add saved presentation API routes.
- [x] Add save/load UI for editable deck JSON.
- [x] Normalize persistence API error responses.
- [x] Add persistence verification script.
- [x] Run Prisma migration against a configured database.
- [x] Verify save/load with a real `DATABASE_URL`.

## 7-polish

- [ ] Add upload context support.
- [ ] Add accessibility checks.
- [ ] Add focused tests.
- [ ] Add production error handling.
