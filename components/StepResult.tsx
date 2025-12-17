import React, { useState, useRef } from 'react';
import { BRAND_COLORS, LOGO_URL } from '../constants';
import { AnalyzedContent, DesignSpec } from '../types';

interface StepResultProps {
  spec: DesignSpec;
  content: AnalyzedContent;
  onRestart: () => void;
}

const StepResult: React.FC<StepResultProps> = ({ spec, content, onRestart }) => {
  const [logoError, setLogoError] = useState(false);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied'>('idle');
  const [promptCopyStatus, setPromptCopyStatus] = useState<'idle' | 'copied'>('idle');
  const [generatedPrompt, setGeneratedPrompt] = useState<string | null>(null);
  const promptRef = useRef<HTMLDivElement>(null);

  // Helper to construct contact info string
  const getContactString = () => {
    if (spec.footerConfig?.showContact && spec.footerConfig.contactInfo) {
      const c = spec.footerConfig.contactInfo;
      return `Chuyên gia tư vấn: ${c.name} | SĐT: ${c.phone}${c.email ? ` | Email: ${c.email}` : ''}${c.unit ? ` | ${c.unit}` : ''}`;
    }
    return '';
  };

  const handleCopySpec = () => {
    let footerSection = '';
    
    if (spec.footerConfig?.showDisclaimer) {
      footerSection += `\nDISCLAIMER (KHUYẾN CÁO): ${content.disclaimer}\n`;
    }
    
    if (spec.footerConfig?.showContact) {
      footerSection += `\nTHÔNG TIN LIÊN HỆ:\n${getContactString()}\n`;
    }

    const textToCopy = `
TIÊU ĐỀ: ${spec.overview.title}
KIỂU: ${spec.overview.styleName}
ĐỊNH DẠNG: ${spec.overview.formatName}

CHIẾN LƯỢC BỐ CỤC:
- Đầu trang: ${spec.layoutStrategy.header}
- Thân bài: ${spec.layoutStrategy.bodyStructure}
- Điểm nhấn: ${spec.layoutStrategy.keyHighlights}

MÀU SẮC & THƯƠNG HIỆU:
- Phối màu: ${spec.brandGuidelines.colorUsage}
- Font chữ: ${spec.brandGuidelines.typography}
- Logo: ${spec.brandGuidelines.logoPlacement}

CHI TIẾT NỘI DUNG:
${spec.contentBreakdown.map(s => `- ${s.sectionName}: ${s.visualInstruction}`).join('\n')}

${footerSection}
    `.trim();

    navigator.clipboard.writeText(textToCopy);
    setCopyStatus('copied');
    setTimeout(() => setCopyStatus('idle'), 2000);
  };

  const handleGeneratePrompt = () => {
    let extraContent = '';
    
    // Add Disclaimer to Prompt
    if (spec.footerConfig?.showDisclaimer) {
      extraContent += `\n- Cuối cùng, thêm dòng Disclaimer nhỏ: "${content.disclaimer}"`;
    }

    // Add Contact Info to Prompt
    if (spec.footerConfig?.showContact) {
      extraContent += `\n- Bổ sung khối Thông tin liên hệ ở chân trang: "${getContactString()}"`;
    }

    const prompt = `
**YÊU CẦU TẠO ẢNH INFOGRAPHIC CHUYÊN NGHIỆP**

1. VAI TRÒ: Bạn là chuyên gia thiết kế đồ họa cao cấp của Bảo Việt Insurance.
2. NHIỆM VỤ: Vẽ một infographic chất lượng cao (photorealistic hoặc vector art clean style).

3. THÔNG SỐ KỸ THUẬT & MÀU SẮC (NGHIÊM NGẶT):
- Phong cách: ${spec.overview.styleName} (Hiện đại, Tin cậy, Chuyên nghiệp).
- Kích thước/Tỉ lệ: ${spec.overview.formatName}.
- Màu Xanh Bảo Việt (#2A79C0): Dùng cho tiêu đề, khung chính, và chữ cần nhấn mạnh.
- Màu Vàng Bảo Việt (#DFA10A): CHỈ DÙNG cho icon, dấu bullet, đường kẻ phân cách. TUYỆT ĐỐI KHÔNG dùng làm nền cho chữ.
- Nền: Trắng (#FFFFFF).

4. QUY TẮC NHẤN MẠNH NỘI DUNG (EMPHASIS RULES):
- Để nhấn mạnh số liệu (%, ngày tháng) hoặc điều khoản quan trọng: Sử dụng chữ IN ĐẬM (Bold) hoặc đổi màu chữ sang Xanh đậm.
- CẤM: Không dùng nền màu vàng (yellow highlight marker style). Không dùng khung hộp màu (colored boxes) đè dưới chữ.
- "Use bold text for emphasis. Do NOT use yellow background highlights or colored boxes behind text."

5. BỐ CỤC CHI TIẾT:
- Header (Phần đầu): ${spec.layoutStrategy.header}. Dành vị trí trang trọng tại ${spec.brandGuidelines.logoPlacement} để chèn Logo Bảo Việt.
- Body (Phần thân): ${spec.layoutStrategy.bodyStructure}.
- Highlight (Điểm nhấn): ${spec.layoutStrategy.keyHighlights}.
- Visual Elements: Sử dụng các icon/hình minh họa gồm: ${spec.visualElements.join(', ')}.

6. NỘI DUNG HIỂN THỊ (Text):
Tiêu đề lớn: "${spec.overview.title}"
Các khối nội dung chính:
${spec.contentBreakdown.map(s => `- Khối "${s.sectionName}": Minh họa theo hướng ${s.visualInstruction}`).join('\n')}
${extraContent}

7. LƯU Ý QUAN TRỌNG:
- Thiết kế phẳng (flat design) hoặc 3D tối giản (minimalist 3D).
- Font chữ không chân (sans-serif), đậm, dễ đọc, chuẩn tài liệu bảo hiểm.
- Bố cục thoáng, phân cấp thông tin rõ ràng.
`.trim();

    setGeneratedPrompt(prompt);
    // Scroll to prompt area
    setTimeout(() => {
      promptRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleCopyPrompt = () => {
    if (generatedPrompt) {
      navigator.clipboard.writeText(generatedPrompt);
      setPromptCopyStatus('copied');
      setTimeout(() => setPromptCopyStatus('idle'), 2000);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 pb-20">
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <h1 className="text-3xl font-bold text-gray-800" style={{ color: BRAND_COLORS.BLUE }}>
            Bước 4. Đặc tả thiết kế Infographic
          </h1>
          <div className="flex gap-3">
             <button
              onClick={onRestart}
              className="px-4 py-2 rounded border border-gray-300 text-gray-600 font-medium hover:bg-gray-50 text-sm"
            >
              Quay lại chỉnh nội dung
            </button>
            <button
              onClick={handleCopySpec}
              className="px-5 py-2 rounded font-bold text-white shadow-md flex items-center gap-2 text-sm transition-all"
              style={{ backgroundColor: BRAND_COLORS.BLUE }}
            >
              {copyStatus === 'copied' ? (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Đã sao chép
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                  </svg>
                  Sao chép đặc tả
                </>
              )}
            </button>
          </div>
        </div>
        <p className="text-gray-600 max-w-4xl">
          Đây là cấu hình thiết kế đã được tạo từ nội dung và lựa chọn ở bước 3. 
          Anh/Chị có thể sao chép nội dung này để gửi cho bộ phận thiết kế hoặc sử dụng làm tài liệu định hướng.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: Overview & Brand */}
        <div className="space-y-6">
          
          {/* 1. Logo & General Info */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-4 pb-2 border-b">
              1. Thông tin chung
            </h3>
            
            {/* Safe Logo Display */}
            <div className="mb-6 flex justify-center p-4 bg-gray-50 rounded border border-gray-100">
              {!logoError ? (
                <img 
                  src={LOGO_URL} 
                  alt="Bao Viet Logo" 
                  className="h-16 w-auto object-contain"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <div 
                  className="h-16 w-full flex flex-col items-center justify-center rounded text-white text-xs font-bold p-2 text-center"
                  style={{ backgroundColor: BRAND_COLORS.BLUE }}
                >
                  <span>LOGO BẢO VIỆT</span>
                  <span className="font-normal opacity-80 text-[10px]">(Chưa tải hình ảnh)</span>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs text-gray-500 block mb-1">Tiêu đề Infographic</label>
                <p className="font-bold text-gray-900 leading-tight">{spec.overview.title}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="text-xs text-gray-500 block mb-1">Kiểu thiết kế</label>
                   <span className="inline-block px-2 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded">
                     {spec.overview.styleName}
                   </span>
                </div>
                <div>
                   <label className="text-xs text-gray-500 block mb-1">Định dạng</label>
                   <span className="inline-block px-2 py-1 bg-yellow-50 text-yellow-800 text-xs font-semibold rounded">
                     {spec.overview.formatName}
                   </span>
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">Mục tiêu truyền thông</label>
                <p className="text-sm text-gray-700 italic">{spec.overview.communicationGoal}</p>
              </div>
            </div>
          </div>

          {/* 2. Brand Guidelines */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
             <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-4 pb-2 border-b">
              2. Nhận diện Bảo Việt
            </h3>
            <ul className="space-y-4 text-sm">
              <li className="flex gap-3">
                <div className="flex-shrink-0 mt-1">
                  <div className="w-4 h-4 rounded-full" style={{ backgroundColor: BRAND_COLORS.BLUE }}></div>
                </div>
                <div>
                  <span className="font-bold block text-gray-900">Màu sắc chủ đạo</span>
                  <p className="text-gray-600">{spec.brandGuidelines.colorUsage}</p>
                </div>
              </li>
              <li className="flex gap-3">
                <div className="flex-shrink-0 mt-1">
                  <div className="w-4 h-4 rounded border border-gray-300 flex items-center justify-center text-[10px] font-serif">Aa</div>
                </div>
                <div>
                  <span className="font-bold block text-gray-900">Typography</span>
                  <p className="text-gray-600">{spec.brandGuidelines.typography}</p>
                </div>
              </li>
              <li className="flex gap-3">
                <div className="flex-shrink-0 mt-1">
                   <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20"><path d="M4 3a2 2 0 100 4h12a2 2 0 100-4H4z" /><path fillRule="evenodd" d="M3 8h14v7a2 2 0 01-2 2H5a2 2 0 01-2-2V8zm5 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" clipRule="evenodd" /></svg>
                </div>
                <div>
                  <span className="font-bold block text-gray-900">Vị trí Logo</span>
                  <p className="text-gray-600">{spec.brandGuidelines.logoPlacement}</p>
                </div>
              </li>
            </ul>
          </div>

        </div>

        {/* MIDDLE & RIGHT COLUMN: Layout & Content */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* 3. Layout Strategy */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-4 pb-2 border-b">
              3. Bố cục đề xuất
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gray-50 p-3 rounded">
                <h4 className="text-xs font-bold text-blue-800 uppercase mb-1">Phần đầu (Header)</h4>
                <p className="text-sm text-gray-700">{spec.layoutStrategy.header}</p>
              </div>
              <div className="bg-gray-50 p-3 rounded">
                 <h4 className="text-xs font-bold text-blue-800 uppercase mb-1">Phần thân (Body)</h4>
                 <p className="text-sm text-gray-700">{spec.layoutStrategy.bodyStructure}</p>
              </div>
              <div className="bg-gray-50 p-3 rounded">
                 <h4 className="text-xs font-bold text-blue-800 uppercase mb-1">Điểm nhấn (Key Highlights)</h4>
                 <p className="text-sm text-gray-700">{spec.layoutStrategy.keyHighlights}</p>
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t border-gray-100">
               <span className="text-xs font-bold text-gray-500 mr-2">YẾU TỐ VISUAL:</span>
               <div className="flex flex-wrap gap-2 mt-2">
                 {spec.visualElements.map((el, idx) => (
                   <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded border border-gray-200">
                     {el}
                   </span>
                 ))}
               </div>
            </div>
          </div>

          {/* 4. Content Breakdown */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
             <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-4 pb-2 border-b">
              4. Chi tiết nội dung hiển thị
            </h3>
            <div className="space-y-4">
              {spec.contentBreakdown.map((item, index) => (
                <div key={index} className="flex gap-4 p-3 hover:bg-gray-50 rounded transition-colors border border-transparent hover:border-gray-200">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm">
                    {index + 1}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 text-sm mb-1">{item.sectionName}</h4>
                    <p className="text-sm text-gray-600">{item.visualInstruction}</p>
                  </div>
                </div>
              ))}
            </div>
             
             {/* Dynamic Disclaimer Display */}
             {spec.footerConfig?.showDisclaimer && (
               <div className="mt-6 p-4 bg-red-50 border border-red-100 rounded text-sm">
                  <span className="font-bold text-red-700 block mb-1 uppercase text-xs">⚠️ Bắt buộc hiển thị (Disclaimer)</span>
                  <p className="text-red-800 italic">{content.disclaimer}</p>
               </div>
             )}

             {/* Dynamic Contact Info Display */}
             {spec.footerConfig?.showContact && spec.footerConfig.contactInfo && (
               <div className="mt-6 p-4 bg-blue-50 border border-blue-100 rounded text-sm">
                  <span className="font-bold text-blue-800 block mb-1 uppercase text-xs">📞 Thông tin liên hệ tư vấn (Cuối trang)</span>
                  <div className="text-blue-900 font-medium">
                    <p className="text-lg">{spec.footerConfig.contactInfo.name}</p>
                    <div className="flex flex-wrap gap-4 mt-1 text-sm text-blue-800">
                      <span>📱 {spec.footerConfig.contactInfo.phone}</span>
                      {spec.footerConfig.contactInfo.email && <span>📧 {spec.footerConfig.contactInfo.email}</span>}
                      {spec.footerConfig.contactInfo.unit && <span>🏢 {spec.footerConfig.contactInfo.unit}</span>}
                    </div>
                  </div>
               </div>
             )}
          </div>

          <div className="flex justify-end pt-4">
             <button
               onClick={handleGeneratePrompt}
               className="px-8 py-3 rounded font-bold text-white shadow-lg transition-transform hover:-translate-y-1 flex items-center gap-2"
               style={{ backgroundColor: BRAND_COLORS.BLUE }}
             >
               <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4 2a2 2 0 00-2 2v11a3 3 0 106 0V4a2 2 0 00-2-2H4zm1 14a1 1 0 100-2 1 1 0 000 2zm5-1.757l4.9-4.9a2 2 0 000-2.828L13.485 5.1a2 2 0 00-2.828 0L10 5.757v8.486zM16 18H9.071l6-6H16a2 2 0 012 2v2a2 2 0 01-2 2z" clipRule="evenodd" />
               </svg>
               Tạo Prompt vẽ Infographic
             </button>
          </div>

          {/* GENERATED PROMPT AREA */}
          {generatedPrompt && (
            <div ref={promptRef} className="mt-6 bg-gray-900 rounded-lg p-6 shadow-xl border border-gray-700 animate-fade-in">
               <div className="flex items-center justify-between mb-4">
                 <h3 className="text-white font-bold text-lg flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                    </svg>
                    Prompt vẽ Infographic (sao chép để tạo ảnh)
                 </h3>
                 <button
                    onClick={handleCopyPrompt}
                    className="px-4 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold transition-colors flex items-center gap-2"
                 >
                    {promptCopyStatus === 'copied' ? 'Đã sao chép' : 'Sao chép Prompt'}
                 </button>
               </div>
               
               <textarea
                 readOnly
                 value={generatedPrompt}
                 className="w-full h-64 bg-gray-800 text-gray-200 p-4 rounded border border-gray-600 font-mono text-sm leading-relaxed focus:outline-none focus:ring-1 focus:ring-blue-500"
               />
               
               <div className="mt-4 p-3 bg-gray-800 border border-yellow-600/30 rounded flex items-start gap-3">
                 <div className="text-yellow-400 mt-1">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                 </div>
                 <p className="text-sm text-gray-300">
                   💡 Anh/Chị có thể dán nội dung trên vào <strong>Gemini Advanced, Midjourney, hoặc DALL·E 3</strong> và <strong className="text-white">tải kèm file Logo Bảo Việt</strong> (đã upload ở Bước 1) để AI tạo ra Infographic hoàn chỉnh nhất.
                 </p>
               </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default StepResult;