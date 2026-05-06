import type { CSSProperties } from "react";
import type {
  ChartSlideElement,
  DeckTheme,
  Slide,
  SlideElement,
  TextSlideElement,
  VisualSlideElement,
} from "@/types/presentation";

type SlidePreviewProps = {
  slide: Slide;
  theme: DeckTheme;
  compact?: boolean;
};

const roleClasses: Record<TextSlideElement["role"], string> = {
  title: "text-3xl font-semibold leading-tight sm:text-4xl",
  subtitle: "text-lg font-medium leading-snug",
  body: "text-base leading-7",
  caption: "text-xs font-medium uppercase tracking-[0.14em]",
  stat: "font-mono text-3xl font-semibold tabular-nums sm:text-4xl",
};

export function SlidePreview({ slide, theme, compact = false }: SlidePreviewProps) {
  const textElements = slide.elements.filter(
    (element): element is TextSlideElement => element.type === "text",
  );
  const visualElements = slide.elements.filter(
    (element): element is VisualSlideElement => element.type === "visual",
  );
  const chartElements = slide.elements.filter(
    (element): element is ChartSlideElement => element.type === "chart",
  );

  const previewStyle = {
    background: theme.palette.background,
    color: theme.palette.foreground,
  } satisfies CSSProperties;

  return (
    <article
      aria-label={`Slide ${slide.index}: ${slide.title}`}
      className={[
        "aspect-video overflow-hidden rounded-md shadow-[0_1px_0_rgba(0,0,0,0.08),0_24px_60px_rgba(40,35,24,0.14)]",
        compact ? "min-w-56" : "w-full",
      ].join(" ")}
      style={previewStyle}
    >
      <div
        className={[
          "flex h-full flex-col justify-between",
          compact ? "gap-3 p-4" : "gap-5 p-5 sm:p-7 lg:p-8",
        ].join(" ")}
      >
        <header className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p
              className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] opacity-60"
              style={{ color: theme.palette.secondary }}
            >
              {slide.layout}
            </p>
            <h3
              className={[
                "mt-2 text-balance font-semibold leading-tight",
                compact ? "line-clamp-2 text-base" : "text-2xl sm:text-3xl",
              ].join(" ")}
            >
              {slide.title}
            </h3>
          </div>
          <span
            className="shrink-0 rounded px-2.5 py-1.5 font-mono text-[10px] font-semibold tabular-nums"
            style={{
              background: theme.palette.accent,
              color: theme.palette.foreground,
            }}
          >
            {String(slide.index).padStart(2, "0")}
          </span>
        </header>

        <div
          className={[
            "grid min-h-0 flex-1 gap-4",
            slide.layout === "two-column" || slide.layout === "comparison"
              ? "sm:grid-cols-2"
              : "",
            slide.layout === "image-led" ? "sm:grid-cols-[1.15fr_0.85fr]" : "",
            slide.layout === "stat-cards" ? "sm:grid-cols-3" : "",
          ].join(" ")}
        >
          <div className="min-w-0 space-y-3">
            {textElements.map((element) => (
              <TextElementPreview
                compact={compact}
                element={element}
                key={element.id}
                theme={theme}
              />
            ))}
          </div>

          {(visualElements.length > 0 || chartElements.length > 0) && (
            <div className="grid min-h-0 gap-3">
              {chartElements.map((element) => (
                <ChartElementPreview element={element} key={element.id} theme={theme} />
              ))}
              {visualElements.map((element) => (
                <VisualElementPreview
                  compact={compact}
                  element={element}
                  key={element.id}
                  theme={theme}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function TextElementPreview({
  compact,
  element,
  theme,
}: {
  compact: boolean;
  element: TextSlideElement;
  theme: DeckTheme;
}) {
  const color =
    element.role === "caption" || element.role === "body"
      ? theme.palette.secondary
      : theme.palette.foreground;

  return (
    <p
      className={[
        "text-pretty",
        roleClasses[element.role],
        compact ? "line-clamp-2 text-sm" : "",
      ].join(" ")}
      style={{ color }}
    >
      {element.text}
    </p>
  );
}

function VisualElementPreview({
  compact,
  element,
  theme,
}: {
  compact: boolean;
  element: VisualSlideElement;
  theme: DeckTheme;
}) {
  return (
    <div
      className={[
        "flex min-h-28 flex-col justify-between rounded p-4 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]",
        compact ? "hidden sm:flex" : "",
      ].join(" ")}
      style={{
        background: theme.palette.muted,
        color: theme.palette.foreground,
      }}
    >
      <div className="grid grid-cols-4 gap-2">
        {Array.from({ length: 8 }).map((_, index) => (
          <span
            className="h-7 rounded-sm"
            key={index}
            style={{
              background:
                index % 3 === 0 ? theme.palette.accent : theme.palette.primary,
              opacity: index % 3 === 0 ? 1 : 0.16 + index * 0.04,
            }}
          />
        ))}
      </div>
      <div className="mt-4">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] opacity-60">
          {element.visualRole}
        </p>
        <p className="mt-1 line-clamp-2 text-sm font-medium leading-5">
          {element.description}
        </p>
      </div>
    </div>
  );
}

function ChartElementPreview({
  element,
  theme,
}: {
  element: ChartSlideElement;
  theme: DeckTheme;
}) {
  const values = element.datasets.flatMap((dataset) => dataset.values);
  const maxValue = Math.max(...values, 1);
  const firstDataset = element.datasets[0];

  return (
    <div
      className="flex min-h-40 flex-col justify-between rounded p-4 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]"
      style={{ background: theme.palette.muted }}
    >
      <div>
        <p className="text-sm font-semibold">{element.title}</p>
        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] opacity-60">
          {element.chartType}
        </p>
      </div>
      <div className="mt-5 flex h-20 items-end gap-2">
        {element.labels.map((label, index) => {
          const value = firstDataset?.values[index] ?? 0;
          const height = `${Math.max(12, (value / maxValue) * 100)}%`;

          return (
            <div className="flex min-w-0 flex-1 flex-col items-center gap-2" key={label}>
              <span
                className="w-full rounded-sm"
                style={{ height, background: theme.palette.primary }}
              />
              <span className="max-w-full truncate text-[10px] font-medium opacity-70">
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function getSlideTextElements(slide: Slide): TextSlideElement[] {
  return slide.elements.filter(
    (element: SlideElement): element is TextSlideElement =>
      element.type === "text",
  );
}
