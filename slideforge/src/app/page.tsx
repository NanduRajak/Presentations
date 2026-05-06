import { PresentationEditor } from "@/components/presentations";
import {
  appStats,
  foundationMilestones,
  generationProgressSteps,
  recentPresentations,
} from "@/lib/foundation";
import { sampleDecks } from "@/lib/presentations";

export default function Home() {
  const activeMilestone = foundationMilestones.find(
    (milestone) => milestone.status === "active",
  );
  const activeMilestoneProgress = activeMilestone
    ? `${(activeMilestone.tasksCompleted / activeMilestone.tasksTotal) * 100}%`
    : "0%";

  return (
    <main className="min-h-screen bg-[#f7f4ee] text-[#181713]">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-5 py-6 sm:px-8 lg:px-10">
        <header className="flex flex-col gap-5 border-b border-[#181713]/10 pb-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#686052]">
              SlideForge
            </p>
            <h1 className="mt-3 max-w-3xl text-balance text-4xl font-semibold leading-tight tracking-normal sm:text-5xl">
              Build editable presentation decks from one focused prompt.
            </h1>
          </div>
          <div className="grid grid-cols-3 gap-3 md:min-w-[360px]">
            {appStats.map((stat) => (
              <div
                className="rounded-lg bg-white px-4 py-3 shadow-[0_1px_0_rgba(0,0,0,0.08),0_18px_40px_rgba(40,35,24,0.08)]"
                key={stat.label}
              >
                <p className="font-mono text-xl font-semibold tabular-nums">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs font-medium text-[#746c5d]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </header>

        <section className="grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.65fr)]">
          <div className="rounded-lg bg-[#181713] p-4 text-[#fffaf0] shadow-[0_30px_80px_rgba(24,23,19,0.22)] sm:p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#c7bca5]">
                  New deck
                </p>
                <h2 className="mt-3 max-w-2xl text-balance text-3xl font-semibold leading-tight">
                  Describe the story, audience, and outcome.
                </h2>
              </div>
              <span className="rounded-md bg-[#d8f275] px-3 py-2 text-sm font-semibold text-[#181713]">
                Generator contract ready
              </span>
            </div>

            <form className="mt-8 grid gap-4" action="#">
              <label className="grid gap-3" htmlFor="deck-prompt">
                <span className="text-sm font-medium text-[#d8d0c0]">
                  Presentation prompt
                </span>
                <textarea
                  className="min-h-44 resize-none rounded-md bg-[#fffaf0] p-4 text-base leading-7 text-[#181713] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)] outline-none transition-shadow focus:shadow-[inset_0_0_0_2px_#d8f275]"
                  id="deck-prompt"
                  name="prompt"
                  placeholder="Create a 10-slide board update for Q2 pipeline health, including risks, next actions, and a concise close."
                />
              </label>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-xl text-pretty text-sm leading-6 text-[#c7bca5]">
                  Generation now streams through a typed route when AI Gateway
                  credentials and a SlideForge model are configured.
                </p>
                <button
                  className="min-h-11 rounded-md bg-[#d8f275] px-5 py-3 text-sm font-semibold text-[#181713] transition-transform active:scale-[0.96]"
                  disabled
                  type="button"
                >
                  Wire client next
                </button>
              </div>
            </form>
          </div>

          <aside className="rounded-lg bg-white p-5 shadow-[0_1px_0_rgba(0,0,0,0.08),0_18px_40px_rgba(40,35,24,0.08)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#746c5d]">
                  Active milestone
                </p>
                <h2 className="mt-3 text-2xl font-semibold">
                  {activeMilestone?.title}
                </h2>
              </div>
              <span className="rounded-md bg-[#181713] px-3 py-2 text-sm font-semibold text-white">
                {activeMilestone?.id}
              </span>
            </div>
            <p className="mt-4 text-pretty text-sm leading-6 text-[#5f584b]">
              {activeMilestone?.summary}
            </p>
            <div className="mt-6">
              <div className="flex items-center justify-between text-sm font-medium">
                <span>Progress</span>
                <span className="font-mono tabular-nums">
                  {activeMilestone?.tasksCompleted}/{activeMilestone?.tasksTotal}
                </span>
              </div>
              <div className="mt-3 h-2 rounded-full bg-[#ece4d8]">
                <div
                  className="h-2 rounded-full bg-[#181713]"
                  style={{ width: activeMilestoneProgress }}
                />
              </div>
            </div>
          </aside>
        </section>

        <section className="rounded-lg bg-white p-5 shadow-[0_1px_0_rgba(0,0,0,0.08),0_18px_40px_rgba(40,35,24,0.08)]">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#746c5d]">
                Generation stream
              </p>
              <h2 className="mt-2 text-2xl font-semibold">
                Planning-first pipeline
              </h2>
            </div>
            <p className="text-sm font-medium text-[#746c5d]">
              Route: /api/presentations/generate
            </p>
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-5">
            {generationProgressSteps.map((step) => (
              <article
                className="rounded-md bg-[#f7f4ee] p-4 shadow-[inset_0_0_0_1px_rgba(24,23,19,0.08)]"
                key={step.status}
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={[
                      "h-2.5 w-2.5 rounded-full",
                      step.state === "done" ? "bg-[#315c54]" : "",
                      step.state === "active" ? "bg-[#d8f275]" : "",
                      step.state === "pending" ? "bg-[#c7bca5]" : "",
                    ].join(" ")}
                  />
                  <span className="rounded-md bg-white px-2.5 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#5f584b]">
                    {step.state}
                  </span>
                </div>
                <h3 className="mt-4 font-semibold">{step.title}</h3>
                <p className="mt-2 text-pretty text-sm leading-6 text-[#5f584b]">
                  {step.detail}
                </p>
              </article>
            ))}
          </div>
        </section>

        <PresentationEditor decks={sampleDecks} />

        <section className="grid gap-5 lg:grid-cols-[minmax(300px,0.85fr)_minmax(0,1.15fr)]">
          <div className="rounded-lg bg-white p-5 shadow-[0_1px_0_rgba(0,0,0,0.08),0_18px_40px_rgba(40,35,24,0.08)]">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Recent presentations</h2>
              <span className="text-sm font-medium text-[#746c5d]">Static preview</span>
            </div>
            <div className="mt-5 grid gap-3">
              {recentPresentations.map((presentation) => (
                <article
                  className="rounded-md bg-[#f7f4ee] p-4 shadow-[inset_0_0_0_1px_rgba(24,23,19,0.08)]"
                  key={presentation.id}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">{presentation.title}</h3>
                      <p className="mt-1 text-sm text-[#746c5d]">
                        {presentation.updatedAt}
                      </p>
                    </div>
                    <span className="rounded-md bg-white px-2.5 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#5f584b]">
                      {presentation.status}
                    </span>
                  </div>
                  <p className="mt-4 font-mono text-sm tabular-nums text-[#5f584b]">
                    {presentation.slideCount} slides
                  </p>
                </article>
              ))}
            </div>
          </div>

          <div className="rounded-lg bg-white p-5 shadow-[0_1px_0_rgba(0,0,0,0.08),0_18px_40px_rgba(40,35,24,0.08)]">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#746c5d]">
                  Task progress
                </p>
                <h2 className="mt-2 text-2xl font-semibold">
                  Build sequence
                </h2>
              </div>
              <p className="text-sm font-medium text-[#746c5d]">
                Source: docs/TASKS.md
              </p>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {foundationMilestones.map((milestone) => (
                <article
                  className="rounded-md bg-[#f7f4ee] p-4 shadow-[inset_0_0_0_1px_rgba(24,23,19,0.08)]"
                  key={milestone.id}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">{milestone.title}</h3>
                      <p className="mt-1 font-mono text-xs text-[#746c5d]">
                        {milestone.id}
                      </p>
                    </div>
                    <span className="rounded-md bg-white px-2.5 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#5f584b]">
                      {milestone.status}
                    </span>
                  </div>
                  <p className="mt-3 text-pretty text-sm leading-6 text-[#5f584b]">
                    {milestone.summary}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
