import React, { useState } from 'react';
import { AppStep, AnalyzedContent, InfographicStyle, InfographicFormat, DesignSpec, FooterConfig } from './types';
import Header from './components/Header';
import StepInput from './components/StepInput';
import StepReview from './components/StepReview';
import StepStyle from './components/StepStyle';
import StepResult from './components/StepResult';
import { analyzeContent, generateDesignSpec, AnalyzeInput } from './services/geminiService';

const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<AppStep>(AppStep.INPUT_CONTENT);
  const [isLoading, setIsLoading] = useState(false);
  
  // Data State
  const [analyzedContent, setAnalyzedContent] = useState<AnalyzedContent | null>(null);
  const [generatedSpec, setGeneratedSpec] = useState<DesignSpec | null>(null);

  // Handlers
  const handleAnalyze = async (input: AnalyzeInput) => {
    try {
      setIsLoading(true);
      const result = await analyzeContent(input);
      setAnalyzedContent(result);
      setCurrentStep(AppStep.REVIEW_STRUCTURE);
    } catch (error: any) {
      console.error("Analysis Failed", error);
      alert(`Không thể phân tích nội dung. Chi tiết lỗi: ${error.message || "Lỗi không xác định"}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReviewConfirm = (content: AnalyzedContent) => {
    setAnalyzedContent(content);
    setCurrentStep(AppStep.SELECT_STYLE);
  };

  const handleGenerateSpec = async (style: InfographicStyle, format: InfographicFormat, footerConfig: FooterConfig, referenceFileData?: { mimeType: string, data: string }) => {
    if (!analyzedContent) return;
    try {
      setIsLoading(true);
      const spec = await generateDesignSpec(analyzedContent, style, format, footerConfig, referenceFileData);
      setGeneratedSpec(spec);
      setCurrentStep(AppStep.VIEW_SPEC);
    } catch (error: any) {
      console.error("Spec Generation Failed", error);
      alert(`Không thể tạo cấu hình thiết kế. Vui lòng thử lại. Lỗi: ${error.message || "Unknown error"}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestart = () => {
    setAnalyzedContent(null);
    setGeneratedSpec(null);
    setCurrentStep(AppStep.INPUT_CONTENT);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      
      <main className="flex-grow">
        {currentStep === AppStep.INPUT_CONTENT && (
          <StepInput onAnalyze={handleAnalyze} isAnalyzing={isLoading} />
        )}
        
        {currentStep === AppStep.REVIEW_STRUCTURE && analyzedContent && (
          <StepReview 
            content={analyzedContent} 
            onConfirm={handleReviewConfirm} 
            onBack={() => setCurrentStep(AppStep.INPUT_CONTENT)}
          />
        )}

        {currentStep === AppStep.SELECT_STYLE && (
          <StepStyle 
            onGenerate={handleGenerateSpec}
            onBack={() => setCurrentStep(AppStep.REVIEW_STRUCTURE)}
            isGenerating={isLoading}
          />
        )}

        {currentStep === AppStep.VIEW_SPEC && analyzedContent && generatedSpec && (
          <StepResult 
            spec={generatedSpec} 
            content={analyzedContent}
            onRestart={handleRestart}
          />
        )}
      </main>

      <footer className="bg-gray-100 border-t border-gray-200 py-6 mt-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-500 text-xs">
          <p>&copy; {new Date().getFullYear()} Bao Viet Insurance. All Rights Reserved.</p>
          <p className="mt-1">Internal Tool. Confidential Information.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;