import { GoogleGenAI, Type } from "@google/genai";
import { CharacterInfo, AnalysisResult, HiraganaChar } from '../types';

// Initialize Gemini Client
// We assume process.env.API_KEY is available.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateCharacterContent = async (char: HiraganaChar): Promise<CharacterInfo> => {
  if (!process.env.API_KEY) {
    // Fallback if no key provided for demo purposes
    return {
      mnemonic: "Please add your Gemini API Key to unlock AI features.",
      origin: "Data Unavailable",
      tips: "Check your environment configuration.",
      vocabulary: []
    };
  }

  try {
    const prompt = `
      Provide comprehensive learning information for the Hiragana character "${char.kana}" (romaji: ${char.romaji}).
      Include:
      1. A memorable mnemonic to help remember the shape.
      2. The origin of the character (which Kanji it came from).
      3. Specific writing tips (e.g., "stop here", "release here").
      4. Three simple vocabulary words using this character.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mnemonic: { type: Type.STRING },
            origin: { type: Type.STRING },
            tips: { type: Type.STRING },
            vocabulary: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  word: { type: Type.STRING },
                  reading: { type: Type.STRING },
                  meaning: { type: Type.STRING },
                }
              }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    
    return JSON.parse(text) as CharacterInfo;

  } catch (error) {
    console.error("Error generating character content:", error);
    return {
      mnemonic: "Error loading data.",
      origin: "Unknown",
      tips: "Try again later.",
      vocabulary: []
    };
  }
};

export const analyzeWriting = async (char: HiraganaChar, imageBase64: string): Promise<AnalysisResult> => {
  if (!process.env.API_KEY) {
    return {
      score: 0,
      feedback: "API Key Missing. Cannot analyze.",
      corrections: []
    };
  }

  try {
    // Remove header if present (data:image/png;base64,...)
    const base64Data = imageBase64.split(',')[1];

    const prompt = `
      Analyze this handwritten attempt of the Hiragana character "${char.kana}" (${char.romaji}).
      Rate it from 1 to 10 based on stroke order (implied by shape), balance, and accuracy.
      Provide constructive feedback and specific corrections.
      Be encouraging but precise.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/png', data: base64Data } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            feedback: { type: Type.STRING },
            corrections: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");

    return JSON.parse(text) as AnalysisResult;

  } catch (error) {
    console.error("Error analyzing writing:", error);
    return {
      score: 0,
      feedback: "Failed to analyze image. Please try again.",
      corrections: ["Check internet connection", "Ensure API key is valid"]
    };
  }
};
