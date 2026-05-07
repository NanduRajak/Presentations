"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  FolderOpen,
  Loader2,
  Save,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { getSlideLayoutDefinition, validateDeckContract } from "@/lib/presentations";
import type {
  DeckContractIssue,
  PresentationDeck,
  Slide,
  TextSlideElement,
} from "@/types/presentation";
import type {
  PresentationGenerationEvent,
  PresentationGenerationStatus,
} from "@/types/presentation-generation";
import type {
  SavedPresentation,
  SavedPresentationSummary,
} from "@/types/presentation-persistence";
import { getSlideTextElements, SlidePreview } from "./slide-preview";

type PresentationEditorProps = {
  decks: PresentationDeck[];
  persistenceMessage?: string;
  savedPresentations?: SavedPresentationSummary[];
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

const generationStatuses: Exclude<PresentationGenerationStatus, "error">[] = [
  "received",
  "planning",
  "generating",
  "validating",
  "complete",
];

function cloneDeck(deck: PresentationDeck): PresentationDeck {
  return JSON.parse(JSON.stringify(deck)) as PresentationDeck;
}

export function PresentationEditor({
  decks,
  persistenceMessage = "",
  savedPresentations = [],
}: PresentationEditorProps) {
  const initialDeck = decks[0] ?? emptyDeck;
  const [selectedDeckId, setSelectedDeckId] = useState(decks[0]?.id ?? "");
  const [deck, setDeck] = useState<PresentationDeck>(() => cloneDeck(initialDeck));
  const [selectedSlideId, setSelectedSlideId] = useState(deck.slides[0]?.id ?? "");
  const [exportState, setExportState] = useState<"idle" | "exporting">("idle");
  const [exportError, setExportError] = useState("");
  const [savedItems, setSavedItems] = useState(savedPresentations);
  const [persistedPresentationId, setPersistedPresentationId] = useState("");
  const [saveState, setSaveState] = useState<"idle" | "saving">("idle");
  const [saveError, setSaveError] = useState(persistenceMessage);
  const [loadState, setLoadState] = useState<"idle" | "loading">("idle");
  const [generationState, setGenerationState] = useState<
    "idle" | "generating"
  >("idle");
  const [generationStatus, setGenerationStatus] =
    useState<PresentationGenerationStatus>("received");
  const [generationMessage, setGenerationMessage] = useState("");
  const [generationError, setGenerationError] = useState("");
  const [prompt, setPrompt] = useState("");
  const [audience, setAudience] = useState("");
  const [tone, setTone] = useState("executive");
  const [slideCount, setSlideCount] = useState("8");
  const [constraints, setConstraints] = useState("");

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
    setPersistedPresentationId("");
    setSaveError("");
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

  async function generateDeck() {
    const trimmedPrompt = prompt.trim();

    if (!trimmedPrompt) {
      setGenerationError("Add a focused prompt before generating.");
      return;
    }

    setGenerationState("generating");
    setGenerationStatus("received");
    setGenerationMessage("Sending prompt to generation pipeline.");
    setGenerationError("");
    setSaveError("");

    try {
      const response = await fetch("/api/presentations/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: trimmedPrompt,
          audience: audience.trim() || undefined,
          tone,
          slideCount: Number(slideCount) || undefined,
          constraints: constraints
            .split("\n")
            .map((item) => item.trim())
            .filter(Boolean),
        }),
      });

      const reader = response.body?.getReader();

      if (!reader) {
        throw new Error("Generation stream was not available.");
      }

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const frames = buffer.split("\n\n");
        buffer = frames.pop() ?? "";

        for (const frame of frames) {
          const dataLine = frame
            .split("\n")
            .find((line) => line.startsWith("data: "));

          if (!dataLine) {
            continue;
          }

          const event = JSON.parse(dataLine.slice(6)) as PresentationGenerationEvent;

          if (event.type === "status") {
            setGenerationStatus(event.status);
            setGenerationMessage(event.message);
          }

          if (event.type === "error") {
            throw new Error(event.error.message);
          }

          if (event.type === "complete") {
            const nextDeck = cloneDeck(event.result.deck);
            setDeck(nextDeck);
            setSelectedDeckId("");
            setSelectedSlideId(nextDeck.slides[0]?.id ?? "");
            setPersistedPresentationId("");
            setGenerationStatus("complete");
            setGenerationMessage("Deck generated and loaded into the editor.");
          }
        }
      }
    } catch (error) {
      setGenerationStatus("error");
      setGenerationError(
        error instanceof Error ? error.message : "Deck generation failed.",
      );
    } finally {
      setGenerationState("idle");
    }
  }

  async function saveDeck() {
    setSaveState("saving");
    setSaveError("");

    try {
      const response = await fetch(
        persistedPresentationId
          ? `/api/presentations/${persistedPresentationId}`
          : "/api/presentations",
        {
          method: persistedPresentationId ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ deck }),
        },
      );
      const payload = (await response.json().catch(() => null)) as {
        presentation?: SavedPresentation;
        error?: { message?: string };
      } | null;

      if (!response.ok || !payload?.presentation) {
        throw new Error(payload?.error?.message ?? "Deck save failed.");
      }

      const savedPresentation = payload.presentation;

      setPersistedPresentationId(savedPresentation.id);
      setSavedItems((currentItems) => {
        const nextSummary: SavedPresentationSummary = {
          id: savedPresentation.id,
          deckId: savedPresentation.deckId,
          title: savedPresentation.title,
          description: savedPresentation.description,
          status: savedPresentation.status,
          audience: savedPresentation.audience,
          goal: savedPresentation.goal,
          slideCount: savedPresentation.slideCount,
          validationOk: savedPresentation.validationOk,
          createdAt: savedPresentation.createdAt,
          updatedAt: savedPresentation.updatedAt,
          lastExportedAt: savedPresentation.lastExportedAt,
        };
        const rest = currentItems.filter((item) => item.id !== nextSummary.id);

        return [nextSummary, ...rest];
      });
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Deck save failed.");
    } finally {
      setSaveState("idle");
    }
  }

  async function loadSavedDeck(presentationId: string) {
    setLoadState("loading");
    setSaveError("");
    setExportError("");

    try {
      const response = await fetch(`/api/presentations/${presentationId}`);
      const payload = (await response.json().catch(() => null)) as {
        presentation?: SavedPresentation;
        error?: { message?: string };
      } | null;

      if (!response.ok || !payload?.presentation) {
        throw new Error(payload?.error?.message ?? "Saved deck load failed.");
      }

      const nextDeck = cloneDeck(payload.presentation.deck);
      setDeck(nextDeck);
      setSelectedDeckId("");
      setSelectedSlideId(nextDeck.slides[0]?.id ?? "");
      setPersistedPresentationId(payload.presentation.id);
    } catch (error) {
      setSaveError(
        error instanceof Error ? error.message : "Saved deck load failed.",
      );
    } finally {
      setLoadState("idle");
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
          <Badge variant="secondary">Generation workspace</Badge>
          <h2 className="mt-3 text-2xl font-semibold">Create, validate, save, and export</h2>
          <p className="mt-2 max-w-2xl text-pretty text-sm leading-6 text-[#5f584b]">
            Decks move through the same contract for generation, editing,
            persistence, validation, and PowerPoint export.
          </p>
        </div>
        <label className="grid min-w-64 gap-2 text-sm font-medium" htmlFor="sample-deck">
          <span className="text-[#5f584b]">Sample deck</span>
          <Select
            onValueChange={selectDeck}
            value={selectedDeckId}
          >
            <SelectTrigger id="sample-deck">
              <SelectValue placeholder="Choose sample" />
            </SelectTrigger>
            <SelectContent>
              {decks.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>
      </div>

      <GenerationPanel
        audience={audience}
        constraints={constraints}
        error={generationError}
        isGenerating={generationState === "generating"}
        message={generationMessage}
        prompt={prompt}
        slideCount={slideCount}
        status={generationStatus}
        tone={tone}
        onAudienceChange={setAudience}
        onConstraintsChange={setConstraints}
        onGenerate={generateDeck}
        onPromptChange={setPrompt}
        onSlideCountChange={setSlideCount}
        onToneChange={setTone}
      />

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
          <SavedDecksPanel
            items={savedItems}
            loadState={loadState}
            onLoad={loadSavedDeck}
          />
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
          <SavePanel
            error={saveError}
            isPersisted={Boolean(persistedPresentationId)}
            isSaving={saveState === "saving"}
            isValid={validation.ok}
            onSave={saveDeck}
          />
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

function GenerationPanel({
  audience,
  constraints,
  error,
  isGenerating,
  message,
  onAudienceChange,
  onConstraintsChange,
  onGenerate,
  onPromptChange,
  onSlideCountChange,
  onToneChange,
  prompt,
  slideCount,
  status,
  tone,
}: {
  audience: string;
  constraints: string;
  error: string;
  isGenerating: boolean;
  message: string;
  onAudienceChange: (value: string) => void;
  onConstraintsChange: (value: string) => void;
  onGenerate: () => void;
  onPromptChange: (value: string) => void;
  onSlideCountChange: (value: string) => void;
  onToneChange: (value: string) => void;
  prompt: string;
  slideCount: string;
  status: PresentationGenerationStatus;
  tone: string;
}) {
  const activeIndex =
    status === "error" ? 0 : Math.max(0, generationStatuses.indexOf(status));

  return (
    <div className="mt-5 grid gap-4 rounded-md bg-[#f7f4ee] p-4 shadow-[inset_0_0_0_1px_rgba(24,23,19,0.08)] lg:grid-cols-[minmax(0,1.25fr)_minmax(280px,0.75fr)]">
      <div className="grid gap-4">
        <label className="grid gap-2 text-sm font-medium" htmlFor="generation-prompt">
          <span className="text-[#5f584b]">Presentation prompt</span>
          <Textarea
            className="min-h-32 bg-white text-base leading-7"
            id="generation-prompt"
            onChange={(event) => onPromptChange(event.target.value)}
            placeholder="Create a board-ready Q2 pipeline update with risks, decisions, next actions, and a strong executive close."
            value={prompt}
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-[1fr_140px_170px]">
          <label className="grid gap-2 text-sm font-medium" htmlFor="generation-audience">
            <span className="text-[#5f584b]">Audience</span>
            <Input
              id="generation-audience"
              onChange={(event) => onAudienceChange(event.target.value)}
              placeholder="Board, sales leaders, investors"
              value={audience}
            />
          </label>
          <label className="grid gap-2 text-sm font-medium" htmlFor="generation-slide-count">
            <span className="text-[#5f584b]">Slides</span>
            <Input
              id="generation-slide-count"
              inputMode="numeric"
              min="1"
              onChange={(event) => onSlideCountChange(event.target.value)}
              type="number"
              value={slideCount}
            />
          </label>
          <label className="grid gap-2 text-sm font-medium" htmlFor="generation-tone">
            <span className="text-[#5f584b]">Tone</span>
            <Select onValueChange={onToneChange} value={tone}>
              <SelectTrigger id="generation-tone">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="executive">Executive</SelectItem>
                <SelectItem value="editorial">Editorial</SelectItem>
                <SelectItem value="analytical">Analytical</SelectItem>
                <SelectItem value="minimal">Minimal</SelectItem>
              </SelectContent>
            </Select>
          </label>
        </div>
        <label className="grid gap-2 text-sm font-medium" htmlFor="generation-constraints">
          <span className="text-[#5f584b]">Constraints</span>
          <Textarea
            className="min-h-20"
            id="generation-constraints"
            onChange={(event) => onConstraintsChange(event.target.value)}
            placeholder="One constraint per line: include risks, avoid jargon, use visual slides, keep text sparse"
            value={constraints}
          />
        </label>
      </div>

      <div className="flex flex-col justify-between gap-4 rounded-md bg-white p-4 shadow-[inset_0_0_0_1px_rgba(24,23,19,0.08)]">
        <div>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold">Planning pipeline</h3>
              <p className="mt-1 text-sm leading-6 text-[#5f584b]">
                Generation is accepted only after validation passes.
              </p>
            </div>
            <Badge variant={status === "complete" ? "accent" : "outline"}>
              {status}
            </Badge>
          </div>
          <div className="mt-5 grid gap-2">
            {generationStatuses.map((item, index) => (
              <div className="flex items-center gap-3" key={item}>
                <span
                  className={[
                    "flex size-6 items-center justify-center rounded-full text-[10px] font-semibold",
                    index <= activeIndex
                      ? "bg-[#181713] text-white"
                      : "bg-[#f7f4ee] text-[#746c5d]",
                  ].join(" ")}
                >
                  {index < activeIndex || status === "complete" ? (
                    <CheckCircle2 className="size-3.5" />
                  ) : (
                    index + 1
                  )}
                </span>
                <span className="text-sm font-medium capitalize text-[#181713]">
                  {item}
                </span>
              </div>
            ))}
          </div>
          {message ? (
            <p className="mt-4 rounded-md bg-[#f7f4ee] p-3 text-sm leading-6 text-[#5f584b]">
              {message}
            </p>
          ) : null}
          {error ? (
            <p className="mt-4 rounded-md bg-[#fff7df] p-3 text-sm leading-6 text-[#8a3d2a] shadow-[inset_0_0_0_1px_rgba(138,61,42,0.16)]">
              {error}
            </p>
          ) : null}
        </div>
        <Button
          disabled={isGenerating}
          onClick={onGenerate}
          size="lg"
          type="button"
          variant="accent"
        >
          {isGenerating ? <Loader2 className="animate-spin" /> : <Sparkles />}
          {isGenerating ? "Generating..." : "Generate deck"}
        </Button>
      </div>
    </div>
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
          {ok ? <CheckCircle2 className="size-3.5" /> : <AlertTriangle className="size-3.5" />}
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

function SavedDecksPanel({
  items,
  loadState,
  onLoad,
}: {
  items: SavedPresentationSummary[];
  loadState: "idle" | "loading";
  onLoad: (presentationId: string) => void;
}) {
  return (
    <div className="rounded-md bg-[#f7f4ee] p-4 shadow-[inset_0_0_0_1px_rgba(24,23,19,0.08)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">Saved decks</h3>
          <p className="mt-1 text-sm leading-6 text-[#5f584b]">
            Stored as editable deck JSON.
          </p>
        </div>
        <Database className="mt-1 size-4 text-[#746c5d]" />
      </div>
      <div className="mt-4 grid gap-2">
        {items.length > 0 ? (
          items.slice(0, 4).map((item) => (
            <button
              className="rounded-md bg-white p-3 text-left shadow-[inset_0_0_0_1px_rgba(24,23,19,0.08)] transition-colors hover:bg-[#fffaf0] disabled:cursor-not-allowed disabled:opacity-60"
              disabled={loadState === "loading"}
              key={item.id}
              onClick={() => onLoad(item.id)}
              type="button"
            >
              <span className="flex items-start justify-between gap-3">
                <span className="min-w-0">
                  <span className="line-clamp-1 text-sm font-semibold">
                    {item.title}
                  </span>
                  <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.12em] text-[#746c5d]">
                    {item.slideCount} slides
                  </span>
                </span>
                <FolderOpen className="size-4 shrink-0 text-[#746c5d]" />
              </span>
            </button>
          ))
        ) : (
          <div className="rounded-md bg-white p-3 text-sm leading-6 text-[#5f584b] shadow-[inset_0_0_0_1px_rgba(24,23,19,0.08)]">
            No saved decks loaded yet.
          </div>
        )}
      </div>
    </div>
  );
}

function SavePanel({
  error,
  isPersisted,
  isSaving,
  isValid,
  onSave,
}: {
  error: string;
  isPersisted: boolean;
  isSaving: boolean;
  isValid: boolean;
  onSave: () => void;
}) {
  return (
    <div className="rounded-md bg-[#f7f4ee] p-4 shadow-[inset_0_0_0_1px_rgba(24,23,19,0.08)]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between xl:flex-col xl:items-stretch">
        <div>
          <h3 className="font-semibold">Database save</h3>
          <p className="mt-1 text-pretty text-sm leading-6 text-[#5f584b]">
            {isPersisted
              ? "Update the saved editable deck."
              : "Save the current valid deck."}
          </p>
        </div>
        <Button
          disabled={!isValid || isSaving}
          onClick={onSave}
          type="button"
          variant="default"
        >
          {isSaving ? <Loader2 className="animate-spin" /> : <Save />}
          {isSaving ? "Saving..." : isPersisted ? "Update deck" : "Save deck"}
        </Button>
      </div>
      {error ? (
        <p className="mt-3 rounded-md bg-white p-3 text-sm leading-6 text-[#8a3d2a] shadow-[inset_0_0_0_1px_rgba(138,61,42,0.18)]">
          {error}
        </p>
      ) : null}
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
        <Button
          disabled={!isValid || isExporting}
          onClick={onExport}
          type="button"
          variant="outline"
        >
          {isExporting ? <Loader2 className="animate-spin" /> : <Download />}
          {isExporting ? "Exporting..." : "Export PPTX"}
        </Button>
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
