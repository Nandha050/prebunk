import { GoogleGenAI } from "@google/genai";
import {
  ANALYSIS_MODEL,
  ANALYSIS_SCHEMA,
  buildAnalysisParts,
  calibrateAnalysisResult,
} from "../services/analysisConfig";
import { AnalysisResult } from "../types";

export default async function handler(req: any, res: any) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Content-Type", "application/json");

  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  try {
    const { text, imageBase64, mimeType } = req.body ?? {};

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error("Missing GEMINI_API_KEY env var");
      res.status(500).json({ error: "Missing GEMINI_API_KEY environment variable" });
      return;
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
      res.status(500).json({ error: "No response from AI" });
      return;
    }

    const parsed = JSON.parse(jsonText) as AnalysisResult;
    const calibrated = calibrateAnalysisResult(parsed, imagePresent);

    res.status(200).json(calibrated);
  } catch (error: any) {
    console.error("/api/analyze error:", error);
    res.status(500).json({
      error: error?.message || "Unknown error",
      details: process.env.NODE_ENV === "development" ? error?.stack : undefined,
    });
  }
}
