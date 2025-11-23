import React, { useRef, useState } from 'react';
import { FileContext } from '../types';

interface MemoryModeProps {
  files: FileContext[];
  setFiles: React.Dispatch<React.SetStateAction<FileContext[]>>;
}

const MemoryMode: React.FC<MemoryModeProps> = ({ files, setFiles }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Simplified simulation of text extraction. 
  // In a real app, this would use pdf.js or similar.
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = e.target.files;
    if (!uploadedFiles) return;

    setIsProcessing(true);
    const newFiles: FileContext[] = [];

    for (let i = 0; i < uploadedFiles.length; i++) {
      const file = uploadedFiles[i];
      const text = await readFileContent(file);
      
      newFiles.push({
        id: Date.now().toString() + i,
        name: file.name,
        type: file.type,
        size: file.size,
        content: text
      });
    }

    setFiles(prev => [...prev, ...newFiles]);
    setIsProcessing(false);
    if(fileInputRef.current) fileInputRef.current.value = '';
  };

  const readFileContent = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => resolve((event.target?.result as string) || "");
      reader.onerror = (error) => reject(error);
      reader.readAsText(file); // For demo, assuming text based files.
    });
  };

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  return (
    <div className="h-full bg-[#131129] p-8 overflow-y-auto">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-4">
           <div>
             <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
               <i className="fa-solid fa-hard-drive text-omni-accent"></i> بنك الذاكرة الخارجي
             </h2>
             <p className="text-gray-400">ارفع المستندات والملفات لتغذية "العقل المركزي" بالمعلومات (يدعم النصوص والأكواد).</p>
           </div>
           <div className="bg-omni-800 px-6 py-3 rounded-xl border border-omni-700 shadow-lg">
             <span className="text-omni-accent font-black text-2xl">{files.length}</span> <span className="text-gray-300 font-medium">مصادر نشطة</span>
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Upload Card */}
          <div className="md:col-span-1">
             <div 
               className="bg-omni-800 border-2 border-dashed border-omni-700 rounded-2xl p-6 flex flex-col items-center justify-center h-72 hover:border-omni-accent hover:bg-omni-800/80 transition cursor-pointer relative group overflow-hidden"
               onClick={() => fileInputRef.current?.click()}
             >
               <div className="absolute inset-0 bg-omni-accent/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
               
               <input 
                 type="file" 
                 multiple 
                 ref={fileInputRef} 
                 className="hidden" 
                 onChange={handleFileUpload} 
                 accept=".txt,.md,.json,.js,.ts,.tsx,.csv" 
               />
               
               <div className="w-20 h-20 bg-omni-900 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition shadow-xl border border-omni-700">
                  {isProcessing ? (
                    <i className="fa-solid fa-spinner fa-spin text-omni-accent text-3xl"></i>
                  ) : (
                    <i className="fa-solid fa-file-arrow-up text-omni-accent text-3xl"></i>
                  )}
               </div>
               <p className="font-bold text-white text-lg">رفع الملفات</p>
               <p className="text-xs text-center text-gray-400 mt-2 px-4">اسحب الملفات هنا أو اضغط للاختيار<br/>(txt, md, code)</p>
             </div>
          </div>

          {/* File List */}
          <div className="md:col-span-2 space-y-4">
            {files.length === 0 ? (
               <div className="h-72 flex flex-col items-center justify-center text-gray-600 border border-omni-700 rounded-2xl bg-omni-900/50">
                  <i className="fa-solid fa-folder-open text-6xl mb-4 opacity-30"></i>
                  <p className="text-lg">الذاكرة فارغة حالياً</p>
                  <p className="text-sm opacity-60">أضف ملفات لتبدأ التحليل عليها</p>
               </div>
            ) : (
               <div className="max-h-72 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
               {files.map(file => (
                 <div key={file.id} className="bg-omni-800 p-4 rounded-xl border border-omni-700 flex items-center justify-between group hover:border-omni-accent/50 transition shadow-md">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 bg-omni-900 rounded-lg flex items-center justify-center text-blue-400 border border-omni-700">
                          <i className="fa-regular fa-file-lines text-xl"></i>
                       </div>
                       <div>
                          <p className="font-bold text-gray-200 truncate max-w-[200px] text-lg">{file.name}</p>
                          <p className="text-xs text-gray-500 font-mono">{(file.size / 1024).toFixed(1)} KB • تم الاستيعاب</p>
                       </div>
                    </div>
                    <button 
                      onClick={() => removeFile(file.id)}
                      className="text-gray-500 hover:text-red-400 w-10 h-10 rounded-full hover:bg-red-400/10 flex items-center justify-center transition"
                      title="حذف من الذاكرة"
                    >
                      <i className="fa-solid fa-trash"></i>
                    </button>
                 </div>
               ))}
               </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default MemoryMode;