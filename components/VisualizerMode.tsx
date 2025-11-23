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
    <div className="h-full bg-[#131129] p-6 overflow-y-auto">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10 text-center">
          <h2 className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-l from-pink-400 via-purple-400 to-omni-accent inline-block pb-2">
            محول المانهوا (Nano Banana)
          </h2>
          <p className="text-gray-400 mt-2 text-lg">حول نصوصك إلى لوحات مانهوا فنية أو قم بتعديل الصور بالأوامر النصية.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Controls */}
          <div className="bg-omni-800 p-8 rounded-3xl border border-omni-700 shadow-2xl relative overflow-hidden group">
             <div className="absolute top-0 right-0 w-32 h-32 bg-pink-500/10 rounded-bl-full pointer-events-none"></div>
             
             {/* Upload Section */}
             <div className="mb-8">
                <label className="block text-md font-bold text-gray-300 mb-3">
                  صورة مرجعية / للتعديل (اختياري)
                </label>
                <div className="border-2 border-dashed border-omni-700 rounded-2xl p-6 text-center hover:bg-omni-900/50 hover:border-pink-500/50 transition cursor-pointer relative bg-omni-900/30">
                  {!uploadImage ? (
                    <>
                      <div className="w-16 h-16 bg-omni-800 rounded-full flex items-center justify-center mx-auto mb-3">
                         <i className="fa-solid fa-cloud-arrow-up text-3xl text-pink-400"></i>
                      </div>
                      <p className="text-sm text-gray-400 font-medium">اضغط لرفع صورة للتعديل عليها</p>
                      <input 
                        type="file" 
                        ref={fileInputRef}
                        onChange={handleFileChange} 
                        className="absolute inset-0 opacity-0 cursor-pointer" 
                        accept="image/png, image/jpeg"
                      />
                    </>
                  ) : (
                    <div className="relative h-48 flex justify-center">
                       <img src={`data:${uploadMimeType};base64,${uploadImage}`} alt="Source" className="h-full object-contain rounded-lg shadow-md" />
                       <button onClick={handleClearUpload} className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white w-8 h-8 rounded-full flex items-center justify-center shadow-lg transition transform hover:scale-110">
                         <i className="fa-solid fa-times"></i>
                       </button>
                    </div>
                  )}
                </div>
             </div>

             <div className="mb-8">
                <label className="block text-md font-bold text-gray-300 mb-3">
                  {uploadImage ? "تعليمات التعديل" : "وصف المشهد"}
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={uploadImage ? "مثال: 'أضف قبعة ساموراي'، 'اجعل الخلفية تمطر'، 'حول الأسلوب إلى رسم زيتي'" : "مثال: 'محارب يقف فوق ناطحة سحاب في مدينة مستقبلية، أضواء نيون زرقاء وحمراء، أسلوب مانهوا كوري'"}
                  className="w-full bg-omni-900 border border-omni-700 rounded-xl p-4 text-white focus:border-pink-500 focus:outline-none h-32 text-right text-lg shadow-inner"
                  dir="rtl"
                />
             </div>

             <button
               onClick={handleAction}
               disabled={isLoading || !prompt}
               className="w-full py-4 bg-gradient-to-l from-pink-600 to-purple-700 rounded-xl text-white font-bold text-lg shadow-lg hover:shadow-pink-500/30 transition-all flex items-center justify-center gap-3 disabled:opacity-50 transform hover:-translate-y-1"
             >
                {isLoading ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-paintbrush"></i>}
                {uploadImage ? "تعديل الصورة (Nano Banana)" : "توليد المشهد"}
             </button>
             
             <p className="text-[10px] text-gray-500 mt-4 text-center">يستخدم نموذج Gemini 2.5 Flash Image فائق السرعة</p>
          </div>

          {/* Result Area */}
          <div className="bg-omni-900 rounded-3xl border border-omni-700 shadow-2xl flex items-center justify-center min-h-[500px] relative overflow-hidden group">
             {/* Grid pattern background */}
             <div className="absolute inset-0 opacity-5" style={{backgroundImage: 'radial-gradient(#444 1px, transparent 1px)', backgroundSize: '20px 20px'}}></div>

             {generatedImage ? (
                <div className="relative w-full h-full flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                   <img src={`data:image/png;base64,${generatedImage}`} alt="Generated" className="max-w-full max-h-[600px] object-contain rounded-lg shadow-2xl" />
                   <a 
                     href={`data:image/png;base64,${generatedImage}`} 
                     download={`omni-visual-${Date.now()}.png`}
                     className="absolute bottom-6 left-6 bg-omni-800/90 hover:bg-omni-800 text-white px-6 py-3 rounded-xl backdrop-blur text-sm flex items-center gap-2 transition shadow-lg border border-white/10"
                   >
                     <i className="fa-solid fa-download"></i> حفظ الصورة
                   </a>
                </div>
             ) : (
               <div className="text-center p-8 z-10">
                  {isLoading ? (
                    <div className="flex flex-col items-center">
                       <div className="relative w-24 h-24 mb-6">
                          <div className="absolute inset-0 border-4 border-omni-700 rounded-full"></div>
                          <div className="absolute inset-0 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
                          <i className="fa-solid fa-palette absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-2xl text-pink-400"></i>
                       </div>
                       <p className="text-pink-400 font-bold text-xl animate-pulse">جاري رسم المانهوا...</p>
                       <p className="text-gray-500 text-sm mt-2">جيميني يقوم بالتلوين الآن</p>
                    </div>
                  ) : (
                    <div className="text-gray-600 flex flex-col items-center">
                      <div className="w-24 h-24 bg-omni-800 rounded-full flex items-center justify-center mb-6 shadow-inner">
                        <i className="fa-solid fa-image text-5xl opacity-50"></i>
                      </div>
                      <p className="text-xl font-medium">مساحة الإبداع البصري</p>
                      <p className="text-sm mt-2 opacity-60">ستظهر إبداعاتك هنا</p>
                    </div>
                  )}
               </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VisualizerMode;