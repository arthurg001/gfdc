import { GoogleGenAI } from "@google/genai";
import { Car } from "../types";

// Initialize Gemini Client
// Note: In a real production app, never expose API keys on the client.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateCarInsight = async (car: Car): Promise<string> => {
  try {
    const prompt = `
      Atue como um especialista em automóveis brasileiros.
      Escreva uma breve análise (máximo 300 caracteres) persuasiva sobre o ${car.brand} ${car.model}.
      Destaque por que ele é uma boa escolha para aluguel no Brasil, mencionando sua categoria (${car.category}) e recurso principal (${car.features[0]}).
      Use um tom profissional mas convidativo.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Informações detalhadas sobre este veículo estão sendo atualizadas.";
  } catch (error) {
    console.error("Error generating car insight:", error);
    return `O ${car.brand} ${car.model} é uma excelente escolha na categoria ${car.category}. Equipado com ${car.features.join(', ')}.`;
  }
};
