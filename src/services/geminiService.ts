import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface UniversalResponse {
  type: 'system' | 'image' | 'general';
  title: string;
  content: string; // Markdown or description
  data?: any; // Code, Image URL, etc.
  metadata?: {
    language?: string;
    explanation?: string;
    features?: string[];
  };
}

export async function generateUniversal(prompt: string): Promise<UniversalResponse> {
  // Determine if the user wants an image or a system/code
  const classificationResponse = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Classify this prompt into 'image', 'system' (code/architecture), or 'general': "${prompt}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING, enum: ['image', 'system', 'general'] }
        },
        required: ["category"]
      }
    }
  });

  const category = JSON.parse(classificationResponse.text || '{"category":"general"}').category;

  if (category === 'image') {
    const imageResponse = await ai.models.generateContent({
      model: 'gemini-3.1-flash-image-preview',
      contents: { parts: [{ text: prompt }] },
      config: {
        imageConfig: { aspectRatio: "16:9", imageSize: "1K" }
      }
    });

    let imageUrl = '';
    for (const part of imageResponse.candidates?.[0].content.parts || []) {
      if (part.inlineData) {
        imageUrl = `data:image/png;base64,${part.inlineData.data}`;
        break;
      }
    }

    return {
      type: 'image',
      title: 'Visual Synthesis',
      content: `Generated image based on: ${prompt}`,
      data: imageUrl
    };
  }

  if (category === 'system') {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `Architect a world-class system/code for: "${prompt}". Provide absolute best-in-class implementation.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            features: { type: Type.ARRAY, items: { type: Type.STRING } },
            architecture: { type: Type.STRING },
            implementation: {
              type: Type.OBJECT,
              properties: {
                language: { type: Type.STRING },
                code: { type: Type.STRING },
                explanation: { type: Type.STRING }
              },
              required: ["language", "code", "explanation"]
            }
          },
          required: ["title", "description", "features", "architecture", "implementation"]
        }
      }
    });

    const plan = JSON.parse(response.text || "{}");
    return {
      type: 'system',
      title: plan.title,
      content: plan.architecture,
      data: plan.implementation.code,
      metadata: {
        language: plan.implementation.language,
        explanation: plan.implementation.explanation,
        features: plan.features
      }
    };
  }

  // General reasoning
  const generalResponse = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: prompt,
    config: {
      systemInstruction: "You are the world's most powerful AI. Provide deep, insightful, and comprehensive answers to any request."
    }
  });

  return {
    type: 'general',
    title: 'Omni Intelligence',
    content: generalResponse.text || "No response generated."
  };
}

export async function suggestIdea(): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: "Suggest a mind-blowing task for the world's most powerful AI. Could be a complex system, a stunning image prompt, or a deep philosophical question. Just the prompt.",
  });
  return response.text || "Create a self-evolving neural network architecture in Python.";
}
