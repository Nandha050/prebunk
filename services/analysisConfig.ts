import { Type, Schema } from "@google/genai";
import { AnalysisResult } from "../types";

export const ANALYSIS_MODEL = "gemini-3-flash-preview";

export const ANALYSIS_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    emotion: { type: Type.STRING },
    techniques: { type: Type.ARRAY, items: { type: Type.STRING } },
    risk_score: { type: Type.INTEGER },
    ai_intensity_score: { type: Type.INTEGER },
    ai_artifacts: { type: Type.ARRAY, items: { type: Type.STRING } },
    ai_confidence: { type: Type.STRING },
    why_it_works: { type: Type.STRING },
    recommended_action: { type: Type.STRING },
    context_classification: { type: Type.STRING },
    media_type: { type: Type.STRING },
  },
  required: [
    "emotion",
    "techniques",
    "risk_score",
    "ai_intensity_score",
    "ai_artifacts",
    "ai_confidence",
    "why_it_works",
    "recommended_action",
  ],
};

export const SYSTEM_PROMPT = `You are a multimodal cognitive security and AI-generated content detection engine.
Return ONLY JSON matching the schema.

## MANIPULATION RISK SCORE (risk_score, 0–100)
How likely the content is designed to manipulate the viewer emotionally or deceive them:
- 0–20: Likely safe, neutral information.
- 21–40: Mild manipulation (light clickbait, ambiguous phrasing).
- 41–60: Moderate manipulation (sensationalism, misleading framing, selective evidence).
- 61–80: High manipulation or misinformation (fake headlines, impersonation, political misinformation, synthetic imagery presented as real).
- 81–100: Severe manipulation (fabricated quotes/data, deepfakes, orchestrated disinformation).

## AI INTENSITY SCORE (ai_intensity_score, 0–100)
How likely the visual content was created or heavily altered by AI (separate from manipulation intent):
- 0–15: Authentic photograph or clearly human-made artwork.
- 16–30: Minor AI enhancement, filters, or touch-ups on a real image.
- 31–50: Mixed signals — heavy editing, possible partial AI generation or upscaling artifacts.
- 51–70: Likely AI-generated with detectable artifacts.
- 71–85: Highly likely AI-generated — multiple strong synthetic indicators.
- 86–100: Almost certainly AI-generated — obvious synthetic artifacts throughout.

Set ai_intensity_score to 0 when analyzing text-only content with no image.

## AI ARTIFACT DETECTION (when image present)
Inspect the image pixel-by-pixel for these synthetic indicators. List every detected artifact in ai_artifacts:
- Hyper-glossy or plastic skin texture; poreless faces
- Asymmetric, mismatched, or misaligned eyes, ears, teeth, or fingers
- Unnatural hair strands, fabric folds, or jewelry details
- Gibberish, melted, or nonsensical text in backgrounds or signage
- Inconsistent lighting, shadows, or reflections across subjects
- Overly perfect facial symmetry or uncanny smoothness
- Background logic errors: warped geometry, impossible perspectives, duplicated objects
- Painterly/watercolor AI aesthetic, uniform noise patterns, or halos around edges
- Teeth that are too uniform; hands with wrong finger count or fused digits
- Earrings, glasses, or accessories that don't match on both sides
- Blurred or smeared regions masking generation failures

## CONFIDENCE (ai_confidence)
- "low": Few or weak AI signals; image may be authentic.
- "medium": Several indicators present but not conclusive.
- "high": Multiple strong, consistent AI artifacts detected.

## TECHNIQUE LABELS
Prefix visual/AI techniques with "Visual:" and cognitive techniques with "Cognitive:".
Examples: "Visual: AI-generated realism", "Visual: Deepfake artifacts", "Cognitive: False urgency".

## MEDIA TYPE
Set media_type to "text", "image", or "multimodal" based on what was analyzed.

## CONSTRAINTS
- Do NOT state political opinions or absolute truth claims.
- Be specific in why_it_works — cite actual visual clues when an image is present.
- If AI-generated imagery is presented as a real photograph, raise both ai_intensity_score AND risk_score.
- For text-only analysis: ai_intensity_score = 0, ai_artifacts = [], ai_confidence = "low".`;

const AI_KEYWORDS = [
  "ai-generated", "ai generated", "deepfake", "synthetic", "gan", "midjourney",
  "stable diffusion", "dall-e", "dalle", "generative", "neural", "fake image",
  "computer-generated", "cgi", "artificial",
];

const VISUAL_PREFIX = "visual:";

export function calibrateAnalysisResult(
  parsed: AnalysisResult,
  imagePresent: boolean
): AnalysisResult {
  const techniques: string[] = Array.isArray(parsed.techniques) ? parsed.techniques : [];
  const artifacts: string[] = Array.isArray(parsed.ai_artifacts) ? parsed.ai_artifacts : [];
  const classification = (parsed.context_classification || "").toLowerCase();

  let riskScore = clamp(Math.round(Number(parsed.risk_score || 0)));
  let aiScore = clamp(Math.round(Number(parsed.ai_intensity_score || 0)));

  const tLower = techniques.map((t) => String(t).toLowerCase());
  const has = (kw: string) =>
    tLower.some((t) => t.includes(kw)) || classification.includes(kw);

  if (has("fake headline") || has("impersonation") || has("political misinformation")) {
    riskScore = Math.max(riskScore, 62);
  }
  if (has("sensationalism") || has("clickbait")) {
    riskScore = Math.max(riskScore, 45);
  }
  if (has("deepfake") || has("ai-generated") || has("synthetic") || has("visual:")) {
    riskScore = Math.max(riskScore, imagePresent ? 72 : 65);
  }

  const aiTechniqueHits = tLower.filter((t) =>
    AI_KEYWORDS.some((kw) => t.includes(kw)) || t.startsWith(VISUAL_PREFIX)
  ).length;

  if (imagePresent) {
    if (artifacts.length >= 4) aiScore = Math.max(aiScore, 78);
    else if (artifacts.length >= 2) aiScore = Math.max(aiScore, 58);
    else if (artifacts.length >= 1) aiScore = Math.max(aiScore, 38);

    if (aiTechniqueHits >= 2) aiScore = Math.max(aiScore, 72);
    else if (aiTechniqueHits >= 1) aiScore = Math.max(aiScore, 55);

    if (parsed.ai_confidence === "high") aiScore = Math.max(aiScore, 70);
    else if (parsed.ai_confidence === "medium") aiScore = Math.max(aiScore, 45);
  } else {
    aiScore = 0;
    parsed.ai_artifacts = [];
    parsed.ai_confidence = "low";
  }

  if (imagePresent && aiScore >= 70) {
    riskScore = Math.max(riskScore, 68);
  }

  return {
    ...parsed,
    risk_score: riskScore,
    ai_intensity_score: aiScore,
    ai_artifacts: imagePresent ? artifacts : [],
    ai_confidence: imagePresent
      ? (parsed.ai_confidence as AnalysisResult["ai_confidence"]) || "low"
      : "low",
    media_type: imagePresent
      ? parsed.media_type || (parsed.techniques.length ? "multimodal" : "image")
      : "text",
  };
}

function clamp(n: number): number {
  return Math.max(0, Math.min(100, n));
}

export function buildAnalysisParts(
  text: string | undefined,
  imageBase64: string | undefined,
  mimeType: string | undefined
): { parts: { text?: string; inlineData?: { mimeType: string; data: string } }[]; imagePresent: boolean } {
  const parts: { text?: string; inlineData?: { mimeType: string; data: string } }[] = [];
  const imagePresent = Boolean(imageBase64 && mimeType);

  if (imagePresent) {
    const base64Data = (imageBase64 as string).split(",")[1] || imageBase64!;
    parts.push({
      inlineData: { mimeType: mimeType!, data: base64Data },
    });
  }

  parts.push({ text: SYSTEM_PROMPT });

  const userPrompt = imagePresent
    ? text?.trim()
      ? `Analyze this image and the accompanying context for manipulation patterns AND AI generation artifacts.\n\nContext: ${text}`
      : "Analyze this image thoroughly. Detect AI generation artifacts, deepfake indicators, and any manipulation patterns. Provide a precise ai_intensity_score based on the intensity of AI involvement."
    : text || "Analyze the provided text for manipulation patterns.";

  parts.push({ text: userPrompt });

  return { parts, imagePresent };
}
