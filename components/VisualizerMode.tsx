
import React, { useState, useRef } from 'react';
import { generateManhwaVisual } from '../services/aiService';

const VisualizerMode: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadImage, setUploadImage] = useState<string | null>(null); // Base64
  const [uploadMimeType, setUploadMimeType] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        // Split base64 header from data
        const base64Data = result.split(',')[1];
        setUploadImage(base64Data);
        setUploadMimeType(file.type);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAction = async () => {
    if (!prompt) return;
    setIsLoading(true);
    try {
      const base64Img = await generateManhwaVisual(prompt, uploadImage || undefined, uploadMimeType || undefined);
      setGeneratedImage(base64Img);
    } catch (e) {
      alert("حدث خطأ أثناء التوليد. حاول مرة أخرى.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearUpload = () => {
    setUploadImage(null);
    setUploadMimeType('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  return (
    <div className="h-full bg-[#131129] p-6 md:p-10 overflow-y-auto font-sans">
       {/* Background FX */}
       <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-pink-900/20 to-transparent pointer-events-none"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="mb-12 text-center">
          <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-purple-400 to-omni-accent inline-block pb-2 drop-shadow-2xl">
            Nano Banana Visualizer
          </h2>
          <p className="text-gray-400 mt-4 text-xl max-w-2xl mx-auto leading-relaxed">
            محرك توليد ومعالجة الصور بأسلوب المانهوا. <br/>
            <span className="text-sm text-omni-accent/70 font-mono mt-2 block">v2.5 FLASH IMAGE CORE ACTIVE</span>
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Controls - Left Side */}
          <div className="lg:col-span-5 space-y-6">
             <div className="bg-white/5 backdrop-blur-xl p-8 rounded-3xl border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.2)] relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-pink-500/10 rounded-bl-full blur-2xl pointer-events-none"></div>

                {/* Upload Area */}
                <div className="mb-8">
                   <div className="flex justify-between items-center mb-3">
                     <label className="text-sm font-bold text-pink-300 uppercase tracking-wider">صورة مرجعية (اختياري)</label>
                     {uploadImage && <span className="text-[10px] bg-green-500/20 text-green-400 px-2 py-1 rounded">تم الرفع</span>}
                   </div>
                   
                   <div 
                     className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer relative bg-black/20 group ${uploadImage ? 'border-pink-500 bg-pink-500/5' : 'border-white/10 hover:border-pink-500/50 hover:bg-black/30'}`}
                   >
                     {!uploadImage ? (
                       <div onClick={() => fileInputRef.current?.click()}>
                         <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition shadow-lg border border-white/5">
                            <i className="fa-solid fa-cloud-arrow-up text-3xl text-pink-400"></i>
                         </div>
                         <p className="text-sm text-gray-300 font-medium">اضغط لرفع صورة</p>
                         <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*"/>
                       </div>
                     ) : (
                       <div className="relative h-40 flex justify-center group-hover:opacity-90 transition">
                          <img src={`data:${uploadMimeType};base64,${uploadImage}`} alt="Source" className="h-full object-contain rounded-lg shadow-lg border border-white/10" />
                          <button onClick={handleClearUpload} className="absolute -top-3 -right-3 bg-red-500 text-white w-8 h-8 rounded-full flex items-center justify-center shadow-lg hover:bg-red-600 transition">
                            <i className="fa-solid fa-times"></i>
                          </button>
                       </div>
                     )}
                   </div>
                </div>

                {/* Prompt Area */}
                <div className="mb-8">
                   <label className="block text-sm font-bold text-omni-accent mb-3 uppercase tracking-wider">
                     {uploadImage ? "أوامر التعديل" : "وصف المشهد"}
                   </label>
                   <textarea
                     value={prompt}
                     onChange={(e) => setPrompt(e.target.value)}
                     placeholder={uploadImage ? "أضف قبعة، غير لون السماء..." : "رجل آلي يعزف الكمان في الفضاء..."}
                     className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-white focus:border-pink-500 focus:bg-black/60 focus:outline-none h-32 text-right text-lg shadow-inner resize-none transition-all"
                     dir="rtl"
                   />
                </div>

                <button
                  onClick={handleAction}
                  disabled={isLoading || !prompt}
                  className="w-full py-4 bg-gradient-to-r from-pink-600 to-purple-600 rounded-xl text-white font-bold text-lg shadow-lg hover:shadow-pink-500/40 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden group"
                >
                   <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500 skew-x-12"></div>
                   {isLoading ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-wand-magic-sparkles"></i>}
                   <span>{uploadImage ? "تنفيذ التعديل" : "تخيل المشهد"}</span>
                </button>
             </div>
          </div>

          {/* Result Area - Right Side */}
          <div className="lg:col-span-7">
             <div className="h-full bg-[#0f0c29]/50 backdrop-blur-md rounded-3xl border border-white/10 shadow-2xl flex items-center justify-center relative overflow-hidden min-h-[600px]">
                {/* Grid BG */}
                <div className="absolute inset-0 opacity-10" style={{backgroundImage: 'linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)', backgroundSize: '40px 40px'}}></div>

                {generatedImage ? (
                   <div className="relative w-full h-full p-4 flex items-center justify-center animate-in fade-in zoom-in duration-500">
                      <img src={`data:image/png;base64,${generatedImage}`} alt="Generated" className="max-w-full max-h-full object-contain rounded-xl shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-white/10" />
                      <a 
                        href={`data:image/png;base64,${generatedImage}`} 
                        download={`omni-visual-${Date.now()}.png`}
                        className="absolute bottom-8 right-8 bg-black/80 hover:bg-black text-white px-6 py-3 rounded-full backdrop-blur text-sm flex items-center gap-2 transition shadow-lg border border-white/20"
                      >
                        <i className="fa-solid fa-download"></i> تحميل
                      </a>
                   </div>
                ) : (
                  <div className="text-center p-8 relative z-10">
                     {isLoading ? (
                       <div className="flex flex-col items-center">
                          <div className="w-32 h-32 relative mb-8">
                             <div className="absolute inset-0 border-t-4 border-pink-500 rounded-full animate-spin"></div>
                             <div className="absolute inset-2 border-r-4 border-purple-500 rounded-full animate-spin-slow"></div>
                             <div className="absolute inset-0 flex items-center justify-center">
                                <i className="fa-solid fa-eye text-3xl text-white/50"></i>
                             </div>
                          </div>
                          <p className="text-2xl font-bold text-white animate-pulse">جارِ المعالجة البصرية...</p>
                          <p className="text-pink-400 font-mono mt-2">Gemini Visual Cortex</p>
                       </div>
                     ) : (
                       <div className="opacity-40 flex flex-col items-center">
                         <div className="w-32 h-32 bg-white/5 rounded-full flex items-center justify-center mb-6 border border-white/10">
                           <i className="fa-regular fa-image text-5xl"></i>
                         </div>
                         <p className="text-2xl font-medium">المساحة الفنية</p>
                         <p className="mt-2">بانتظار إبداعك</p>
                       </div>
                     )}
                  </div>
                )}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VisualizerMode;
