import React, { useState, useEffect } from 'react';
import { generateCreativeContent } from '../services/aiService';
import { FileContext } from '../types';

interface StoryModeProps {
  files: FileContext[];
}

const StoryMode: React.FC<StoryModeProps> = ({ files }) => {
  // Persistent Story Content
  const [content, setContent] = useState(() => {
    return localStorage.getItem('omni_story_content') || '';
  });
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    localStorage.setItem('omni_story_content', content);
  }, [content]);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    try {
      const newText = await generateCreativeContent(prompt, content, files);
      const separator = content ? '\n\n---\n\n' : '';
      setContent(prev => prev + separator + newText);
      setPrompt('');
    } catch (err) {
      alert("فشل في توليد القصة.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = () => {
    localStorage.setItem('omni_story_content', content);
    alert("تم حفظ العمل بنجاح في الذاكرة المحلية!");
  };

  const handleClear = () => {
    if (window.confirm("هل أنت متأكد من مسح العمل بالكامل؟")) {
      setContent('');
      localStorage.removeItem('omni_story_content');
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-full bg-[#131129]">
      {/* Editor Area */}
      <div className="flex-1 flex flex-col h-full border-l border-omni-700 order-2 md:order-1">
        <div className="p-4 bg-omni-900 border-b border-omni-700 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <i className="fa-solid fa-feather-pointed text-omni-accent"></i>
            المؤلف الأسطوري
          </h2>
          <div className="space-x-2 space-x-reverse">
            <button 
              onClick={handleSave}
              className="text-xs bg-omni-800 hover:bg-omni-700 px-4 py-2 rounded-lg text-white transition border border-omni-700"
            >
              حفظ العمل
            </button>
            <button 
              onClick={handleClear}
              className="text-xs bg-red-900/30 hover:bg-red-900/50 text-red-400 px-4 py-2 rounded-lg transition border border-red-900/50"
            >
              مسح الكل
            </button>
          </div>
        </div>
        <textarea
          className="flex-1 w-full bg-[#0f0c29] text-gray-200 p-8 focus:outline-none resize-none font-serif text-lg leading-loose text-right"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="ستبدأ تحفتك الفنية هنا... استخدم لوحة الذكاء الاصطناعي للمساعدة في السرد أو وصف مشاهد المانهوا."
          dir="rtl"
        />
      </div>

      {/* AI Controls */}
      <div className="w-full md:w-96 bg-omni-800 flex flex-col border-r border-omni-700 shadow-2xl z-20 order-1 md:order-2">
        <div className="p-5 bg-omni-900 border-b border-omni-700">
          <h3 className="font-bold text-omni-accent text-lg">مساعد التأليف الذكي</h3>
          <p className="text-xs text-gray-400">مدعوم بقدرات Gemini 3 Pro الأدبية</p>
        </div>
        
        <div className="flex-1 p-5 overflow-y-auto space-y-6">
           <div className="bg-omni-700/30 p-4 rounded-xl border border-omni-700/50">
              <h4 className="text-sm font-bold text-gray-300 mb-2 flex items-center gap-2">
                <i className="fa-solid fa-database text-blue-400"></i> الذاكرة النشطة
              </h4>
              <p className="text-xs text-gray-500">{files.length} ملفات تم تحميلها لضمان اتساق الحبكة.</p>
           </div>
           
           <div className="space-y-3">
             <label className="text-sm font-bold text-gray-300">التوجيه / المشهد التالي</label>
             <textarea 
               value={prompt}
               onChange={(e) => setPrompt(e.target.value)}
               className="w-full h-40 bg-omni-900 border border-omni-700 rounded-xl p-4 text-sm focus:border-omni-accent focus:outline-none text-white text-right"
               placeholder="مثال: 'اصف دخول البطل إلى المدينة السيبرانية، ركز على الأضواء النيون والمطر، بأسلوب المانهوا السريع والحوار الذكي.'"
               dir="rtl"
             />
           </div>

           <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full py-4 bg-gradient-to-l from-omni-secondary to-omni-accent rounded-xl text-white font-bold shadow-lg hover:shadow-omni-accent/20 transition-all disabled:opacity-50 flex items-center justify-center gap-3 transform hover:-translate-y-1"
           >
             {isGenerating ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-wand-magic-sparkles"></i>}
             <span>كتابة المشهد</span>
           </button>
           
           <div className="text-[10px] text-gray-500 text-center leading-relaxed">
             النموذج ملم بجميع الأساليب الأدبية العالمية + أساليب المانجا والمانهوا الصينية.
           </div>
        </div>
      </div>
    </div>
  );
};

export default StoryMode;