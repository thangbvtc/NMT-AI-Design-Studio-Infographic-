import React, { useState, useRef } from 'react';
import { STYLES, FORMATS, BRAND_COLORS } from '../constants';
import { InfographicFormat, InfographicStyle, ContactInfo, FooterConfig } from '../types';

interface StepStyleProps {
  onGenerate: (style: InfographicStyle, format: InfographicFormat, footerConfig: FooterConfig, referenceFile?: { mimeType: string, data: string }) => void;
  onBack: () => void;
  isGenerating: boolean;
}

// Vietnamese Mappings for UI Display
const STYLE_LABELS: Record<string, string> = {
  [InfographicStyle.STATISTICAL]: 'Dạng Thống kê',
  [InfographicStyle.INFORMATIONAL]: 'Dạng Thông tin',
  [InfographicStyle.TIMELINE]: 'Dạng Dòng thời gian',
  [InfographicStyle.PROCESS]: 'Dạng Quy trình',
  [InfographicStyle.COMPARISON]: 'Dạng So sánh',
  [InfographicStyle.HIERARCHICAL]: 'Dạng Phân cấp',
  [InfographicStyle.GEOGRAPHIC]: 'Dạng Địa lý',
  [InfographicStyle.LIST]: 'Dạng Danh sách',
  [InfographicStyle.MINIMALIST]: 'Phong cách Tối giản',
  [InfographicStyle.MICRO]: 'Infographic ngắn (dạng dọc, mạng xã hội)',
  [InfographicStyle.INTERACTIVE]: 'Dạng Tương tác',
  [InfographicStyle.AI_ASSISTED]: 'Bố cục AI đề xuất',
  [InfographicStyle.CUSTOM_UPLOAD]: 'Sử dụng mẫu thiết kế tải lên',
};

const FORMAT_LABELS: Record<string, string> = {
  [InfographicFormat.VERTICAL]: 'Dạng dọc 1080x1920 (Infographic ngắn – ưu tiên hiển thị trên điện thoại)',
  [InfographicFormat.SQUARE]: 'Dạng vuông 1080x1080',
  [InfographicFormat.HORIZONTAL]: 'Dạng ngang 1920x1080 (Slide thuyết trình)',
  [InfographicFormat.A4]: 'Khổ A4 dọc (Tài liệu đào tạo / văn bản)',
};

const StepStyle: React.FC<StepStyleProps> = ({ onGenerate, onBack, isGenerating }) => {
  const [selectedStyle, setSelectedStyle] = useState<InfographicStyle>(STYLES[0]);
  const [selectedFormat, setSelectedFormat] = useState<InfographicFormat>(InfographicFormat.VERTICAL);
  
  // Footer Config State
  const [showDisclaimer, setShowDisclaimer] = useState(true);
  const [showContact, setShowContact] = useState(false);
  const [contactInfo, setContactInfo] = useState<ContactInfo>({
    name: '',
    phone: '',
    email: '',
    unit: ''
  });
  const [errors, setErrors] = useState<{name?: string, phone?: string}>({});

  // Reference Upload State
  const [referenceFile, setReferenceFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleContactChange = (field: keyof ContactInfo, value: string) => {
    setContactInfo(prev => ({ ...prev, [field]: value }));
    if (errors[field as keyof typeof errors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'];
      // Accept Images, PDF
      if (!validTypes.some(type => file.type.includes('image') || file.type === 'application/pdf')) {
        alert('Vui lòng tải lên file Ảnh (PNG, JPG) hoặc PDF.');
        return;
      }
      setReferenceFile(file);
    }
  };

  const handleContinue = () => {
    // 1. Validate Contact Info
    const newErrors: {name?: string, phone?: string} = {};
    let isValid = true;

    if (showContact) {
      if (!contactInfo.name.trim()) {
        newErrors.name = 'Vui lòng nhập Họ và tên chuyên gia.';
        isValid = false;
      }
      if (!contactInfo.phone.trim()) {
        newErrors.phone = 'Vui lòng nhập Số điện thoại liên hệ.';
        isValid = false;
      }
    }

    // 2. Validate Reference File for Custom Upload
    if (selectedStyle === InfographicStyle.CUSTOM_UPLOAD && !referenceFile) {
      alert('Vui lòng tải lên mẫu thiết kế để tiếp tục.');
      // Scroll to upload section
      document.getElementById('upload-section')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    if (!isValid) {
      setErrors(newErrors);
      document.getElementById('contact-section')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    // Prepare Payload
    const footerConfig = {
      showDisclaimer,
      showContact,
      contactInfo: showContact ? contactInfo : undefined
    };

    if (selectedStyle === InfographicStyle.CUSTOM_UPLOAD && referenceFile) {
       const reader = new FileReader();
       reader.onload = () => {
         const base64String = (reader.result as string).split(',')[1];
         const fileData = {
           mimeType: referenceFile.type,
           data: base64String,
         };
         onGenerate(selectedStyle, selectedFormat, footerConfig, fileData);
       };
       reader.readAsDataURL(referenceFile);
    } else {
       onGenerate(selectedStyle, selectedFormat, footerConfig);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 pb-20">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-2" style={{ color: BRAND_COLORS.BLUE }}>
          Bước 3. Cấu hình thiết kế Infographic
        </h1>
        <p className="text-gray-600">
          Anh/Chị lựa chọn kiểu infographic, định dạng hiển thị và các tùy chọn nội dung bổ sung.
        </p>
      </div>

      <div className="space-y-8">
        
        {/* SECTION 1: Style Selection */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-bold text-gray-800 mb-4 pb-2 border-b flex items-center gap-2">
            <span className="bg-blue-100 text-blue-800 w-6 h-6 rounded-full flex items-center justify-center text-xs">1</span>
            Chọn kiểu Infographic
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
             {/* Standard Styles */}
             {STYLES.filter(s => s !== InfographicStyle.CUSTOM_UPLOAD).map((style) => (
                <button
                  key={style}
                  onClick={() => setSelectedStyle(style)}
                  disabled={selectedStyle === InfographicStyle.CUSTOM_UPLOAD}
                  className={`p-3 rounded text-sm font-medium text-left border transition-all ${
                    selectedStyle === style 
                      ? 'border-transparent ring-2 ring-offset-1 bg-blue-50 text-blue-800 shadow-sm' 
                      : selectedStyle === InfographicStyle.CUSTOM_UPLOAD
                        ? 'opacity-40 cursor-not-allowed border-gray-100 bg-gray-50'
                        : 'border-gray-200 hover:border-blue-300 text-gray-600 hover:bg-gray-50'
                  }`}
                  style={selectedStyle === style ? { '--tw-ring-color': BRAND_COLORS.BLUE } as React.CSSProperties : {}}
                >
                  {STYLE_LABELS[style]}
                </button>
             ))}

             {/* Custom Upload Option */}
             <button
               onClick={() => setSelectedStyle(InfographicStyle.CUSTOM_UPLOAD)}
               className={`p-3 rounded text-sm font-bold text-left border-2 border-dashed transition-all md:col-span-1 lg:col-span-1 flex items-center gap-2 ${
                 selectedStyle === InfographicStyle.CUSTOM_UPLOAD
                   ? 'border-blue-500 bg-blue-50 text-blue-800 shadow-sm'
                   : 'border-gray-300 text-gray-500 hover:border-blue-400 hover:text-blue-600'
               }`}
             >
               <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                 <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
               </svg>
               {STYLE_LABELS[InfographicStyle.CUSTOM_UPLOAD]}
             </button>
          </div>
          
          {/* UPLOAD AREA (Only visible if Custom Upload is selected) */}
          {selectedStyle === InfographicStyle.CUSTOM_UPLOAD && (
             <div id="upload-section" className="mt-6 p-6 bg-blue-50/50 border border-blue-100 rounded-lg animate-fade-in">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="text-md font-bold text-blue-900">Tải lên mẫu thiết kế (Reference)</h4>
                    <p className="text-sm text-blue-800 mt-1 max-w-2xl">
                      Hệ thống AI sẽ phân tích bố cục, cách chia khối và phong cách của mẫu này để áp dụng cho nội dung của Anh/Chị, 
                      đồng thời <strong>tự động điều chỉnh theo màu sắc và nhận diện thương hiệu Bảo Việt.</strong>
                    </p>
                  </div>
                  <button 
                    onClick={() => {
                      setSelectedStyle(STYLES[0]);
                      setReferenceFile(null);
                    }}
                    className="text-xs text-gray-500 hover:text-red-500 underline"
                  >
                    Hủy & chọn mẫu có sẵn
                  </button>
                </div>

                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-blue-300 rounded-lg bg-white p-8 text-center cursor-pointer hover:bg-blue-50 transition-colors"
                >
                  <input 
                    type="file" 
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/png, image/jpeg, application/pdf"
                    onChange={handleFileChange}
                  />
                  
                  {!referenceFile ? (
                    <>
                      <div className="mx-auto h-12 w-12 text-blue-300 mb-2">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <span className="block text-sm font-medium text-blue-900">
                        Nhấn để tải ảnh mẫu (JPG, PNG) hoặc PDF
                      </span>
                    </>
                  ) : (
                    <div className="flex items-center justify-center gap-3">
                       <span className="text-green-600 font-bold text-sm flex items-center gap-1">
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                           <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                         </svg>
                         Đã tải lên: {referenceFile.name}
                       </span>
                       <button 
                         onClick={(e) => { e.stopPropagation(); setReferenceFile(null); }}
                         className="text-xs text-red-500 underline"
                       >
                         Thay đổi
                       </button>
                    </div>
                  )}
                </div>
             </div>
          )}
        </div>

        {/* SECTION 2: Format Selection */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-800 mb-4 pb-2 border-b flex items-center gap-2">
              <span className="bg-yellow-100 text-yellow-800 w-6 h-6 rounded-full flex items-center justify-center text-xs">2</span>
              Chọn định dạng xuất
            </h3>
            <div className="space-y-3 mb-4">
               {FORMATS.map((format) => (
                 <label 
                   key={format}
                   className={`flex items-start p-3 rounded border cursor-pointer transition-all ${
                     selectedFormat === format 
                       ? 'bg-yellow-50 border-yellow-400 shadow-sm' 
                       : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                   }`}
                 >
                   <div className="flex items-center h-5">
                     <input 
                       type="radio" 
                       name="format" 
                       value={format}
                       checked={selectedFormat === format}
                       onChange={() => setSelectedFormat(format)}
                       className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                       style={{ color: BRAND_COLORS.BLUE }}
                     />
                   </div>
                   <div className="ml-3 text-sm">
                     <span className={`font-medium ${selectedFormat === format ? 'text-gray-900' : 'text-gray-700'}`}>
                       {FORMAT_LABELS[format] || format}
                     </span>
                   </div>
                 </label>
               ))}
            </div>
        </div>

        {/* SECTION 3: Content Options */}
        <div id="content-options" className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
           <h3 className="text-lg font-bold text-gray-800 mb-6 pb-2 border-b flex items-center gap-2">
              <span className="bg-gray-100 text-gray-800 w-6 h-6 rounded-full flex items-center justify-center text-xs">3</span>
              Tùy chọn nội dung hiển thị
           </h3>

           <div className="space-y-6">
              {/* Disclaimer Toggle */}
              <div className="flex items-start gap-4">
                <div className="flex items-center h-5 mt-1">
                  <input
                    id="disclaimer-toggle"
                    type="checkbox"
                    checked={showDisclaimer}
                    onChange={(e) => setShowDisclaimer(e.target.checked)}
                    className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    style={{ color: BRAND_COLORS.BLUE }}
                  />
                </div>
                <div>
                  <label htmlFor="disclaimer-toggle" className="font-bold text-gray-900 block">
                    Disclaimer (Tuyên bố miễn trừ trách nhiệm)
                  </label>
                  <p className="text-sm text-gray-500 mt-1">
                    Dùng để nhấn mạnh nội dung infographic chỉ mang tính tham khảo/tóm tắt và người đọc cần tham khảo quy tắc/điều khoản chính thức.
                  </p>
                  {showDisclaimer && (
                     <p className="text-xs text-blue-600 mt-1 italic">
                       (Đã chọn bật: Disclaimer sẽ hiển thị ở cuối Infographic)
                     </p>
                  )}
                </div>
              </div>

              <hr className="border-gray-100" />

              {/* Contact Info Toggle */}
              <div id="contact-section">
                <div className="flex items-start gap-4 mb-4">
                  <div className="flex items-center h-5 mt-1">
                    <input
                      id="contact-toggle"
                      type="checkbox"
                      checked={showContact}
                      onChange={(e) => setShowContact(e.target.checked)}
                      className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      style={{ color: BRAND_COLORS.BLUE }}
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-toggle" className="font-bold text-gray-900 block">
                      Thông tin liên hệ
                    </label>
                    <p className="text-sm text-gray-500 mt-1">
                      Dùng để học viên/nhân viên điền thông tin liên hệ nhằm gắn vào cuối infographic (tùy chọn).
                    </p>
                  </div>
                </div>

                {/* Contact Form */}
                {showContact && (
                  <div className="ml-9 bg-gray-50 p-5 rounded-lg border border-gray-200 animate-fade-in">
                    <h4 className="text-sm font-bold text-gray-700 uppercase mb-3">Nhập thông tin chuyên gia tư vấn</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      {/* Name */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          Chuyên gia tư vấn (Họ và tên) <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={contactInfo.name}
                          onChange={(e) => handleContactChange('name', e.target.value)}
                          placeholder="Nguyễn Văn A"
                          className={`w-full p-2 text-sm border rounded focus:outline-none focus:ring-1 ${errors.name ? 'border-red-500 ring-red-200' : 'border-gray-300 focus:border-blue-500'}`}
                        />
                        {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                      </div>

                      {/* Phone */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          Số điện thoại <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={contactInfo.phone}
                          onChange={(e) => handleContactChange('phone', e.target.value)}
                          placeholder="09xxx..."
                          className={`w-full p-2 text-sm border rounded focus:outline-none focus:ring-1 ${errors.phone ? 'border-red-500 ring-red-200' : 'border-gray-300 focus:border-blue-500'}`}
                        />
                        {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                      </div>

                      {/* Email */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">Email</label>
                        <input
                          type="email"
                          value={contactInfo.email}
                          onChange={(e) => handleContactChange('email', e.target.value)}
                          placeholder="a.nguyen@baoviet.com.vn"
                          className="w-full p-2 text-sm border border-gray-300 rounded focus:border-blue-500 focus:outline-none"
                        />
                      </div>

                      {/* Unit */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">Đơn vị / Phòng</label>
                        <input
                          type="text"
                          value={contactInfo.unit}
                          onChange={(e) => handleContactChange('unit', e.target.value)}
                          placeholder="Phòng KD..."
                          className="w-full p-2 text-sm border border-gray-300 rounded focus:border-blue-500 focus:outline-none"
                        />
                      </div>

                    </div>
                  </div>
                )}
              </div>
           </div>
        </div>

      </div>

      <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
        <button
          onClick={onBack}
          disabled={isGenerating}
          className="px-6 py-2 rounded text-gray-600 hover:bg-gray-100 font-medium transition-colors"
        >
          Quay lại
        </button>
        <button
          onClick={handleContinue}
          disabled={isGenerating}
          className="px-8 py-3 rounded font-bold text-white shadow-lg transition-all active:scale-95 flex items-center gap-2 hover:-translate-y-1"
          style={{ backgroundColor: BRAND_COLORS.BLUE }}
        >
          {isGenerating ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Đang tạo đặc tả...
            </>
          ) : (
            'Tiếp tục tạo đặc tả thiết kế'
          )}
        </button>
      </div>
    </div>
  );
};

export default StepStyle;