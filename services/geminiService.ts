import { GoogleGenAI, Type } from "@google/genai";
import { Adjustments } from "../types";

// Helper to safely access environment variables in both Vite and standard environments
const getApiKey = () => {
  try {
    // @ts-ignore - Vite uses import.meta.env, but we use safe check
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_KEY) {
      // @ts-ignore
      return import.meta.env.VITE_API_KEY;
    }
    return process.env.API_KEY;
  } catch (e) {
    return undefined;
  }
};

// Local simulation for GitHub Preview (Demo Mode)
// This allows the app to work visually on GitHub Pages without a real API Key
const simulateLocalGrade = async (prompt: string): Promise<Partial<Adjustments>> => {
  console.warn("Running in Demo Mode (No API Key found). Simulating AI response.");
  
  // Wait a bit to simulate network request
  await new Promise(resolve => setTimeout(resolve, 1000));

  const p = prompt.toLowerCase();
  let demoResult: Partial<Adjustments> = { brightness: 100, contrast: 100 };

  if (p.includes("赛博") || p.includes("cyber") || p.includes("霓虹")) {
    demoResult = {
      hue: 280, saturation: 150, contrast: 130, tint: 20, brightness: 110, vignette: 40
    };
  } else if (p.includes("复古") || p.includes("vintage") || p.includes("film")) {
    demoResult = {
      contrast: 90, saturation: 80, temperature: 20, blur: 1, vignette: 30
    };
  } else if (p.includes("暖") || p.includes("warm") || p.includes("夏日")) {
    demoResult = {
      temperature: 30, saturation: 120, brightness: 105, tint: 10
    };
  } else if (p.includes("冷") || p.includes("cold") || p.includes("blue")) {
    demoResult = {
      temperature: -30, saturation: 90, contrast: 110
    };
  } else if (p.includes("黑白") || p.includes("bw") || p.includes("noir")) {
    demoResult = {
      saturation: 0, contrast: 140, brightness: 90, vignette: 50
    };
  } else {
    // Default "Enhanced" look
    demoResult = {
      contrast: 115, saturation: 115, brightness: 105
    };
  }

  return demoResult;
};

export const generateGradeFromPrompt = async (prompt: string): Promise<Partial<Adjustments>> => {
  const apiKey = getApiKey();

  // 1. DEMO MODE: If no API key is present (e.g. GitHub Pages preview), use simulation
  if (!apiKey) {
    return simulateLocalGrade(prompt);
  }

  // 2. REAL MODE: Use Gemini API
  try {
    const ai = new GoogleGenAI({ apiKey });
    const model = "gemini-2.5-flash";
    
    const systemInstruction = `
      你是一位使用 DaVinci Resolve 的专业调色师。
      你的任务是将用户用自然语言描述的画面氛围或风格（中文或英文），转化为具体的 CSS 调节参数。
      
      输入: 画面描述 (例如: "赛博朋克", "王家卫风格", "阴郁", "Wes Anderson").
      输出: 一个 JSON 对象，包含以下范围内的数值.
      
      参数范围:
      - brightness (亮度): 50 到 150 (100 为中性)
      - contrast (对比度): 50 到 150 (100 为中性)
      - saturation (饱和度): 0 到 200 (100 为中性)
      - hue (色相): 0 到 360 (0 为中性)
      - temperature (色温): -50 (冷蓝) 到 50 (暖黄)
      - tint (色调): -50 (绿) 到 50 (洋红)
      - vignette (暗角): 0 到 100 (暗角强度)
      - blur (模糊/柔光): 0 到 5 (柔和度)
      
      请仅返回 JSON 对象。
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            brightness: { type: Type.NUMBER },
            contrast: { type: Type.NUMBER },
            saturation: { type: Type.NUMBER },
            hue: { type: Type.NUMBER },
            temperature: { type: Type.NUMBER },
            tint: { type: Type.NUMBER },
            vignette: { type: Type.NUMBER },
            blur: { type: Type.NUMBER }
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as Partial<Adjustments>;
    }
    
    throw new Error("No response text generated");

  } catch (error) {
    console.error("Error generating grade:", error);
    // Fallback to simulation if API fails
    return simulateLocalGrade(prompt);
  }
};