import type {
  DeckContractIssue,
  DeckContractValidationResult,
  PresentationDeck,
} from "@/types/presentation";
import { getSlideLayoutDefinition } from "./layouts";

const placeholderPattern = /\b(lorem|ipsum|placeholder|xxxx|tbd|todo|replace me|sample text)\b/i;

export function validateDeckContract(
  deck: PresentationDeck,
): DeckContractValidationResult {
  const issues: DeckContractIssue[] = [];

  if (!deck.title.trim()) {
    issues.push({
      code: "missing-title",
      message: "Deck title is required.",
    });
  }

  if (!deck.audience.trim()) {
    issues.push({
      code: "missing-audience",
      message: "Deck audience is required.",
    });
  }

  if (!deck.goal.trim()) {
    issues.push({
      code: "missing-goal",
      message: "Deck goal is required.",
    });
  }

  if (deck.slides.length === 0) {
    issues.push({
      code: "missing-slides",
      message: "Deck must contain at least one slide.",
    });
  }

  for (const [position, slide] of deck.slides.entries()) {
    if (slide.index !== position + 1) {
      issues.push({
        code: "invalid-slide-index",
        message: "Slide indexes must be contiguous and 1-based.",
        slideId: slide.id,
      });
    }

    if (!getSlideLayoutDefinition(slide.layout)) {
      issues.push({
        code: "unknown-layout",
        message: `Slide uses an unknown layout: ${slide.layout}.`,
        slideId: slide.id,
      });
    }

    if (!slide.title.trim()) {
      issues.push({
        code: "missing-slide-title",
        message: "Slide title is required.",
        slideId: slide.id,
      });
    }

    if (slide.elements.length === 0) {
      issues.push({
        code: "missing-slide-elements",
        message: "Slide must include at least one element.",
        slideId: slide.id,
      });
    }

    const hasVisualElement = slide.elements.some(
      (element) => element.type === "visual" || element.type === "chart",
    );

    if (!hasVisualElement) {
      issues.push({
        code: "missing-visual-element",
        message: "Slide must include a visual or chart element for generation quality.",
        slideId: slide.id,
      });
    }

    const slideText = [
      slide.title,
      slide.speakerNotes,
      ...slide.elements.map((element) => {
        if (element.type === "text") {
          return element.text;
        }

        if (element.type === "visual") {
          return `${element.description} ${element.alt}`;
        }

        return element.title;
      }),
    ].join(" ");

    if (placeholderPattern.test(slideText)) {
      issues.push({
        code: "placeholder-content",
        message: "Slide contains placeholder content.",
        slideId: slide.id,
      });
    }
  }

  return {
    ok: issues.length === 0,
    issues,
  };
}
