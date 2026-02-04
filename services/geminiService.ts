
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getWazaHint(wazaName: string, language: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Provide a very short, one-sentence historical or technical tip for the Iaido MJER technique "${wazaName}" in ${language}. Keep it encouraging for a beginner.`,
    });
    return response.text || "Keep practicing!";
  } catch (error) {
    console.error("Gemini Hint Error:", error);
    return "Focus on your breathing and precision.";
  }
}
