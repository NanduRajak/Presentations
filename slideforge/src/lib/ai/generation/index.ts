export {
  createPresentationGenerationErrorEvent,
  encodePresentationGenerationEvent,
  generatePresentationEvents,
} from "./events";
export {
  resolvePresentationModelConfig,
  type PresentationModelConfig,
} from "./config";
export { buildPresentationGenerationPrompt } from "./prompt";
export {
  parsePresentationGenerationRequest,
  type ParsedGenerationRequest,
} from "./request";
export {
  generationRequestSchema,
  presentationGenerationOutputSchema,
  type PresentationGenerationModelOutput,
} from "./schemas";
export { validateGenerationResult } from "./validation";
