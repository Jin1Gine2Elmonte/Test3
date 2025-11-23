import React, { useState } from 'react';
import { setStoredApiKey } from '../services/aiService';

interface ApiKeyModalProps {
  onSave: () => void;
}

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ onSave }) => {
  const [key, setKey] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!key.trim().startsWith('AIza')) {
      setError('يبدو أن المفتاح غير صالح. يجب أن يبدأ بـ AIza');
      return;
    }
    setStoredApiKey(key.trim());
    onSave();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-xl p-4" dir="rtl">
      <div className="w-full max-w-md bg-[#1a1a2e] border border-omni-700 rounded-2xl shadow-[0_0_50px_rgba(0,210,255,0.2)] overflow-hidden relative">
        
        {/* Decorative Header */}
        <div className="h-2 w-full bg-gradient-to-r from-omni-secondary to-omni-accent"></div>
        
        <div className="p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-omni-800 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg border border-omni-700 animate-pulse">
               <i className="fa-solid fa-key text-2xl text-omni-accent"></i>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">بروتوكول الوصول</h2>
            <p className="text-gray-400 text-sm">
              يتطلب OmniCore مفتاح Gemini API للعمل. <br/>
              يتم حفظ المفتاح محلياً في متصفحك فقط.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-omni-accent uppercase tracking-wider mb-2">
                مفتاح API الخاص بك
              </label>
              <input
                type="password"
                value={key}
                onChange={(e) => {
                  setKey(e.target.value);
                  setError('');
                }}
                placeholder="AIzaSy..."
                className="w-full bg-black/30 border border-omni-700 rounded-xl p-4 text-white focus:border-omni-accent focus:outline-none text-left transition-all font-mono"
              />
              {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
            </div>

            <button
              type="submit"
              disabled={!key}
              className="w-full py-4 bg-gradient-to-l from-omni-secondary to-omni-accent text-omni-900 font-bold rounded-xl hover:shadow-[0_0_20px_rgba(0,210,255,0.4)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              تفعيل النظام
            </button>
          </form>

          <div className="mt-6 text-center border-t border-white/5 pt-6">
            <a 
              href="https://aistudio.google.com/app/apikey" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-xs text-gray-500 hover:text-white transition flex items-center justify-center gap-2 group"
            >
              <span>ليس لديك مفتاح؟ احصل عليه من Google AI Studio</span>
              <i className="fa-solid fa-arrow-up-right-from-square text-[10px] group-hover:text-omni-accent"></i>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApiKeyModal;