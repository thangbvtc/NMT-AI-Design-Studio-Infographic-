import { GoogleGenAI, Type, Schema, GenerateContentResponse } from "@google/genai";
import { AnalyzedContent, ContentSection, InfographicFormat, InfographicStyle, DesignSpec, FooterConfig } from "../types";
import { SYSTEM_INSTRUCTION_ANALYZE, SYSTEM_INSTRUCTION_SPEC } from "../constants";

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in environment variables");
  }
  return new GoogleGenAI({ apiKey });
};

// Helper to clean JSON string from markdown code blocks
const cleanJsonString = (str: string): string => {
  if (!str) return "{}";
  // Remove ```json ... ``` or ``` ... ``` wrappers
  let cleaned = str.replace(/^```json\s*/, '').replace(/^```\s*/, '').replace(/\s*```$/, '');
  return cleaned.trim();
};

// Helper for Exponential Backoff Retry
const callWithRetry = async <T>(fn: () => Promise<T>, retries = 3, delay = 2000): Promise<T> => {
  try {
    return await fn();
  } catch (error: any) {
    // Check for 503 or "overloaded" message in error response
    const isOverloaded = 
      error.status === 503 || 
      error.code === 503 || 
      (error.message && error.message.toLowerCase().includes('overloaded'));

    if (isOverloaded && retries > 0) {
      console.warn(`Gemini API overloaded. Retrying in ${delay}ms... (${retries} attempts left)`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return callWithRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
};

export interface AnalyzeInput {
  text: string;
  fileData?: {
    mimeType: string;
    data: string; // Base64 string
  };
}

export const analyzeContent = async (input: AnalyzeInput): Promise<AnalyzedContent> => {
  const ai = getAiClient();
  
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING, description: "Tiêu đề infographic chuyên nghiệp bằng Tiếng Việt" },
      summary: { type: Type.STRING, description: "Tóm tắt ngắn gọn nội dung bằng Tiếng Việt" },
      sections: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            heading: { type: Type.STRING, description: "Tiêu đề mục (Tiếng Việt)" },
            points: { type: Type.ARRAY, items: { type: Type.STRING, description: "Ý chính (Tiếng Việt)" } }
          },
          required: ["heading", "points"]
        }
      },
      disclaimer: { type: Type.STRING, description: "Khuyến cáo tuân thủ bảo hiểm (Tiếng Việt)" },
      complianceWarning: { type: Type.STRING, description: "Cảnh báo về từ ngữ tuyệt đối đã bị loại bỏ (Tiếng Việt)" }
    },
    required: ["title", "summary", "sections", "disclaimer"]
  };

  const parts: any[] = [];
  
  // Add file part if exists
  if (input.fileData) {
    const supportedMimeTypes = ['application/pdf', 'text/plain', 'text/html', 'text/csv'];
    if (!supportedMimeTypes.includes(input.fileData.mimeType)) {
      throw new Error(`Định dạng tệp ${input.fileData.mimeType} không được hỗ trợ bởi hệ thống AI. Vui lòng sử dụng PDF hoặc Text (.txt).`);
    }

    parts.push({
      inlineData: {
        mimeType: input.fileData.mimeType,
        data: input.fileData.data
      }
    });
  }

  // Add text part (instruction + content)
  const promptText = `Hãy phân tích nội dung bảo hiểm sau đây để tạo Infographic cho Bảo Việt.
  YÊU CẦU QUAN TRỌNG: KẾT QUẢ TRẢ VỀ PHẢI BẰNG TIẾNG VIỆT.
  
  ${input.text ? `\n\nNỘI DUNG NHẬP VÀO:\n${input.text}` : ''}
  ${input.fileData ? `\n\n(Vui lòng xem nội dung trong tệp đính kèm)` : ''}`;

  parts.push({ text: promptText });

  const response = await callWithRetry(() => ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      role: 'user',
      parts: parts
    },
    config: {
      systemInstruction: SYSTEM_INSTRUCTION_ANALYZE,
      responseMimeType: "application/json",
      responseSchema: schema,
      temperature: 0.2,
    }
  })) as GenerateContentResponse;

  const responseText = response.text;
  if (!responseText) throw new Error("No response from AI");
  
  try {
    return JSON.parse(cleanJsonString(responseText)) as AnalyzedContent;
  } catch (e) {
    console.error("JSON Parse Error in analyzeContent:", e, responseText);
    throw new Error("Failed to parse AI response.");
  }
};

export const generateDesignSpec = async (
  content: AnalyzedContent,
  style: InfographicStyle,
  format: InfographicFormat,
  footerConfig: FooterConfig,
  referenceFileData?: { mimeType: string, data: string }
): Promise<DesignSpec> => {
  const ai = getAiClient();

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      overview: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          styleName: { type: Type.STRING },
          formatName: { type: Type.STRING },
          communicationGoal: { type: Type.STRING }
        },
        required: ["title", "styleName", "formatName", "communicationGoal"]
      },
      layoutStrategy: {
        type: Type.OBJECT,
        properties: {
          header: { type: Type.STRING },
          bodyStructure: { type: Type.STRING },
          keyHighlights: { type: Type.STRING }
        },
        required: ["header", "bodyStructure", "keyHighlights"]
      },
      visualElements: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      },
      brandGuidelines: {
        type: Type.OBJECT,
        properties: {
          colorUsage: { type: Type.STRING },
          typography: { type: Type.STRING },
          logoPlacement: { type: Type.STRING }
        },
        required: ["colorUsage", "typography", "logoPlacement"]
      },
      contentBreakdown: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            sectionName: { type: Type.STRING },
            visualInstruction: { type: Type.STRING }
          },
          required: ["sectionName", "visualInstruction"]
        }
      }
    },
    required: ["overview", "layoutStrategy", "visualElements", "brandGuidelines", "contentBreakdown"]
  };

  // Prepare footer context for prompt
  const disclaimerInstruction = footerConfig.showDisclaimer 
    ? `- Disclaimer (BẮT BUỘC): ${content.disclaimer}`
    : `- Disclaimer: KHÔNG hiển thị (người dùng đã tắt).`;

  let contactInstruction = '';
  if (footerConfig.showContact && footerConfig.contactInfo) {
    const c = footerConfig.contactInfo;
    const contactStr = `${c.name} | ${c.phone}${c.email ? ` | ${c.email}` : ''}${c.unit ? ` | ${c.unit}` : ''}`;
    contactInstruction = `- THÔNG TIN LIÊN HỆ (BẮT BUỘC hiển thị ở cuối): "${contactStr}"`;
  } else {
    contactInstruction = `- THÔNG TIN LIÊN HỆ: KHÔNG hiển thị.`;
  }

  // Construct Prompt
  let promptText = `
    Dựa trên nội dung sau, hãy tạo bản đặc tả thiết kế chi tiết bằng TIẾNG VIỆT.
    
    THÔNG TIN ĐẦU VÀO:
    - Kiểu: ${style}
    - Định dạng: ${format}
    - Tiêu đề: ${content.title}
    - Tóm tắt: ${content.summary}
    - Các mục: ${JSON.stringify(content.sections)}
    ${disclaimerInstruction}
    ${contactInstruction}

    LƯU Ý VỀ BỐ CỤC:
    - Nếu có Disclaimer hoặc Thông tin liên hệ, hãy phân bổ không gian ở phần cuối (footer) trong chiến lược bố cục (layoutStrategy).
  `;

  const parts: any[] = [];

  // Handling Reference File (CUSTOM_UPLOAD)
  if (referenceFileData && style === InfographicStyle.CUSTOM_UPLOAD) {
    parts.push({
      inlineData: {
        mimeType: referenceFileData.mimeType,
        data: referenceFileData.data
      }
    });

    promptText += `
    \n--- YÊU CẦU ĐẶC BIỆT VỚI MẪU THAM CHIẾU (REFERENCE IMAGE) ---
    Hãy quan sát kỹ ảnh mẫu được đính kèm ở trên.
    1. PHÂN TÍCH: Bố cục (layout), cách chia cột, mật độ chữ, loại biểu đồ (charts) và phong cách icon của ảnh mẫu.
    2. ÁP DỤNG: Dùng chính cấu trúc và phong cách này để dàn trang cho nội dung của tôi.
    3. QUAN TRỌNG - THƯƠNG HIỆU:
       - Dù ảnh mẫu màu gì, bạn BẮT BUỘC PHẢI THAY THẾ bằng bảng màu Bảo Việt (Xanh #2A79C0, Vàng #DFA10A, Trắng).
       - Không sao chép màu của ảnh mẫu nếu không đúng chuẩn thương hiệu.
       - Vị trí Logo: Đặt logo Bảo Việt ở vị trí trang trọng nhất (thường là góc trên).
    `;
  }

  parts.push({ text: promptText });

  const response = await callWithRetry(() => ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      role: 'user',
      parts: parts // Parts may contain image + text now
    },
    config: {
      systemInstruction: SYSTEM_INSTRUCTION_SPEC,
      temperature: 0.7,
      responseMimeType: "application/json",
      responseSchema: schema
    }
  })) as GenerateContentResponse;

  const responseText = response.text;
  if (!responseText) throw new Error("Failed to generate design specification.");
  
  try {
    const spec = JSON.parse(cleanJsonString(responseText)) as DesignSpec;
    // Inject the footer config manually so StepResult can read it directly from the spec object
    spec.footerConfig = footerConfig;
    return spec;
  } catch (e) {
    console.error("JSON Parse Error in generateDesignSpec:", e, responseText);
    throw new Error("Failed to parse AI design spec.");
  }
};
