
import React, { useRef, useState } from 'react';
import { FileContext } from '../types';

interface MemoryModeProps {
  files: FileContext[];
  setFiles: React.Dispatch<React.SetStateAction<FileContext[]>>;
}

const MemoryMode: React.FC<MemoryModeProps> = ({ files, setFiles }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [previewFile, setPreviewFile] = useState<FileContext | null>(null);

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
      reader.readAsText(file); 
    });
  };

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  return (
    <div className="h-full bg-[#131129] p-8 overflow-y-auto font-sans">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row items-end justify-between mb-12 gap-6 pb-6 border-b border-white/5">
           <div>
             <h2 className="text-4xl font-black text-white mb-3 flex items-center gap-4">
               <i className="fa-solid fa-server text-omni-accent"></i> 
               <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-500">الذاكرة المركزية</span>
             </h2>
             <p className="text-gray-400 max-w-2xl">المستودع الرقمي للملفات والسياق. يتم تغذية "العقل الخارق" بجميع البيانات الموجودة هنا.</p>
           </div>
           <div className="bg-omni-800/50 px-8 py-4 rounded-2xl border border-omni-accent/20 shadow-lg backdrop-blur-md">
             <div className="text-3xl font-black text-white text-center">{files.length}</div>
             <div className="text-[10px] text-omni-accent uppercase tracking-widest font-bold">Active Nodes</div>
           </div>
        </div>

        {/* Upload Area */}
        <div 
          className="group relative bg-white/5 border-2 border-dashed border-white/10 rounded-3xl p-10 flex flex-col items-center justify-center hover:bg-white/10 hover:border-omni-accent/50 transition-all cursor-pointer mb-12 overflow-hidden"
          onClick={() => fileInputRef.current?.click()}
        >
           <div className="absolute inset-0 bg-gradient-to-r from-omni-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition duration-500"></div>
           <input type="file" multiple ref={fileInputRef} className="hidden" onChange={handleFileUpload} accept=".txt,.md,.json,.js,.ts,.tsx,.csv" />
           
           <div className="w-24 h-24 bg-black/40 rounded-full flex items-center justify-center mb-6 shadow-2xl border border-white/10 group-hover:scale-110 transition duration-300 group-hover:border-omni-accent">
              {isProcessing ? (
                <i className="fa-solid fa-circle-notch fa-spin text-4xl text-omni-accent"></i>
              ) : (
                <i className="fa-solid fa-cloud-arrow-up text-4xl text-gray-300 group-hover:text-omni-accent transition"></i>
              )}
           </div>
           <h3 className="text-2xl font-bold text-white mb-2">اضغط لرفع البيانات</h3>
           <p className="text-gray-400">txt, md, json, code files</p>
        </div>

        {/* Files Grid */}
        {files.length > 0 ? (
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
             {files.map(file => (
               <div key={file.id} className="bg-[#1a1a2e] p-6 rounded-2xl border border-white/5 hover:border-omni-accent/40 hover:shadow-[0_0_30px_rgba(0,210,255,0.1)] transition-all group relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-white/5 rounded-bl-full -mr-10 -mt-10 group-hover:bg-omni-accent/10 transition"></div>
                  
                  <div className="flex items-start justify-between mb-4 relative z-10">
                     <div className="w-12 h-12 bg-black/50 rounded-xl flex items-center justify-center border border-white/10 text-omni-accent">
                        <i className="fa-solid fa-file-code text-xl"></i>
                     </div>
                     <button onClick={(e) => { e.stopPropagation(); removeFile(file.id); }} className="text-gray-600 hover:text-red-400 transition">
                        <i className="fa-solid fa-trash"></i>
                     </button>
                  </div>
                  
                  <h4 className="font-bold text-white text-lg truncate mb-1 relative z-10" dir="ltr">{file.name}</h4>
                  <p className="text-xs text-gray-500 font-mono mb-6 relative z-10">{(file.size / 1024).toFixed(2)} KB</p>
                  
                  <button 
                    onClick={() => setPreviewFile(file)}
                    className="w-full py-3 rounded-xl bg-white/5 hover:bg-omni-accent hover:text-omni-900 text-gray-300 text-sm font-bold transition-colors flex items-center justify-center gap-2 relative z-10"
                  >
                    <i className="fa-solid fa-eye"></i> معاينة المحتوى
                  </button>
               </div>
             ))}
           </div>
        ) : (
          <div className="text-center py-12 opacity-30">
            <i className="fa-solid fa-box-open text-6xl mb-4"></i>
            <p>لا توجد ملفات في الذاكرة</p>
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {previewFile && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4" onClick={() => setPreviewFile(null)}>
           <div className="bg-[#0f0c29] border border-white/10 rounded-3xl w-full max-w-4xl h-[80vh] flex flex-col shadow-2xl relative overflow-hidden" onClick={e => e.stopPropagation()}>
              <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
                 <div className="flex items-center gap-3">
                    <i className="fa-regular fa-file-lines text-omni-accent"></i>
                    <h3 className="font-bold text-white text-lg truncate max-w-md" dir="ltr">{previewFile.name}</h3>
                 </div>
                 <button onClick={() => setPreviewFile(null)} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-red-500 hover:text-white transition">
                   <i className="fa-solid fa-times"></i>
                 </button>
              </div>
              <div className="flex-1 overflow-y-auto p-8 bg-[#05050a]">
                 <pre className="text-gray-300 font-mono text-sm whitespace-pre-wrap leading-7" dir="ltr">{previewFile.content}</pre>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default MemoryMode;
