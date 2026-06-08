import { AnalysisResult } from "../types";
import { GoogleGenAI } from "@google/genai";
import {
  ANALYSIS_MODEL,
  ANALYSIS_SCHEMA,
  buildAnalysisParts,
  calibrateAnalysisResult,
} from "./analysisConfig";

declare const __GEMINI_API_KEY__: string;

export const analyzeContent = async (
  text: string,
  imageBase64?: string,
  mimeType?: string
): Promise<AnalysisResult> => {
  const isDev = (import.meta as any).env?.DEV ?? true;

  if (!isDev) {
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, imageBase64, mimeType }),
    });

    if (!res.ok) {
      throw new Error("Analysis request failed");
    }

    return (await res.json()) as AnalysisResult;
  }

  const apiKey = typeof __GEMINI_API_KEY__ !== "undefined" ? __GEMINI_API_KEY__ : "";
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY not configured. Add it to .env.local");
  }

  const ai = new GoogleGenAI({ apiKey });
  const { parts, imagePresent } = buildAnalysisParts(text, imageBase64, mimeType);

  const response = await ai.models.generateContent({
    model: ANALYSIS_MODEL,
    contents: [{ role: "user", parts }],
    config: {
      responseMimeType: "application/json",
      responseSchema: ANALYSIS_SCHEMA,
      temperature: 0.15,
    },
  });

  const jsonText = response.text;
  if (!jsonText) {
    throw new Error("No response from AI model");
  }

  const parsed = JSON.parse(jsonText) as AnalysisResult;
  return calibrateAnalysisResult(parsed, imagePresent);
};
