import { GoogleGenAI, Type } from "@google/genai";
import { Adjustments } from "../types";

// Initialize Gemini Client
// Note: In a real production app, you might proxy this through a backend to protect the key,
// but for this frontend-only demo, we access process.env directly as per instructions.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateGradeFromPrompt = async (prompt: string): Promise<Partial<Adjustments>> => {
  try {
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
    // Return a subtle change as fallback
    return { contrast: 110, saturation: 110 }; 
  }
};