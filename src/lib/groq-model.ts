// Single place that picks the Groq models used by every AI route.
// Override in the environment (Vercel / .env.local) without a code change:
//   GROQ_MODEL         text/chat model   (default openai/gpt-oss-120b)
//   GROQ_VISION_MODEL  image (OCR) model (default qwen/qwen3.8-27b)
// llama-3.3-70b-versatile and llama-4-scout were shut down for free/developer
// Groq accounts in Jul-Aug 2026, which is why the defaults moved.

export const GROQ_TEXT_MODEL = process.env.GROQ_MODEL?.trim() || "openai/gpt-oss-120b";
export const GROQ_VISION_MODEL = process.env.GROQ_VISION_MODEL?.trim() || "qwen/qwen3.8-27b";

type ReasoningParams = {
  reasoning_effort?: "low";
  include_reasoning?: boolean;
  reasoning_format?: "hidden";
};

/**
 * Returns `{ model, ...reasoning options }` to spread into
 * `groq.chat.completions.create({...})`.
 * Reasoning models think before answering and that thinking counts against
 * max_tokens, so keep it short and out of `message.content`.
 */
export function groqModel(model: string = GROQ_TEXT_MODEL): { model: string } & ReasoningParams {
  if (model.startsWith("openai/gpt-oss")) {
    return { model, reasoning_effort: "low", include_reasoning: false };
  }
  if (model.startsWith("qwen/")) {
    return { model, reasoning_format: "hidden" };
  }
  return { model };
}

/** Short human label, e.g. for "analysed by ..." captions. */
export const GROQ_TEXT_MODEL_LABEL = `Groq ${GROQ_TEXT_MODEL.split("/").pop()}`;
