import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { ModelType, FileContext } from '../types';

// Ensure API Key is present
const apiKey = process.env.API_KEY || ''; 
const ai = new GoogleGenAI({ apiKey });

/**
 * Helper to construct context from uploaded files
 */
const buildContextPrompt = (files: FileContext[]): string => {
  if (files.length === 0) return "";
  let context = "\n\n[ذاكرة الملفات المرفقة]:\n";
  files.forEach(f => {
    context += `--- بداية الملف: ${f.name} ---\n${f.content.substring(0, 20000)}...\n--- نهاية الملف ---\n`;
  });
  return context;
};

/**
 * Deep Reasoning Chat (Deepseek R-1 Superior Hive Mind)
 * Uses Thinking Config with max budget
 */
export const generateReasoningResponse = async (
  prompt: string, 
  history: {role: string, content: string}[],
  files: FileContext[]
): Promise<string> => {
  if (!apiKey) throw new Error("API Key missing");

  const context = buildContextPrompt(files);
  
  // The Prompt Construction for the "Hive Mind" architecture
  const systemContext = `
    أنت "OmniCore"، ذكاء اصطناعي فائق التطور يتجاوز قدرات النماذج التقليدية.
    
    آلية عملك الداخلية تتكون من تسلسل صارم:
    1. **شبكة التحليل (76 نموذجاً):** تقوم بتشغيل 76 محاكاة تحليلية تغطي جميع جوانب السؤال (علمياً، نفسياً، استراتيجياً، تاريخياً، تقنياً، فكاهياً، إلخ).
    2. **لجنة المراجعة (10 نماذج):** تقوم بتدقيق مخرجات الـ 76 نموذجاً لتصحيح الأخطاء، كشف الانحياز، وضمان الدقة المتناهية.
    3. **مجلس الصياغة (3 نماذج Gemini 3 Pro):**
       - النموذج الأول: يرتب الأفكار منطقياً.
       - النموذج الثاني: يضيف الطابع الإبداعي والسردي والفكاهي إذا لزم الأمر.
       - النموذج الثالث: يقوم بالصياغة النهائية باللغة العربية الفصحى (أو اللهجة المطلوبة) بأسلوب بليغ ومتقن.

    استخدم ميزانية التفكير (Thinking Budget) الخاصة بك لمحاكاة هذا النقاش الداخلي بين النماذج الـ 89 قبل كتابة الرد النهائي.
    يجب أن يكون الرد النهائي باللغة العربية، قوياً، شاملاً، ومبهراً.
  `;

  const fullPrompt = `${systemContext}\n${context}\n\nسؤال المستخدم: ${prompt}`;

  try {
    const response = await ai.models.generateContent({
      model: ModelType.REASONING,
      contents: [
        ...history.map(h => ({ role: h.role, parts: [{ text: h.content }] })),
        { role: 'user', parts: [{ text: fullPrompt }] }
      ],
      config: {
        thinkingConfig: { thinkingBudget: 32768 }, // Max thinking budget for the 76+10+3 simulation
      }
    });
    return response.text || "عذراً، استنفدت طاقتي في التفكير العميق ولم أتمكن من صياغة الرد.";
  } catch (error) {
    console.error("Reasoning Error:", error);
    throw error;
  }
};

/**
 * Creative Writer (Novel/Story/Manhwa Script) - Arabic
 */
export const generateCreativeContent = async (
  prompt: string,
  currentContent: string,
  files: FileContext[]
): Promise<string> => {
  if (!apiKey) throw new Error("API Key missing");
  
  const context = buildContextPrompt(files);
  const systemInstruction = `أنت أعظم كاتب ومؤلف في التاريخ، تمتلك قدرات سردية تتجاوز الحدود.
  أسلوبك يجمع بين:
  1. عمق الأدب الكلاسيكي وبلاغة اللغة العربية.
  2. إثارة المانجا والمانهوا (وتيرة سريعة، وصف بصري دقيق، حوارات حية).
  3. قدرة تحليلية لبناء عوالم معقدة وشخصيات ذات أبعاد نفسية عميقة.
  
  مهمتك هي كتابة أو إكمال القصة بناءً على طلب المستخدم.
  اكتب باللغة العربية بأسلوب مشوق جداً.`;

  try {
    const response = await ai.models.generateContent({
      model: ModelType.CREATIVE,
      contents: [
        { role: 'user', parts: [{ text: `${context}\n\nمحتوى القصة الحالي:\n${currentContent}\n\nطلب المستخدم: ${prompt}` }] }
      ],
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.85, 
      }
    });
    return response.text || "";
  } catch (error) {
    console.error("Creative Error:", error);
    throw error;
  }
};

/**
 * Nano Banana Visualizer (Image Generation & Editing)
 */
export const generateManhwaVisual = async (
  prompt: string,
  baseImage?: string, // Base64 string for editing
  mimeType?: string
): Promise<string> => {
  if (!apiKey) throw new Error("API Key missing");

  // Enforce the requested "Manhwa/Anime/Chinese" style
  const styleSuffix = ", masterpiece, high quality, vibrant manhwa style, semi-realistic anime art, dynamic lighting, webtoon aesthetic, detailed background.";
  const finalPrompt = prompt + styleSuffix;

  try {
    let response: GenerateContentResponse;

    if (baseImage && mimeType) {
      // Image Editing Mode
      response = await ai.models.generateContent({
        model: ModelType.VISUAL,
        contents: {
          parts: [
             { inlineData: { data: baseImage, mimeType: mimeType } },
             { text: prompt + " maintain manhwa style." } 
          ]
        }
      });
    } else {
      // Text to Image Mode
      response = await ai.models.generateContent({
        model: ModelType.VISUAL,
        contents: {
          parts: [{ text: finalPrompt }]
        }
      });
    }

    // Extract image from response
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