import React, { useState } from 'react';
import { generateSuperEntityResponse } from '../services/aiService';
import { FileContext } from '../types';

interface StoryModeProps {
  files: FileContext[];
  content: string;
  setContent: React.Dispatch<React.SetStateAction<string>>;
}

const StoryMode: React.FC<StoryModeProps> = ({ files, content, setContent }) => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    try {
      const newText = await generateSuperEntityResponse(prompt, content, [], files);
      const separator = content ? '\n\n' : '';
      setContent(prev => prev + separator + newText);
      setPrompt('');
    } catch (err) {
      alert("فشل في توليد القصة.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleClear = () => {
    if (window.confirm("هل أنت متأكد من مسح العمل بالكامل؟")) {
      setContent('');
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-full bg-[#131129] font-sans">
      {/* Editor Area */}
      <div className="flex-1 flex flex-col h-full order-2 md:order-1 relative">
        <div className="p-5 border-b border-white/5 flex justify-between items-center bg-white/5 backdrop-blur-sm">
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <i className="fa-solid fa-feather-pointed text-omni-accent"></i>
            المحرر الإبداعي
          </h2>
          <button 
            onClick={handleClear}
            className="text-xs bg-red-500/10 hover:bg-red-500/20 text-red-400 px-4 py-2 rounded-lg transition border border-red-500/20"
          >
            مسح الصفحة
          </button>
        </div>
        <textarea
          className="flex-1 w-full bg-[#0f0c29] text-gray-100 p-8 focus:outline-none resize-none font-serif text-xl leading-10 text-right custom-scrollbar placeholder-gray-700"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="ابدأ كتابة تحفتك الأدبية هنا..."
          dir="rtl"
        />
      </div>

      {/* AI Controls */}
      <div className="w-full md:w-[400px] bg-[#0f0c29]/95 border-r border-white/5 flex flex-col shadow-2xl z-20 order-1 md:order-2 backdrop-blur-xl">
        <div className="p-6 border-b border-white/5">
          <h3 className="font-black text-white text-lg mb-1">مساعد التأليف</h3>
          <p className="text-xs text-gray-500">Gemini 3 Pro Creative Engine</p>
        </div>
        
        <div className="flex-1 p-6 overflow-y-auto space-y-8">
           <div className="bg-blue-500/5 p-5 rounded-2xl border border-blue-500/20">
              <h4 className="text-sm font-bold text-blue-300 mb-2 flex items-center gap-2">
                <i className="fa-solid fa-link"></i> سياق الذاكرة
              </h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                يتم استخدام <span className="text-white font-bold">{files.length}</span> ملفات لضمان استمرارية الحبكة وتفاصيل الشخصيات.
              </p>
           </div>
           
           <div className="space-y-4">
             <label className="text-sm font-bold text-gray-300 flex items-center gap-2">
               <i className="fa-solid fa-wand-sparkles text-omni-accent"></i>
               توجيه الذكاء الاصطناعي
             </label>
             <textarea 
               value={prompt}
               onChange={(e) => setPrompt(e.target.value)}
               className="w-full h-48 bg-black/30 border border-white/10 rounded-xl p-4 text-sm focus:border-omni-accent focus:bg-black/50 focus:outline-none text-white text-right resize-none transition-colors"
               placeholder="اكتب هنا ماذا تريد أن يحدث تالياً.. مثال: 'اكتب حواراً مشحوناً بالعاطفة بين البطل وعدوه في المطر..'"
               dir="rtl"
             />
             
             <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full py-4 bg-gradient-to-r from-omni-secondary to-omni-accent rounded-xl text-white font-bold shadow-[0_0_20px_rgba(0,210,255,0.3)] hover:shadow-[0_0_30px_rgba(0,210,255,0.5)] transition-all disabled:opacity-50 flex items-center justify-center gap-3 hover:scale-[1.02]"
             >
               {isGenerating ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-pen-nib"></i>}
               <span>توليد النص</span>
             </button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default StoryMode;