export type SlideLayout =
  | "title"
  | "agenda"
  | "section-divider"
  | "title-content"
  | "two-column"
  | "image-led"
  | "stat-cards"
  | "comparison"
  | "timeline"
  | "chart"
  | "quote"
  | "closing";

export type PresentationStatus =
  | "draft"
  | "planning"
  | "generating"
  | "ready"
  | "exporting"
  | "error";

export type SlideVisualRole =
  | "image"
  | "chart"
  | "icon-system"
  | "shape-system"
  | "table"
  | "quote";

export type ContentDensity = "low" | "medium" | "high";

export type DeckTheme = {
  id: string;
  name: string;
  palette: {
    background: string;
    foreground: string;
    primary: string;
    secondary: string;
    accent: string;
    muted: string;
  };
  typography: {
    heading: string;
    body: string;
  };
  motif: string;
};

export type TextSlideElement = {
  id: string;
  type: "text";
  text: string;
  role: "title" | "subtitle" | "body" | "caption" | "stat";
};

export type VisualSlideElement = {
  id: string;
  type: "visual";
  visualRole: SlideVisualRole;
  description: string;
  alt: string;
};

export type ChartSlideElement = {
  id: string;
  type: "chart";
  chartType: "bar" | "line" | "pie" | "doughnut";
  title: string;
  labels: string[];
  datasets: {
    name: string;
    values: number[];
  }[];
};

export type SlideElement = TextSlideElement | VisualSlideElement | ChartSlideElement;

export type Slide = {
  id: string;
  index: number;
  title: string;
  layout: SlideLayout;
  visualRole: SlideVisualRole;
  contentDensity: ContentDensity;
  speakerNotes: string;
  elements: SlideElement[];
};

export type PresentationDeck = {
  id: string;
  title: string;
  description: string;
  status: PresentationStatus;
  audience: string;
  goal: string;
  theme: DeckTheme;
  slides: Slide[];
  createdAt: string;
  updatedAt: string;
};

export type DeckContractIssue = {
  code: string;
  message: string;
  slideId?: string;
};

export type DeckContractValidationResult = {
  ok: boolean;
  issues: DeckContractIssue[];
};
