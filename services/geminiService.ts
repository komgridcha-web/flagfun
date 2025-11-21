import { GoogleGenAI, Type } from "@google/genai";
import { Question } from "../types";

// Initialize the client with the API key from the environment
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateQuizQuestions = async (): Promise<Question[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate 20 unique multiple-choice questions about common national flags suitable for Grade 1-2 students (ages 6-8).
      Please include a strong selection of Asian and ASEAN countries (such as Japan, South Korea, China, India, Vietnam, Thailand, Singapore, Malaysia, Philippines, Indonesia, Cambodia, Laos) alongside other very recognizable world flags (like USA, UK, Canada, Australia, France, Brazil).
      Ensure the distractors are also real country names.
      Ensure the 'isoCode' is the correct 2-letter lowercase ISO 3166-1 alpha-2 code for the 'countryName'.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              isoCode: {
                type: Type.STRING,
                description: "2-letter ISO 3166-1 alpha-2 code, lowercase (e.g. 'us', 'jp')",
              },
              countryName: {
                type: Type.STRING,
                description: "Common name of the country",
              },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Array of 4 country names including the correct one, shuffled",
              },
              funFact: {
                type: Type.STRING,
                description: "A very short, simple, and fun fact about the country suitable for a 7-year-old child.",
              },
            },
            required: ["isoCode", "countryName", "options", "funFact"],
          },
        },
      },
    });

    const rawText = response.text;
    if (!rawText) {
      throw new Error("No response text received from Gemini.");
    }

    const questions = JSON.parse(rawText) as Question[];
    return questions;
  } catch (error) {
    console.error("Failed to generate quiz:", error);
    throw error;
  }
};