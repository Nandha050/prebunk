import { GoogleGenAI, Type, Schema } from "@google/genai";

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

    console.log("API Key found, length:", apiKey.length);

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

    console.log("Calling Gemini API with parts count:", parts.length);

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
      console.error("No response from AI model");
      res.status(500).json({ error: "No response from AI" });
      return;
    }

    console.log("Got response from AI, parsing JSON");
    res.status(200).json(JSON.parse(jsonText));
  } catch (error: any) {
    console.error("/api/analyze error:", error);
    console.error("Error stack:", error?.stack);
    res.status(500).json({ 
      error: error?.message || "Unknown error",
      details: process.env.NODE_ENV === "development" ? error?.stack : undefined
    });
  }
}
