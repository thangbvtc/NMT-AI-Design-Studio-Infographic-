import React, { useState, useRef, useLayoutEffect } from 'react';
import { AnalyzedContent, ContentSection } from '../types';
import { BRAND_COLORS } from '../constants';

interface StepReviewProps {
  content: AnalyzedContent;
  onConfirm: (updatedContent: AnalyzedContent) => void;
  onBack: () => void;
}

// Helper component for Auto-Expanding Textarea
const AutoTextarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = (props) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    if (textareaRef.current) {
      // Reset height to auto to correctly calculate new scrollHeight (shrink if needed)
      textareaRef.current.style.height = 'auto'; 
      // Set new height based on scrollHeight
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [props.value]);

  return (
    <textarea
      {...props}
      ref={textareaRef}
      style={{ ...props.style, overflow: 'hidden', resize: 'none' }} 
    />
  );
};

const StepReview: React.FC<StepReviewProps> = ({ content, onConfirm, onBack }) => {
  const [editableContent, setEditableContent] = useState<AnalyzedContent>(content);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditableContent({ ...editableContent, title: e.target.value });
  };

  const handleSummaryChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setEditableContent({ ...editableContent, summary: e.target.value });
  };

  const handleDisclaimerChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setEditableContent({ ...editableContent, disclaimer: e.target.value });
  };

  const handleSectionChange = (index: number, field: 'heading', value: string) => {
    const newSections = [...editableContent.sections];
    newSections[index] = { ...newSections[index], [field]: value };
    setEditableContent({ ...editableContent, sections: newSections });
  };

  const handlePointChange = (sectionIndex: number, pointIndex: number, value: string) => {
    const newSections = [...editableContent.sections];
    const newPoints = [...newSections[sectionIndex].points];
    newPoints[pointIndex] = value;
    newSections[sectionIndex] = { ...newSections[sectionIndex], points: newPoints };
    setEditableContent({ ...editableContent, sections: newSections });
  };

  // --- Add Point Functionality ---
  const handleAddPoint = (sectionIndex: number, insertAtIndex: number) => {
    const newSections = [...editableContent.sections];
    const newPoints = [...newSections[sectionIndex].points];
    // Insert empty string at the specified index + 1 (to add below)
    newPoints.splice(insertAtIndex + 1, 0, ""); 
    newSections[sectionIndex] = { ...newSections[sectionIndex], points: newPoints };
    setEditableContent({ ...editableContent, sections: newSections });
  };

  // --- Delete Point Functionality ---
  const handleDeletePoint = (sectionIndex: number, pointIndex: number) => {
    const newSections = [...editableContent.sections];
    const newPoints = [...newSections[sectionIndex].points];
    newPoints.splice(pointIndex, 1);
    newSections[sectionIndex] = { ...newSections[sectionIndex], points: newPoints };
    setEditableContent({ ...editableContent, sections: newSections });
  };

  // --- Section Delete Functionality ---
  const handleDeleteSection = (index: number) => {
    const newSections = editableContent.sections.filter((_, i) => i !== index);
    setEditableContent({ ...editableContent, sections: newSections });
  };

  // --- Drag & Drop Functionality ---
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault(); 
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === dropIndex) return;

    const newSections = [...editableContent.sections];
    const draggedItem = newSections[draggedIndex];

    newSections.splice(draggedIndex, 1);
    newSections.splice(dropIndex, 0, draggedItem);

    setEditableContent({ ...editableContent, sections: newSections });
    setDraggedIndex(null);
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2" style={{ color: BRAND_COLORS.BLUE }}>Bước 2. Rà soát và chỉnh sửa nội dung</h2>
        <p className="text-gray-600">
          Nội dung dưới đây đã được hệ thống AI phân tích và cấu trúc lại.
          Anh/Chị vui lòng rà soát, chỉnh sửa, sắp xếp hoặc xóa bớt các khối nội dung trước khi chuyển sang bước thiết kế.
        </p>
        {content.complianceWarning && (
           <div className="mt-4 p-3 bg-orange-50 border-l-4 border-orange-500 text-orange-700 text-sm">
             <strong>Lưu ý tuân thủ:</strong> {content.complianceWarning}
           </div>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-6">
        
        {/* Title */}
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Tiêu đề Infographic</label>
          <input 
            type="text" 
            value={editableContent.title}
            onChange={handleTitleChange}
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:border-transparent outline-none font-medium"
            style={{ '--tw-ring-color': BRAND_COLORS.BLUE } as React.CSSProperties}
          />
        </div>

        {/* Summary */}
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Tóm tắt nội dung</label>
          <AutoTextarea
            value={editableContent.summary}
            onChange={handleSummaryChange}
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:border-transparent outline-none"
            style={{ '--tw-ring-color': BRAND_COLORS.BLUE } as React.CSSProperties}
          />
        </div>

        {/* Sections (Draggable List) */}
        <div>
           <div className="flex justify-between items-end mb-3">
             <label className="block text-sm font-bold text-gray-700">Các phần nội dung chính</label>
             <span className="text-xs text-gray-400 italic">Kéo thả khối để sắp xếp thứ tự</span>
           </div>
           
           <div className="space-y-4">
             {editableContent.sections.map((section, sIndex) => (
               <div 
                 key={sIndex} 
                 className={`group relative p-4 bg-gray-50 rounded border transition-all duration-200 ${
                   draggedIndex === sIndex 
                     ? 'border-blue-400 opacity-50 shadow-inner bg-blue-50' 
                     : 'border-gray-200 hover:border-blue-300 hover:shadow-md'
                 }`}
                 style={{ resize: 'vertical', overflow: 'hidden' }} // Enable manual resize if needed, but overflow hidden prevents scrollbars
                 title="Kéo cạnh dưới để mở rộng vùng hiển thị nội dung (nếu cần)"
                 draggable
                 onDragStart={(e) => handleDragStart(e, sIndex)}
                 onDragOver={(e) => handleDragOver(e, sIndex)}
                 onDrop={(e) => handleDrop(e, sIndex)}
               >
                 {/* Section Header: Drag Handle - Title - Delete */}
                 <div className="flex items-start gap-3 mb-3 border-b border-gray-100 pb-2">
                    {/* Drag Handle */}
                    <div className="cursor-move text-gray-400 hover:text-gray-600 p-1 rounded hover:bg-gray-200 mt-1" title="Kéo để thay đổi thứ tự khối">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
                      </svg>
                    </div>

                    {/* Section Title Input - Auto Expanding */}
                    <AutoTextarea
                        value={section.heading}
                        onChange={(e) => handleSectionChange(sIndex, 'heading', e.target.value)}
                        className="flex-grow font-bold text-lg bg-transparent border-none focus:ring-0 outline-none text-gray-800 placeholder-gray-400 resize-none overflow-hidden"
                        placeholder="Tiêu đề mục (Ví dụ: Quyền lợi chính)"
                        rows={1}
                    />

                    {/* Delete Section Button */}
                    <button 
                      onClick={() => handleDeleteSection(sIndex)}
                      className="text-gray-400 hover:text-red-500 p-2 rounded-full hover:bg-red-50 transition-colors mt-0.5"
                      title="Xóa toàn bộ khối nội dung này"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                 </div>

                 {/* Points List - Editable Rows */}
                 <div className="pl-4 space-y-1">
                   {section.points.length > 0 ? (
                     section.points.map((point, pIndex) => (
                       <div key={pIndex} className="flex items-start group/point relative py-1">
                         {/* Bullet visual */}
                         <div className="text-gray-400 mr-3 mt-1.5 text-xs select-none">•</div>
                         
                         {/* Editable Input - Auto Expanding */}
                         <AutoTextarea 
                            value={point}
                            onChange={(e) => handlePointChange(sIndex, pIndex, e.target.value)}
                            rows={1}
                            className="flex-grow text-sm bg-transparent border-b border-transparent hover:border-gray-200 focus:border-blue-500 outline-none text-gray-700 resize-none overflow-hidden py-1 transition-colors"
                         />

                         {/* Row Actions (Visible on Hover) */}
                         <div className="flex items-center gap-1 ml-2 opacity-0 group-hover/point:opacity-100 transition-opacity absolute right-0 top-0 bottom-0 bg-white/90 backdrop-blur-sm sm:static sm:bg-transparent z-10">
                            {/* Add Point Below */}
                            <button 
                               onClick={() => handleAddPoint(sIndex, pIndex)}
                               className="p-1 text-blue-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                               title="Thêm dòng mới bên dưới"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                              </svg>
                            </button>

                            {/* Delete Point */}
                            <button 
                               onClick={() => handleDeletePoint(sIndex, pIndex)}
                               className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded"
                               title="Xóa dòng nội dung"
                            >
                               <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                               </svg>
                            </button>
                         </div>
                       </div>
                     ))
                   ) : (
                     /* Empty State for Points */
                     <div className="text-center py-2">
                       <button 
                         onClick={() => handleAddPoint(sIndex, -1)}
                         className="text-xs text-blue-500 hover:text-blue-700 hover:underline flex items-center justify-center gap-1 mx-auto"
                         title="Thêm dòng nội dung đầu tiên"
                       >
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                         </svg>
                         Thêm nội dung
                       </button>
                     </div>
                   )}
                 </div>

                 {/* Visual Resize Handle Hint */}
                 <div className="absolute bottom-0 right-0 w-3 h-3 cursor-se-resize pointer-events-none opacity-50">
                    <svg viewBox="0 0 24 24" fill="currentColor" className="text-gray-400 w-full h-full">
                       <path d="M22 22H20V20H22V22ZM22 18H20V16H22V18ZM18 22H16V20H18V22ZM6 22H4V20H6V22ZM10 22H8V20H10V22ZM14 22H12V20H14V22ZM22 14H20V12H22V14ZM22 10H20V8H22V10Z" />
                    </svg>
                 </div>
               </div>
             ))}

             {editableContent.sections.length === 0 && (
               <div className="text-center p-8 border-2 border-dashed border-gray-300 rounded text-gray-500 italic">
                 Danh sách trống. Vui lòng quay lại bước 1 nếu cần phân tích lại.
               </div>
             )}
           </div>
        </div>

        {/* Disclaimer */}
        <div className="pt-4 border-t border-gray-100">
          <label className="block text-sm font-bold text-red-600 mb-1 flex items-center">
             <span className="mr-2">⚠️</span> Khuyến cáo bắt buộc (Disclaimer)
          </label>
          <AutoTextarea 
            value={editableContent.disclaimer}
            onChange={handleDisclaimerChange}
            rows={2}
            className="w-full p-2 border border-red-200 bg-red-50 text-red-800 rounded text-xs focus:ring-1 focus:ring-red-500 outline-none"
          />
        </div>

      </div>

      <div className="flex justify-between mt-8">
        <button
          onClick={onBack}
          className="px-6 py-2 rounded text-gray-600 hover:bg-gray-100 font-medium"
        >
          Quay lại
        </button>
        <button
          onClick={() => onConfirm(editableContent)}
          className="px-8 py-3 rounded font-bold text-white shadow-lg transition-transform hover:-translate-y-1"
          style={{ backgroundColor: BRAND_COLORS.BLUE }}
        >
          Xác nhận & Chọn giao diện
        </button>
      </div>
    </div>
  );
};

export default StepReview;