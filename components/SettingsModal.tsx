
import React, { useState, useRef } from 'react';
import { setStoredApiKey, getApiKey } from '../services/aiService';
import { createBackup, parseBackup } from '../services/dataService';
import { OmniBackup, Message, FileContext } from '../types';

interface SettingsModalProps {
  onClose: () => void;
  onSaveKey: () => void;
  // State for export
  chatHistory: Message[];
  storyContent: string;
  files: FileContext[];
  // Function for import
  onRestore: (backup: OmniBackup) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ 
  onClose, 
  onSaveKey, 
  chatHistory, 
  storyContent, 
  files,
  onRestore 
}) => {
  const [activeTab, setActiveTab] = useState<'api' | 'data'>('api');
  const [key, setKey] = useState(getApiKey());
  const [keyError, setKeyError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleKeySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (key.trim() && !key.trim().startsWith('AIza')) {
      setKeyError('يبدو أن المفتاح غير صالح. يجب أن يبدأ بـ AIza');
      return;
    }
    setStoredApiKey(key.trim());
    onSaveKey();
    if (key.trim()) onClose();
  };

  const handleExport = () => {
    createBackup(chatHistory, storyContent, files);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (window.confirm('تحذير: استعادة النسخة الاحتياطية ستستبدل جميع البيانات الحالية. هل أنت متأكد؟')) {
      try {
        const backup = await parseBackup(file);
        onRestore(backup);
        alert('تم استعادة العقل الرقمي بنجاح!');
        onClose();
      } catch (error) {
        alert('فشل في قراءة ملف النسخة الاحتياطية. تأكد من صحة الملف.');
      }
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-xl p-4" dir="rtl">
      <div className="w-full max-w-lg bg-[#1a1a2e] border border-omni-700 rounded-2xl shadow-[0_0_50px_rgba(0,210,255,0.15)] overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-omni-700 bg-omni-900">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <i className="fa-solid fa-sliders text-omni-accent"></i> إعدادات النظام
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition">
            <i className="fa-solid fa-times text-xl"></i>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-omni-700">
          <button 
            onClick={() => setActiveTab('api')}
            className={`flex-1 py-4 text-sm font-bold transition-colors ${activeTab === 'api' ? 'bg-omni-800 text-omni-accent border-b-2 border-omni-accent' : 'text-gray-500 hover:text-gray-300'}`}
          >
            <i className="fa-solid fa-key ml-2"></i> مفتاح الاتصال
          </button>
          <button 
            onClick={() => setActiveTab('data')}
            className={`flex-1 py-4 text-sm font-bold transition-colors ${activeTab === 'data' ? 'bg-omni-800 text-omni-accent border-b-2 border-omni-accent' : 'text-gray-500 hover:text-gray-300'}`}
          >
            <i className="fa-solid fa-database ml-2"></i> نقل الذاكرة
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {activeTab === 'api' ? (
            <div className="space-y-6">
               <div className="text-center mb-6">
                 <div className="w-14 h-14 bg-omni-900 rounded-full flex items-center justify-center mx-auto mb-3 border border-omni-700">
                    <i className="fa-solid fa-link text-xl text-green-400"></i>
                 </div>
                 <p className="text-gray-400 text-sm">
                   لربط OmniCore بالشبكة العصبية السحابية (Google Gemini)، أدخل المفتاح الخاص بك.
                 </p>
               </div>
               
               <form onSubmit={handleKeySubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-300 mb-2">Gemini API Key</label>
                    <input
                      type="password"
                      value={key}
                      onChange={(e) => { setKey(e.target.value); setKeyError(''); }}
                      placeholder="AIzaSy..."
                      className="w-full bg-black/30 border border-omni-700 rounded-xl p-3 text-white focus:border-omni-accent focus:outline-none text-left font-mono text-sm"
                    />
                    {keyError && <p className="text-red-400 text-xs mt-2">{keyError}</p>}
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 bg-omni-accent text-omni-900 font-bold rounded-xl hover:bg-cyan-400 transition shadow-lg"
                  >
                    حفظ الاتصال
                  </button>
               </form>
               <div className="mt-4 pt-4 border-t border-white/5 text-center">
                  <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-xs text-omni-secondary hover:underline">
                    احصل على مفتاح مجاني من Google
                  </a>
               </div>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="text-center">
                 <div className="w-14 h-14 bg-omni-900 rounded-full flex items-center justify-center mx-auto mb-3 border border-omni-700">
                    <i className="fa-solid fa-floppy-disk text-xl text-purple-400"></i>
                 </div>
                 <p className="text-gray-400 text-sm px-4">
                   يمكنك نقل "عقل" التطبيق (المحادثات، الملفات، القصص) كملف واحد واستخدامه في أي مكان آخر (Hugging Face, Local, Vercel).
                 </p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                 <div className="bg-omni-800/50 p-4 rounded-xl border border-omni-700">
                    <h3 className="font-bold text-white mb-1">تصدير العقل (Backup)</h3>
                    <p className="text-xs text-gray-500 mb-4">تنزيل ملف .omni.json يحتوي على كل ذاكرتك.</p>
                    <button 
                      onClick={handleExport}
                      className="w-full py-3 border border-omni-accent text-omni-accent rounded-lg hover:bg-omni-accent hover:text-omni-900 transition font-bold flex items-center justify-center gap-2"
                    >
                      <i className="fa-solid fa-download"></i> تحميل النسخة
                    </button>
                 </div>

                 <div className="bg-omni-800/50 p-4 rounded-xl border border-omni-700">
                    <h3 className="font-bold text-white mb-1">استيراد العقل (Restore)</h3>
                    <p className="text-xs text-gray-500 mb-4">رفع ملف .omni.json لاستعادة ذاكرة سابقة.</p>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleFileChange} 
                      className="hidden" 
                      accept=".json"
                    />
                    <button 
                      onClick={handleImportClick}
                      className="w-full py-3 bg-omni-700 text-gray-200 rounded-lg hover:bg-white hover:text-omni-900 transition font-bold flex items-center justify-center gap-2"
                    >
                      <i className="fa-solid fa-upload"></i> رفع ملف الذاكرة
                    </button>
                 </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
