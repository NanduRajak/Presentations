import pptxgenImport from "pptxgenjs";
import type {
  ChartSlideElement,
  DeckTheme,
  PresentationDeck,
  Slide,
  TextSlideElement,
  VisualSlideElement,
} from "@/types/presentation";

const slideWidth = 13.333;
const slideHeight = 7.5;
const margin = 0.45;

type Box = {
  x: number;
  y: number;
  w: number;
  h: number;
};

type PptxInstance = InstanceType<typeof pptxgenImport>;
type PptxSlide = ReturnType<PptxInstance["addSlide"]>;
type PptxChartName = Parameters<PptxSlide["addChart"]>[0];

export async function buildPresentationPptx(deck: PresentationDeck): Promise<Buffer> {
  const PptxGen = resolvePptxGen();
  const pptx = new PptxGen();
  pptx.layout = "LAYOUT_WIDE";
  pptx.author = "SlideForge";
  pptx.company = "SlideForge";
  pptx.subject = deck.description;
  pptx.title = deck.title;
  pptx.theme = {
    headFontFace: deck.theme.typography.heading,
    bodyFontFace: deck.theme.typography.body,
  };

  for (const deckSlide of deck.slides) {
    const slide = pptx.addSlide();
    const palette = normalizePalette(deck.theme);

    slide.background = { color: palette.background };
    slide.addShape(pptx.ShapeType.rect, {
      x: 0,
      y: 0,
      w: slideWidth,
      h: slideHeight,
      fill: { color: palette.background },
      line: { color: palette.background, transparency: 100 },
    });

    renderSlideHeader(slide, deckSlide, deck.theme, palette);
    renderSlideBody(pptx, slide, deckSlide, deck.theme, palette);
    renderSlideFooter(slide, deckSlide, deck, palette);

    if (deckSlide.speakerNotes.trim()) {
      slide.addNotes(deckSlide.speakerNotes);
    }
  }

  const output = await pptx.write({
    outputType: "nodebuffer",
    compression: true,
  });

  return toBuffer(output);
}

function resolvePptxGen() {
  return (
    typeof pptxgenImport === "function"
      ? pptxgenImport
      : (pptxgenImport as unknown as { default: typeof pptxgenImport }).default
  );
}

function renderSlideHeader(
  slide: PptxSlide,
  deckSlide: Slide,
  theme: DeckTheme,
  palette: ReturnType<typeof normalizePalette>,
) {
  slide.addText(deckSlide.layout.toUpperCase(), {
    x: margin,
    y: 0.35,
    w: 5.8,
    h: 0.24,
    color: palette.secondary,
    fontFace: theme.typography.body,
    fontSize: 7,
    bold: true,
    charSpacing: 1.2,
    margin: 0,
    breakLine: false,
  });

  slide.addText(deckSlide.title, {
    x: margin,
    y: 0.72,
    w: 10.9,
    h: 0.78,
    color: palette.foreground,
    fontFace: theme.typography.heading,
    fontSize: getTitleFontSize(deckSlide.title),
    bold: true,
    fit: "shrink",
    margin: 0,
    breakLine: false,
  });

  slide.addText(String(deckSlide.index).padStart(2, "0"), {
    x: 12.05,
    y: 0.42,
    w: 0.78,
    h: 0.34,
    align: "center",
    bold: true,
    color: palette.foreground,
    fill: { color: palette.accent },
    fontFace: theme.typography.body,
    fontSize: 8,
    margin: 0.04,
    shape: "roundRect",
  });
}

function renderSlideBody(
  pptx: PptxInstance,
  slide: PptxSlide,
  deckSlide: Slide,
  theme: DeckTheme,
  palette: ReturnType<typeof normalizePalette>,
) {
  const textElements = deckSlide.elements.filter(
    (element): element is TextSlideElement => element.type === "text",
  );
  const visualElements = deckSlide.elements.filter(
    (element): element is VisualSlideElement => element.type === "visual",
  );
  const chartElements = deckSlide.elements.filter(
    (element): element is ChartSlideElement => element.type === "chart",
  );

  const { textBox, visualBox } = getLayoutBoxes(deckSlide);
  renderTextElements(slide, textElements, textBox, theme, palette);

  if (chartElements.length > 0) {
    chartElements.forEach((element, index) =>
      renderChartElement(pptx, slide, element, stackBox(visualBox, index, chartElements.length), theme, palette),
    );
    return;
  }

  visualElements.forEach((element, index) =>
    renderVisualElement(slide, element, stackBox(visualBox, index, visualElements.length), theme, palette),
  );
}

function renderTextElements(
  slide: PptxSlide,
  elements: TextSlideElement[],
  box: Box,
  theme: DeckTheme,
  palette: ReturnType<typeof normalizePalette>,
) {
  if (elements.length === 0) {
    return;
  }

  let cursorY = box.y;

  for (const element of elements) {
    const height = getTextElementHeight(element);
    slide.addText(element.text, {
      x: box.x,
      y: cursorY,
      w: box.w,
      h: Math.min(height, box.y + box.h - cursorY),
      color: element.role === "body" || element.role === "caption" ? palette.secondary : palette.foreground,
      fontFace: element.role === "stat" ? theme.typography.body : theme.typography.heading,
      fontSize: getTextElementFontSize(element),
      bold: element.role === "title" || element.role === "stat",
      fit: "shrink",
      margin: 0,
      breakLine: false,
    });
    cursorY += height + 0.18;
  }
}

function renderVisualElement(
  slide: PptxSlide,
  element: VisualSlideElement,
  box: Box,
  theme: DeckTheme,
  palette: ReturnType<typeof normalizePalette>,
) {
  slide.addShape("roundRect", {
    ...box,
    fill: { color: palette.muted },
    line: { color: palette.muted },
    rectRadius: 0.08,
  });

  const markerCount = 8;
  const markerGap = 0.12;
  const markerW = (box.w - markerGap * 5) / 4;

  for (let index = 0; index < markerCount; index += 1) {
    const row = Math.floor(index / 4);
    const col = index % 4;
    slide.addShape("rect", {
      x: box.x + 0.32 + col * (markerW + markerGap),
      y: box.y + 0.34 + row * 0.5,
      w: markerW,
      h: 0.34,
      fill: {
        color: index % 3 === 0 ? palette.accent : palette.primary,
        transparency: index % 3 === 0 ? 0 : 78 - index * 3,
      },
      line: { color: palette.muted, transparency: 100 },
    });
  }

  slide.addText(element.visualRole.toUpperCase(), {
    x: box.x + 0.32,
    y: box.y + box.h - 1.15,
    w: box.w - 0.64,
    h: 0.18,
    color: palette.secondary,
    fontFace: theme.typography.body,
    fontSize: 6,
    bold: true,
    charSpacing: 1,
    margin: 0,
  });

  slide.addText(element.description, {
    x: box.x + 0.32,
    y: box.y + box.h - 0.83,
    w: box.w - 0.64,
    h: 0.5,
    color: palette.foreground,
    fontFace: theme.typography.body,
    fontSize: 10,
    fit: "shrink",
    margin: 0,
  });
}

function renderChartElement(
  pptx: PptxInstance,
  slide: PptxSlide,
  element: ChartSlideElement,
  box: Box,
  theme: DeckTheme,
  palette: ReturnType<typeof normalizePalette>,
) {
  const chartType = getPptxChartType(element.chartType);
  const data = element.datasets.map((dataset) => ({
    name: dataset.name,
    labels: element.labels,
    values: dataset.values,
  }));

  slide.addChart(chartType, data, {
    ...box,
    title: element.title,
    showTitle: true,
    showLegend: element.datasets.length > 1,
    showValue: element.chartType === "pie" || element.chartType === "doughnut",
    chartColors: [palette.primary, palette.accent, palette.secondary],
    titleColor: palette.foreground,
    titleFontFace: theme.typography.heading,
    titleFontSize: 12,
    catAxisLabelFontFace: theme.typography.body,
    catAxisLabelFontSize: 8,
    catAxisLabelColor: palette.secondary,
    valAxisLabelFontFace: theme.typography.body,
    valAxisLabelFontSize: 8,
    valAxisLabelColor: palette.secondary,
    valGridLine: { color: palette.muted, size: 1 },
    showSerName: false,
  });
}

function renderSlideFooter(
  slide: PptxSlide,
  deckSlide: Slide,
  deck: PresentationDeck,
  palette: ReturnType<typeof normalizePalette>,
) {
  slide.addShape("line", {
    x: margin,
    y: 7.02,
    w: 12.44,
    h: 0,
    line: { color: palette.muted, width: 1 },
  });

  slide.addText(deck.title, {
    x: margin,
    y: 7.12,
    w: 6,
    h: 0.18,
    color: palette.secondary,
    fontSize: 6,
    margin: 0,
    fit: "shrink",
  });

  slide.addText(`${deckSlide.index}/${deck.slides.length}`, {
    x: 12.15,
    y: 7.12,
    w: 0.7,
    h: 0.18,
    align: "right",
    color: palette.secondary,
    fontSize: 6,
    margin: 0,
  });
}

function getLayoutBoxes(slide: Slide): { textBox: Box; visualBox: Box } {
  if (slide.layout === "two-column" || slide.layout === "comparison") {
    return {
      textBox: { x: margin, y: 1.78, w: 5.78, h: 4.78 },
      visualBox: { x: 6.82, y: 1.78, w: 6.06, h: 4.78 },
    };
  }

  if (slide.layout === "image-led" || slide.layout === "chart") {
    return {
      textBox: { x: margin, y: 1.78, w: 4.1, h: 4.78 },
      visualBox: { x: 5.0, y: 1.78, w: 7.88, h: 4.78 },
    };
  }

  if (slide.layout === "stat-cards") {
    return {
      textBox: { x: margin, y: 1.9, w: 12.43, h: 1.4 },
      visualBox: { x: margin, y: 3.55, w: 12.43, h: 2.85 },
    };
  }

  return {
    textBox: { x: margin, y: 1.88, w: 6.2, h: 4.62 },
    visualBox: { x: 7.2, y: 1.88, w: 5.68, h: 4.62 },
  };
}

function stackBox(box: Box, index: number, total: number): Box {
  if (total <= 1) {
    return box;
  }

  const gap = 0.18;
  const height = (box.h - gap * (total - 1)) / total;

  return {
    ...box,
    y: box.y + index * (height + gap),
    h: height,
  };
}

function getTextElementHeight(element: TextSlideElement): number {
  if (element.role === "title") {
    return 0.8;
  }

  if (element.role === "stat") {
    return 0.68;
  }

  if (element.role === "caption") {
    return 0.28;
  }

  return 0.55;
}

function getTextElementFontSize(element: TextSlideElement): number {
  if (element.role === "title") {
    return 23;
  }

  if (element.role === "subtitle") {
    return 16;
  }

  if (element.role === "stat") {
    return 24;
  }

  if (element.role === "caption") {
    return 7;
  }

  return 12;
}

function getTitleFontSize(title: string): number {
  if (title.length > 88) {
    return 18;
  }

  if (title.length > 58) {
    return 22;
  }

  return 26;
}

function getPptxChartType(
  chartType: ChartSlideElement["chartType"],
): PptxChartName {
  if (chartType === "doughnut") {
    return "doughnut";
  }

  return chartType;
}

function normalizePalette(theme: DeckTheme) {
  return {
    background: normalizeHex(theme.palette.background),
    foreground: normalizeHex(theme.palette.foreground),
    primary: normalizeHex(theme.palette.primary),
    secondary: normalizeHex(theme.palette.secondary),
    accent: normalizeHex(theme.palette.accent),
    muted: normalizeHex(theme.palette.muted),
  };
}

function normalizeHex(value: string): string {
  const normalized = value.replace("#", "").trim();

  if (/^[0-9a-fA-F]{6}$/.test(normalized)) {
    return normalized.toUpperCase();
  }

  return "181713";
}

async function toBuffer(
  output: string | ArrayBuffer | Blob | Uint8Array,
): Promise<Buffer> {
  if (Buffer.isBuffer(output)) {
    return output;
  }

  if (output instanceof ArrayBuffer) {
    return Buffer.from(new Uint8Array(output));
  }

  if (output instanceof Uint8Array) {
    return Buffer.from(output);
  }

  if (output instanceof Blob) {
    return Buffer.from(new Uint8Array(await output.arrayBuffer()));
  }

  return Buffer.from(output, "binary");
}
