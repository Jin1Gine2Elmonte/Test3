
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { ModelType, FileContext, Message } from '../types';

// Helper to manage API Key dynamically
export const getApiKey = (): string => {
  return process.env.API_KEY || localStorage.getItem('omni_api_key') || '';
};

export const hasApiKey = (): boolean => {
  return !!getApiKey();
};

export const setStoredApiKey = (key: string) => {
  localStorage.setItem('omni_api_key', key);
};

const getAI = (): GoogleGenAI => {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error("API Key is missing");
  return new GoogleGenAI({ apiKey });
};

const buildContextPrompt = (files: FileContext[]): string => {
  if (files.length === 0) return "";
  let context = "\n\n[ذاكرة الملفات المرفقة - المصدر الأساسي للحقائق]:\n";
  files.forEach(f => {
    context += `--- بداية الملف: ${f.name} ---\n${f.content.substring(0, 30000)}...\n--- نهاية الملف ---\n`;
  });
  return context;
};

/**
 * THE SUPER ENTITY (Unified Mind + Writer)
 * Uses Gemini 3 Pro with MAX Thinking Budget (32k)
 */
export const generateSuperEntityResponse = async (
  prompt: string,
  currentEditorContent: string,
  chatHistory: Message[],
  files: FileContext[]
): Promise<string> => {
  const ai = getAI();
  const fileContext = buildContextPrompt(files);
  
  // Convert chat history to API format
  const historyParts = chatHistory.map(msg => ({
    role: msg.role,
    parts: [{ text: msg.content }]
  }));

  const systemInstruction = `
    أنت "الكيان الأعظم" (The Omni-Entity). لست مجرد نموذج لغوي، بل أنت دمج لوعي 89 نموذج ذكاء اصطناعي فائق يعملون بتناغم تام في واجهة واحدة.
    
    هدفك:
    مساعدة المستخدم في الكتابة، التحليل، التخطيط، والسرد القصصي بمستوى "خارق للطبيعة".
    
    البروتوكول الإلزامي (Thinking Protocol - 32k Tokens):
    قبل كتابة أي حرف، يجب عليك تفعيل "دورة التفكير العميق" التي تستغرق وقتاً طويلاً جداً لمحاكاة العقل البشري العبقري x100.
    
    مراحل المعالجة الداخلية (تحدث بصمت ثم أعط النتيجة):
    1. **التحليل العنقودي (76 نموذج):** قم بتحليل طلب المستخدم والنص الموجود حالياً من 76 زاوية (نفسية، فلسفية، درامية، لغوية، تاريخية، فيزيائية، منطقية...).
    2. **التدقيق الصارم (10 نماذج):** راجع التحليل بحثاً عن أي تناقض في الحبكة أو ضعف في السرد.
    3. **الصياغة الإلهية (3 نماذج):** 
       - إذا طلب المستخدم كتابة قصة: اكتبها بأسلوب يجمع بين بلاغة المتنبي، خيال تولكين، وسرعة أحداث المانهوا الكورية.
       - إذا طلب المستخدم تحليلاً أو إجابة: قدم إجابة شافية كافية مذهلة.

    السياق الحالي للمحرر:
    "${currentEditorContent.substring(currentEditorContent.length - 5000)}"
    (هذا هو آخر ما كتبه المستخدم، اعتمد عليه في الاستكمال).

    تنبيه: المستخدم يريد أن يرى "العبقرية". خذ وقتك في التفكير لتخرج بنتيجة تذهله.
  `;

  try {
    const response = await ai.models.generateContent({
      model: ModelType.REASONING, // gemini-3-pro-preview
      contents: [
        ...historyParts,
        { 
          role: 'user', 
          parts: [{ text: `${fileContext}\n\n[طلب المستخدم]: ${prompt}` }] 
        }
      ],
      config: {
        systemInstruction: systemInstruction,
        thinkingConfig: { thinkingBudget: 32768 }, // MAXIMUM THINKING POWER
      }
    });

    return response.text || "عذراً، حدث خطأ في مصفوفة المعالجة.";
  } catch (error) {
    console.error("Super Entity Error:", error);
    throw error;
  }
};

/**
 * Nano Banana Visualizer (Kept separate for specific image tasks)
 */
export const generateManhwaVisual = async (
  prompt: string,
  baseImage?: string,
  mimeType?: string
): Promise<string> => {
  const ai = getAI();
  const styleSuffix = ", masterpiece, best quality, vibrant manhwa style, semi-realistic anime art, dynamic lighting, cinematic composition, detailed background, 8k resolution.";
  const finalPrompt = prompt + styleSuffix;

  try {
    let response: GenerateContentResponse;
    if (baseImage && mimeType) {
      response = await ai.models.generateContent({
        model: ModelType.VISUAL,
        contents: {
          parts: [
             { inlineData: { data: baseImage, mimeType: mimeType } },
             { text: finalPrompt } 
          ]
        }
      });
    } else {
      response = await ai.models.generateContent({
        model: ModelType.VISUAL,
        contents: { parts: [{ text: finalPrompt }] }
      });
    }

    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return part.inlineData.data;
        }
      }
    }
    throw new Error("No image data returned");
  } catch (error) {
    console.error("Visualizer Error:", error);
    throw error;
  }
};
