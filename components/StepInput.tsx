import React, { useState, useRef } from 'react';
import { BRAND_COLORS } from '../constants';
import { AnalyzeInput } from '../services/geminiService';

interface StepInputProps {
  onAnalyze: (input: AnalyzeInput) => void;
  isAnalyzing: boolean;
}

const StepInput: React.FC<StepInputProps> = ({ onAnalyze, isAnalyzing }) => {
  const [text, setText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const supportedTypes = ['application/pdf', 'text/plain'];
      if (!supportedTypes.includes(file.type)) {
        alert('Hệ thống chỉ hỗ trợ định dạng PDF và Text (.txt).');
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Action for Text Card
  const handleAnalyzeText = () => {
    if (!text.trim()) {
      alert("Vui lòng nhập nội dung cần phân tích.");
      return;
    }
    onAnalyze({ text });
  };

  // Action for File Card
  const handleAnalyzeFile = () => {
    if (!selectedFile) {
      alert("Vui lòng chọn tài liệu để tải lên.");
      return;
    }
    // Convert file to base64
    const reader = new FileReader();
    reader.onload = () => {
      const base64String = (reader.result as string).split(',')[1];
      const fileData = {
        mimeType: selectedFile.type,
        data: base64String,
      };
      onAnalyze({ fileData, text: '' }); // Priority to file
    };
    reader.readAsDataURL(selectedFile);
  };

  return (
    <div className="min-h-screen bg-[#F3F8FF] pb-20">
      
      {/* 1. HERO HEADER (Portal Style) */}
      <div 
        className="w-full py-16 px-4 text-center relative overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${BRAND_COLORS.BLUE} 0%, #1a5c99 100%)` }}
      >
        {/* Background Pattern Overlay (Optional for texture) */}
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        
        <div className="relative z-10 max-w-5xl mx-auto text-white">
          <h1 className="text-3xl md:text-5xl font-bold mb-3 tracking-tight">
            NMT AI Design Studio <span className="block md:inline font-light opacity-90 text-2xl md:text-4xl">– BaoViet Infographic</span>
          </h1>
          <p className="text-lg md:text-xl font-medium text-blue-100 mb-6 max-w-4xl mx-auto leading-relaxed">
            Tạo infographic sản phẩm, quy tắc và quy trình bảo hiểm theo chuẩn nhận diện Bảo Việt, ứng dụng AI trong phân tích nội dung và thiết kế trực quan.
          </p>
          <div className="inline-block bg-white/10 backdrop-blur-sm rounded-full px-6 py-2 border border-white/20">
            <p className="text-sm md:text-base text-white/90">
              Dán nội dung hoặc tải tài liệu lên – AI sẽ phân tích, tóm tắt và đề xuất kiểu infographic phù hợp.
            </p>
          </div>
        </div>
      </div>

      {/* 2. MAIN CONTENT (Cards) */}
      <div className="max-w-6xl mx-auto px-4 -mt-10 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* CARD 1: PASTE CONTENT */}
          <div className="bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden flex flex-col border border-blue-50">
            {/* Card Header */}
            <div className="p-6 border-b border-gray-100 flex items-center gap-4 bg-white">
              <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 bg-blue-50 text-[#2A79C0]">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-800">Dán nội dung</h2>
                <p className="text-xs text-gray-500">Dữ liệu thô từ văn bản, email, web...</p>
              </div>
            </div>

            {/* Card Body */}
            <div className="p-6 flex-grow flex flex-col bg-gray-50/30">
              <textarea
                className="w-full h-48 p-4 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:border-transparent resize-none text-gray-700 text-sm leading-relaxed shadow-inner"
                style={{ '--tw-ring-color': BRAND_COLORS.BLUE } as React.CSSProperties}
                placeholder="Ví dụ: Bảo hiểm An Gia Tài Lộc mang đến quyền lợi toàn diện..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                disabled={isAnalyzing}
              />
              
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="text-xs text-gray-400 bg-white px-2 py-1 rounded border border-gray-100">Quy trình bồi thường</span>
                <span className="text-xs text-gray-400 bg-white px-2 py-1 rounded border border-gray-100">Quyền lợi sản phẩm</span>
                <span className="text-xs text-gray-400 bg-white px-2 py-1 rounded border border-gray-100">Điều khoản loại trừ</span>
              </div>
            </div>

            {/* Card Footer */}
            <div className="p-6 bg-white border-t border-gray-100 text-center">
              <button
                onClick={handleAnalyzeText}
                disabled={isAnalyzing || !text.trim()}
                className="w-full py-3.5 px-6 rounded-lg font-bold text-white shadow-md hover:shadow-lg transform transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
                style={{ backgroundColor: BRAND_COLORS.GOLD }}
              >
                {isAnalyzing && text.trim() ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Đang phân tích...
                  </span>
                ) : (
                  "Phân tích nội dung"
                )}
              </button>
            </div>
          </div>

          {/* CARD 2: UPLOAD FILE */}
          <div className="bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden flex flex-col border border-blue-50">
             {/* Card Header */}
             <div className="p-6 border-b border-gray-100 flex items-center gap-4 bg-white">
              <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 bg-yellow-50" style={{ color: BRAND_COLORS.GOLD }}>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-800">Tải tài liệu</h2>
                <p className="text-xs text-gray-500">File tài liệu có sẵn (.pdf, .txt)</p>
              </div>
            </div>

            {/* Card Body */}
            <div className="p-6 flex-grow bg-gray-50/30 flex flex-col">
              <input 
                type="file" 
                ref={fileInputRef}
                className="hidden"
                accept=".pdf,.txt"
                onChange={handleFileChange}
                disabled={isAnalyzing}
              />

              {!selectedFile ? (
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-grow flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl bg-white hover:bg-blue-50 hover:border-blue-300 transition-all cursor-pointer p-8 group min-h-[192px]"
                >
                   <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-sm">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-400 group-hover:text-blue-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                   </div>
                   <p className="text-blue-900 font-bold text-lg mb-1">Nhấn để tải lên</p>
                   <p className="text-sm text-gray-500">Hỗ trợ: PDF (.pdf), Text (.txt)</p>
                   <p className="text-xs text-orange-500 mt-3 italic bg-orange-50 px-2 py-1 rounded">
                     Gợi ý: Vui lòng chuyển Word/PPT sang PDF
                   </p>
                </div>
              ) : (
                <div className="flex-grow flex flex-col items-center justify-center border-2 border-blue-200 bg-blue-50 rounded-xl p-8 relative">
                   <button 
                      type="button"
                      onClick={(e) => { e.stopPropagation(); handleRemoveFile(); }}
                      className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors"
                      title="Gỡ bỏ file"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </button>
                    
                    <div className="w-16 h-16 bg-white rounded-lg shadow flex items-center justify-center text-red-500 mb-4">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <p className="font-bold text-gray-800 text-lg text-center break-all px-4">{selectedFile.name}</p>
                    <p className="text-sm text-gray-500 mt-1">{(selectedFile.size / 1024).toFixed(1)} KB</p>
                    <p className="text-green-600 font-bold text-sm mt-3 flex items-center gap-1">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      Đã tải lên thành công
                    </p>
                </div>
              )}
            </div>

            {/* Card Footer */}
            <div className="p-6 bg-white border-t border-gray-100 text-center">
              <button
                onClick={handleAnalyzeFile}
                disabled={isAnalyzing || !selectedFile}
                className="w-full py-3.5 px-6 rounded-lg font-bold text-white shadow-md hover:shadow-lg transform transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
                style={{ backgroundColor: BRAND_COLORS.GOLD }}
              >
                {isAnalyzing && selectedFile ? (
                  <span className="flex items-center justify-center gap-2">
                     <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Đang xử lý tài liệu...
                  </span>
                ) : (
                  "Phân tích tài liệu"
                )}
              </button>
            </div>
          </div>

        </div>

        {/* 3. INFO STRIP: "AI SẼ THỰC HIỆN GÌ?" */}
        <div className="mt-12 bg-white rounded-xl shadow-sm border border-blue-100 p-6 flex flex-col md:flex-row items-center justify-between gap-6">
           <div className="flex items-center gap-3 md:border-r md:border-gray-100 md:pr-6 md:w-1/4">
             <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
             </div>
             <div>
               <h3 className="font-bold text-gray-800 text-sm">Sau bước này</h3>
               <p className="text-xs text-gray-500">AI sẽ tự động thực hiện</p>
             </div>
           </div>

           <div className="flex-grow grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex items-center gap-3">
                 <span className="text-blue-200 font-bold text-3xl">1</span>
                 <p className="text-sm font-medium text-gray-700">Phân tích & tóm tắt nội dung chính</p>
              </div>
              <div className="flex items-center gap-3">
                 <span className="text-blue-200 font-bold text-3xl">2</span>
                 <p className="text-sm font-medium text-gray-700">Chuẩn hóa ngôn ngữ bảo hiểm</p>
              </div>
              <div className="flex items-center gap-3">
                 <span className="text-blue-200 font-bold text-3xl">3</span>
                 <p className="text-sm font-medium text-gray-700">Đề xuất kiểu infographic phù hợp</p>
              </div>
           </div>
        </div>
      </div>

    </div>
  );
};

export default StepInput;