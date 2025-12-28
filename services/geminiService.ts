import { AnalysisResult } from "../types";
import { GoogleGenAI, Type, Schema } from "@google/genai";

// Declare global API key (injected by Vite in development)
declare const __GEMINI_API_KEY__: string;

export const analyzeContent = async (
  text: string,
  imageBase64?: string,
  mimeType?: string
): Promise<AnalysisResult> => {
  // In production, use the serverless proxy
  // In development, use direct API calls
  const isDev = (import.meta as any).env?.DEV ?? true;
  
  if (!isDev) {
    // Production: use /api/analyze proxy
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

  // Development: direct API calls
  const apiKey = typeof __GEMINI_API_KEY__ !== 'undefined' ? __GEMINI_API_KEY__ : "";
  
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY not configured. Add it to .env.local");
  }

  const ai = new GoogleGenAI({ apiKey });

  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      emotion: { type: Type.STRING },
      techniques: { type: Type.ARRAY, items: { type: Type.STRING } },
      risk_score: { type: Type.INTEGER },
      why_it_works: { type: Type.STRING },
      recommended_action: { type: Type.STRING },
      context_classification: { type: Type.STRING }
    },
    required: [
      "emotion",
      "techniques",
      "risk_score",
      "why_it_works",
      "recommended_action",
    ],
  };

  const parts: any[] = [];

  if (imageBase64 && mimeType) {
    const base64Data = (imageBase64 as string).split(",")[1] || imageBase64;
    parts.push({
      inlineData: {
        mimeType,
        data: base64Data,
      },
    });
  }

  parts.push({ text: text || "Analyze the attached image for manipulation." });

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        role: "user",
        parts,
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema,
      temperature: 0.2,
    },
  });

  const jsonText = response.text;
  if (!jsonText) {
    throw new Error("No response from AI model");
  }

  return JSON.parse(jsonText) as AnalysisResult;
};
