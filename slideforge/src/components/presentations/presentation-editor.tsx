"use client";

import { useMemo, useState } from "react";
import { getSlideLayoutDefinition, validateDeckContract } from "@/lib/presentations";
import type {
  DeckContractIssue,
  PresentationDeck,
  Slide,
  TextSlideElement,
} from "@/types/presentation";
import { getSlideTextElements, SlidePreview } from "./slide-preview";

type PresentationEditorProps = {
  decks: PresentationDeck[];
};

const emptyDeck: PresentationDeck = {
  id: "empty",
  title: "",
  description: "",
  status: "draft",
  audience: "",
  goal: "",
  createdAt: "",
  updatedAt: "",
  theme: {
    id: "empty",
    name: "Empty",
    palette: {
      background: "#f7f4ee",
      foreground: "#181713",
      primary: "#181713",
      secondary: "#746c5d",
      accent: "#d8f275",
      muted: "#ece4d8",
    },
    typography: {
      heading: "Avenir Next",
      body: "Avenir",
    },
    motif: "",
  },
  slides: [],
};

function cloneDeck(deck: PresentationDeck): PresentationDeck {
  return JSON.parse(JSON.stringify(deck)) as PresentationDeck;
}

export function PresentationEditor({ decks }: PresentationEditorProps) {
  const initialDeck = decks[0] ?? emptyDeck;
  const [selectedDeckId, setSelectedDeckId] = useState(decks[0]?.id ?? "");
  const [deck, setDeck] = useState<PresentationDeck>(() => cloneDeck(initialDeck));
  const [selectedSlideId, setSelectedSlideId] = useState(deck.slides[0]?.id ?? "");
  const [exportState, setExportState] = useState<"idle" | "exporting">("idle");
  const [exportError, setExportError] = useState("");

  const selectedSlide = deck.slides.find((slide) => slide.id === selectedSlideId);
  const textElements = selectedSlide ? getSlideTextElements(selectedSlide) : [];
  const validation = useMemo(() => validateDeckContract(deck), [deck]);
  const selectedLayout = selectedSlide
    ? getSlideLayoutDefinition(selectedSlide.layout)
    : undefined;

  function selectDeck(deckId: string) {
    const nextDeck = decks.find((item) => item.id === deckId);

    if (!nextDeck) {
      return;
    }

    const clonedDeck = cloneDeck(nextDeck);
    setSelectedDeckId(deckId);
    setDeck(clonedDeck);
    setSelectedSlideId(clonedDeck.slides[0]?.id ?? "");
    setExportError("");
  }

  function updateSelectedSlide(updater: (slide: Slide) => Slide) {
    setExportError("");
    setDeck((currentDeck) => ({
      ...currentDeck,
      updatedAt: new Date().toISOString(),
      slides: currentDeck.slides.map((slide) =>
        slide.id === selectedSlideId ? updater(slide) : slide,
      ),
    }));
  }

  function updateTextElement(elementId: string, text: string) {
    updateSelectedSlide((slide) => ({
      ...slide,
      elements: slide.elements.map((element) =>
        element.id === elementId && element.type === "text"
          ? { ...element, text }
          : element,
      ),
    }));
  }

  async function exportDeck() {
    setExportState("exporting");
    setExportError("");

    try {
      const response = await fetch("/api/presentations/export", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(deck),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          error?: { message?: string };
        } | null;
        throw new Error(payload?.error?.message ?? "PPTX export failed.");
      }

      const blob = await response.blob();
      const fileName = getExportFileName(response, deck.title);
      const href = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = href;
      anchor.download = fileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(href);
    } catch (error) {
      setExportError(error instanceof Error ? error.message : "PPTX export failed.");
    } finally {
      setExportState("idle");
    }
  }

  if (decks.length === 0) {
    return (
      <section className="rounded-lg bg-white p-5 shadow-[0_1px_0_rgba(0,0,0,0.08),0_18px_40px_rgba(40,35,24,0.08)]">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#746c5d]">
          Editor
        </p>
        <h2 className="mt-2 text-2xl font-semibold">No sample decks available</h2>
        <p className="mt-3 text-pretty text-sm leading-6 text-[#5f584b]">
          Add a sample deck before enabling the local preview editor.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-lg bg-white p-4 shadow-[0_1px_0_rgba(0,0,0,0.08),0_18px_40px_rgba(40,35,24,0.08)] sm:p-5">
      <div className="flex flex-col gap-4 border-b border-[#181713]/10 pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#746c5d]">
            Editor preview
          </p>
          <h2 className="mt-2 text-2xl font-semibold">Local slide editing surface</h2>
          <p className="mt-2 max-w-2xl text-pretty text-sm leading-6 text-[#5f584b]">
            Sample decks render through the shared slide contract, so preview,
            validation, and future export stay aligned.
          </p>
        </div>
        <label className="grid min-w-64 gap-2 text-sm font-medium" htmlFor="sample-deck">
          <span className="text-[#5f584b]">Sample deck</span>
          <select
            className="min-h-11 rounded-md bg-[#f7f4ee] px-3 text-sm font-semibold text-[#181713] shadow-[inset_0_0_0_1px_rgba(24,23,19,0.12)] outline-none transition-shadow focus:shadow-[inset_0_0_0_2px_#315c54]"
            id="sample-deck"
            onChange={(event) => selectDeck(event.target.value)}
            value={selectedDeckId}
          >
            {decks.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[260px_minmax(0,1fr)_340px]">
        <SlideNavigation
          selectedSlideId={selectedSlideId}
          slides={deck.slides}
          onSelectSlide={setSelectedSlideId}
        />

        <div className="min-w-0">
          {selectedSlide ? (
            <div className="grid gap-4">
              <SlidePreview slide={selectedSlide} theme={deck.theme} />
              <div className="grid gap-3 rounded-md bg-[#f7f4ee] p-4 shadow-[inset_0_0_0_1px_rgba(24,23,19,0.08)] sm:grid-cols-4">
                <MetadataItem label="Layout" value={selectedLayout?.label ?? selectedSlide.layout} />
                <MetadataItem label="Visual" value={selectedSlide.visualRole} />
                <MetadataItem label="Density" value={selectedSlide.contentDensity} />
                <MetadataItem
                  label="Elements"
                  value={String(selectedSlide.elements.length)}
                />
              </div>
            </div>
          ) : (
            <div className="rounded-md bg-[#f7f4ee] p-6 shadow-[inset_0_0_0_1px_rgba(24,23,19,0.08)]">
              <h3 className="text-lg font-semibold">No slide selected</h3>
              <p className="mt-2 text-pretty text-sm leading-6 text-[#5f584b]">
                Select a slide from the list to preview and edit it.
              </p>
            </div>
          )}
        </div>

        <aside className="grid content-start gap-4">
          {selectedSlide && (
            <SlideEditPanel
              slide={selectedSlide}
              textElements={textElements}
              onUpdateNotes={(speakerNotes) =>
                updateSelectedSlide((slide) => ({ ...slide, speakerNotes }))
              }
              onUpdateTextElement={updateTextElement}
              onUpdateTitle={(title) =>
                updateSelectedSlide((slide) => ({ ...slide, title }))
              }
            />
          )}
          <ValidationPanel issues={validation.issues} ok={validation.ok} />
          <ExportPanel
            error={exportError}
            isExporting={exportState === "exporting"}
            isValid={validation.ok}
            onExport={exportDeck}
          />
        </aside>
      </div>
    </section>
  );
}

function SlideNavigation({
  onSelectSlide,
  selectedSlideId,
  slides,
}: {
  onSelectSlide: (slideId: string) => void;
  selectedSlideId: string;
  slides: Slide[];
}) {
  return (
    <aside className="rounded-md bg-[#f7f4ee] p-3 shadow-[inset_0_0_0_1px_rgba(24,23,19,0.08)]">
      <div className="flex items-center justify-between gap-3 px-1">
        <h3 className="font-semibold">Slides</h3>
        <span className="font-mono text-sm tabular-nums text-[#746c5d]">
          {slides.length}
        </span>
      </div>
      <div className="mt-3 grid gap-2">
        {slides.map((slide) => {
          const isSelected = slide.id === selectedSlideId;

          return (
            <button
              className={[
                "min-h-16 rounded-md p-3 text-left transition-[background,box-shadow,transform] active:scale-[0.96]",
                isSelected
                  ? "bg-[#181713] text-white shadow-[0_14px_34px_rgba(24,23,19,0.16)]"
                  : "bg-white text-[#181713] shadow-[inset_0_0_0_1px_rgba(24,23,19,0.08)] hover:bg-[#fffaf0]",
              ].join(" ")}
              key={slide.id}
              onClick={() => onSelectSlide(slide.id)}
              type="button"
            >
              <div className="flex items-start gap-3">
                <span
                  className={[
                    "font-mono text-xs font-semibold tabular-nums",
                    isSelected ? "text-[#d8f275]" : "text-[#746c5d]",
                  ].join(" ")}
                >
                  {String(slide.index).padStart(2, "0")}
                </span>
                <span className="min-w-0">
                  <span className="line-clamp-2 text-sm font-semibold leading-5">
                    {slide.title || "Untitled slide"}
                  </span>
                  <span
                    className={[
                      "mt-2 block font-mono text-[10px] uppercase tracking-[0.12em]",
                      isSelected ? "text-[#c7bca5]" : "text-[#746c5d]",
                    ].join(" ")}
                  >
                    {slide.layout}
                  </span>
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </aside>
  );
}

function SlideEditPanel({
  onUpdateNotes,
  onUpdateTextElement,
  onUpdateTitle,
  slide,
  textElements,
}: {
  onUpdateNotes: (speakerNotes: string) => void;
  onUpdateTextElement: (elementId: string, text: string) => void;
  onUpdateTitle: (title: string) => void;
  slide: Slide;
  textElements: TextSlideElement[];
}) {
  return (
    <div className="rounded-md bg-[#f7f4ee] p-4 shadow-[inset_0_0_0_1px_rgba(24,23,19,0.08)]">
      <h3 className="font-semibold">Slide details</h3>
      <div className="mt-4 grid gap-4">
        <label className="grid gap-2 text-sm font-medium" htmlFor="slide-title">
          <span className="text-[#5f584b]">Title</span>
          <input
            className="min-h-11 rounded-md bg-white px-3 text-sm text-[#181713] shadow-[inset_0_0_0_1px_rgba(24,23,19,0.12)] outline-none transition-shadow focus:shadow-[inset_0_0_0_2px_#315c54]"
            id="slide-title"
            onChange={(event) => onUpdateTitle(event.target.value)}
            value={slide.title}
          />
        </label>

        <label className="grid gap-2 text-sm font-medium" htmlFor="speaker-notes">
          <span className="text-[#5f584b]">Speaker notes</span>
          <textarea
            className="min-h-28 resize-none rounded-md bg-white p-3 text-sm leading-6 text-[#181713] shadow-[inset_0_0_0_1px_rgba(24,23,19,0.12)] outline-none transition-shadow focus:shadow-[inset_0_0_0_2px_#315c54]"
            id="speaker-notes"
            onChange={(event) => onUpdateNotes(event.target.value)}
            value={slide.speakerNotes}
          />
        </label>

        {textElements.length > 0 ? (
          <div className="grid gap-3">
            <p className="text-sm font-semibold text-[#5f584b]">Text elements</p>
            {textElements.map((element) => (
              <label
                className="grid gap-2 text-sm font-medium"
                htmlFor={`element-${element.id}`}
                key={element.id}
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#746c5d]">
                  {element.role}
                </span>
                <textarea
                  className="min-h-20 resize-none rounded-md bg-white p-3 text-sm leading-6 text-[#181713] shadow-[inset_0_0_0_1px_rgba(24,23,19,0.12)] outline-none transition-shadow focus:shadow-[inset_0_0_0_2px_#315c54]"
                  id={`element-${element.id}`}
                  onChange={(event) =>
                    onUpdateTextElement(element.id, event.target.value)
                  }
                  value={element.text}
                />
              </label>
            ))}
          </div>
        ) : (
          <div className="rounded-md bg-white p-3 text-sm leading-6 text-[#5f584b] shadow-[inset_0_0_0_1px_rgba(24,23,19,0.08)]">
            This slide has no editable text elements.
          </div>
        )}
      </div>
    </div>
  );
}

function ValidationPanel({
  issues,
  ok,
}: {
  issues: DeckContractIssue[];
  ok: boolean;
}) {
  return (
    <div className="rounded-md bg-[#181713] p-4 text-white shadow-[0_18px_44px_rgba(24,23,19,0.18)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#c7bca5]">
            Validation
          </p>
          <h3 className="mt-2 text-xl font-semibold">
            {ok ? "Deck contract passes" : "Blocking issues"}
          </h3>
        </div>
        <span
          className={[
            "rounded-md px-2.5 py-1.5 text-xs font-semibold uppercase tracking-[0.12em]",
            ok ? "bg-[#d8f275] text-[#181713]" : "bg-[#f1c84b] text-[#181713]",
          ].join(" ")}
        >
          {ok ? "ready" : issues.length}
        </span>
      </div>
      {ok ? (
        <p className="mt-4 text-pretty text-sm leading-6 text-[#d8d0c0]">
          Current local edits still satisfy the shared presentation contract.
        </p>
      ) : (
        <div className="mt-4 grid gap-2">
          {issues.map((issue) => (
            <div
              className="rounded-md bg-white/[0.08] p-3 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
              key={`${issue.code}-${issue.slideId ?? "deck"}`}
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#d8f275]">
                {issue.slideId ?? "deck"} / {issue.code}
              </p>
              <p className="mt-1 text-sm leading-6 text-[#fffaf0]">
                {issue.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ExportPanel({
  error,
  isExporting,
  isValid,
  onExport,
}: {
  error: string;
  isExporting: boolean;
  isValid: boolean;
  onExport: () => void;
}) {
  return (
    <div className="rounded-md bg-[#f7f4ee] p-4 shadow-[inset_0_0_0_1px_rgba(24,23,19,0.08)]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between xl:flex-col xl:items-stretch">
        <div>
          <h3 className="font-semibold">PowerPoint export</h3>
          <p className="mt-1 text-pretty text-sm leading-6 text-[#5f584b]">
            Export the current local deck as editable PPTX.
          </p>
        </div>
        <button
          className="min-h-11 rounded-md bg-[#315c54] px-4 py-3 text-sm font-semibold text-white transition-[background,transform] enabled:hover:bg-[#264a44] enabled:active:scale-[0.96] disabled:cursor-not-allowed disabled:bg-[#c7bca5] disabled:text-[#5f584b]"
          disabled={!isValid || isExporting}
          onClick={onExport}
          type="button"
        >
          {isExporting ? "Exporting..." : "Export PPTX"}
        </button>
      </div>
      {error ? (
        <p className="mt-3 rounded-md bg-white p-3 text-sm leading-6 text-[#8a3d2a] shadow-[inset_0_0_0_1px_rgba(138,61,42,0.18)]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function MetadataItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#746c5d]">
        {label}
      </p>
      <p className="mt-1 truncate text-sm font-semibold text-[#181713]">{value}</p>
    </div>
  );
}

function getExportFileName(response: Response, fallbackTitle: string): string {
  const contentDisposition = response.headers.get("Content-Disposition");
  const headerFileName = contentDisposition?.match(/filename="([^"]+)"/)?.[1];

  if (headerFileName) {
    return headerFileName;
  }

  const safeTitle = fallbackTitle
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return `${safeTitle || "slideforge-deck"}.pptx`;
}
