import React, { useState, useRef, useEffect } from 'react';
import { Message, FileContext } from '../types';
import { generateReasoningResponse } from '../services/aiService';
import ReactMarkdown from 'react-markdown';

interface ChatInterfaceProps {
  files: FileContext[];
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ files }) => {
  // Persistent Chat History
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const saved = localStorage.getItem('omni_chat_messages');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  // Stages: idle, analyzing (76 models), reviewing (10 models), synthesizing (3 models)
  const [loadingStage, setLoadingStage] = useState<'idle' | 'analyzing' | 'reviewing' | 'synthesizing'>('idle');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('omni_chat_messages', JSON.stringify(messages));
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loadingStage]);

  // Simulation of the "Hive Mind" progress
  useEffect(() => {
    if (!isLoading) {
      setLoadingStage('idle');
      return;
    }

    // Sequence of animations
    setLoadingStage('analyzing');
    const t1 = setTimeout(() => setLoadingStage('reviewing'), 4000); // After 4s, review
    const t2 = setTimeout(() => setLoadingStage('synthesizing'), 7000); // After 7s, synthesize
    
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      const responseText = await generateReasoningResponse(input, history, files);
      
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: responseText,
        timestamp: Date.now(),
        isThinking: true 
      };
      
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: "خطأ: حدث خلل في الاتصال بالعقل المركزي. يرجى التحقق من المفتاح أو الشبكة.",
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  const clearHistory = () => {
    if (window.confirm('هل أنت متأكد من مسح سجل المحادثة؟')) {
      setMessages([]);
      localStorage.removeItem('omni_chat_messages');
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#131129] relative overflow-hidden">
      
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden opacity-10">
         <div className="absolute top-10 right-10 w-96 h-96 bg-omni-secondary rounded-full filter blur-[100px]"></div>
         <div className="absolute bottom-10 left-10 w-80 h-80 bg-purple-600 rounded-full filter blur-[100px]"></div>
      </div>

      {/* Header */}
      <div className="p-6 border-b border-omni-700 bg-omni-900/80 backdrop-blur-md sticky top-0 z-20 shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black text-white flex items-center gap-3">
              <i className="fa-solid fa-network-wired text-omni-accent animate-pulse"></i> 
              مركز العمليات
            </h2>
            <p className="text-gray-400 text-sm mt-1 font-medium">
              القدرة التشغيلية: <span className="text-green-400">100%</span> | النماذج النشطة: <span className="text-omni-accent">89 نموذج</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 text-xs bg-omni-800 px-3 py-1 rounded-full border border-omni-700 text-gray-300">
               <i className="fa-solid fa-shield-halved text-omni-accent"></i> بروتوكول R-1 المتقدم
            </div>
            {messages.length > 0 && (
              <button 
                onClick={clearHistory}
                className="text-red-400 hover:text-red-300 hover:bg-red-900/20 p-2 rounded-lg transition"
                title="مسح المحادثة"
              >
                <i className="fa-solid fa-trash-can"></i>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 z-10 scroll-smooth">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-gray-500 opacity-60">
            <div className="relative">
               <i className="fa-solid fa-microchip text-8xl mb-6 text-omni-800 drop-shadow-[0_0_15px_rgba(0,210,255,0.3)]"></i>
               <i className="fa-solid fa-bolt absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-4xl text-omni-accent animate-pulse"></i>
            </div>
            <p className="text-2xl font-bold">النظام جاهز للتحليل العميق</p>
            <p className="text-sm mt-2">اسأل أي شيء.. 76 نموذجاً بانتظارك</p>
          </div>
        )}
        
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}>
            <div className={`relative group max-w-[85%] md:max-w-[75%] rounded-3xl p-5 md:p-7 shadow-2xl backdrop-blur-sm transition-all hover:scale-[1.01] ${
              msg.role === 'user' 
                ? 'bg-gradient-to-br from-omni-secondary to-blue-700 text-white rounded-br-none border border-blue-500/30' 
                : 'bg-gradient-to-bl from-omni-800 to-omni-900 text-gray-100 rounded-bl-none border border-omni-700'
            }`}>
              {msg.role === 'model' && (
                <div className="mb-4 pb-3 border-b border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-omni-accent font-bold tracking-wider">
                    <i className="fa-solid fa-check-double"></i> اكتمل التحليل
                  </div>
                  <div className="flex gap-1">
                     <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                     <span className="w-1.5 h-1.5 rounded-full bg-yellow-500"></span>
                     <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                  </div>
                </div>
              )}
              
              {/* Message Content */}
              <div className="prose prose-invert prose-lg max-w-none font-light leading-8">
                <ReactMarkdown>{msg.content}</ReactMarkdown>
              </div>

              {/* Copy Button */}
              <button 
                onClick={() => handleCopy(msg.content, msg.id)}
                className={`absolute top-4 left-4 p-2 rounded-lg bg-black/20 hover:bg-black/40 backdrop-blur transition-all duration-200 
                  ${msg.role === 'user' ? 'text-white/70 hover:text-white' : 'text-gray-400 hover:text-omni-accent'}
                  opacity-0 group-hover:opacity-100 focus:opacity-100`}
                title="نسخ النص"
              >
                {copiedId === msg.id ? (
                  <i className="fa-solid fa-check text-green-400 text-sm"></i>
                ) : (
                  <i className="fa-regular fa-copy text-sm"></i>
                )}
              </button>

            </div>
          </div>
        ))}

        {/* The "76 Models" Visualization */}
        {isLoading && (
          <div className="flex justify-end w-full">
            <div className="w-full md:max-w-2xl bg-omni-900/90 rounded-2xl border border-omni-accent/30 p-6 shadow-[0_0_30px_rgba(0,210,255,0.1)]">
               
               {/* Stage 1: 76 Analytical Models */}
               <div className={`flex items-center gap-4 mb-4 transition-opacity duration-500 ${loadingStage === 'analyzing' ? 'opacity-100' : 'opacity-40'}`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${loadingStage === 'analyzing' ? 'border-omni-accent bg-omni-accent/10 animate-spin' : 'border-gray-600'}`}>
                     <i className="fa-solid fa-magnifying-glass-chart text-sm"></i>
                  </div>
                  <div className="flex-1">
                     <div className="flex justify-between text-xs mb-1">
                        <span className="font-bold text-omni-accent">شبكة التحليل (76 نموذج)</span>
                        <span className="text-xs font-mono">{loadingStage === 'analyzing' ? 'جاري التشغيل...' : 'تم'}</span>
                     </div>
                     <div className="h-1.5 w-full bg-omni-800 rounded-full overflow-hidden">
                        <div className={`h-full bg-omni-accent transition-all duration-[4000ms] ease-out ${loadingStage === 'analyzing' ? 'w-full' : (loadingStage === 'idle' ? 'w-0' : 'w-full')}`}></div>
                     </div>
                  </div>
               </div>

               {/* Stage 2: 10 Reviewers */}
               <div className={`flex items-center gap-4 mb-4 transition-opacity duration-500 ${loadingStage === 'reviewing' ? 'opacity-100' : 'opacity-40'}`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${loadingStage === 'reviewing' ? 'border-purple-500 bg-purple-500/10 animate-pulse' : 'border-gray-600'}`}>
                     <i className="fa-solid fa-glasses text-sm"></i>
                  </div>
                  <div className="flex-1">
                     <div className="flex justify-between text-xs mb-1">
                        <span className="font-bold text-purple-400">لجنة المراجعة (10 نماذج)</span>
                        <span className="text-xs font-mono">{loadingStage === 'reviewing' ? 'تدقيق...' : (loadingStage === 'synthesizing' ? 'تم' : 'انتظار')}</span>
                     </div>
                     <div className="h-1.5 w-full bg-omni-800 rounded-full overflow-hidden">
                        <div className={`h-full bg-purple-500 transition-all duration-[3000ms] ease-out ${loadingStage === 'reviewing' ? 'w-full' : (['synthesizing'].includes(loadingStage) ? 'w-full' : 'w-0')}`}></div>
                     </div>
                  </div>
               </div>

               {/* Stage 3: Synthesis */}
               <div className={`flex items-center gap-4 transition-opacity duration-500 ${loadingStage === 'synthesizing' ? 'opacity-100' : 'opacity-40'}`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${loadingStage === 'synthesizing' ? 'border-green-500 bg-green-500/10' : 'border-gray-600'}`}>
                     <i className="fa-solid fa-pen-nib text-sm"></i>
                  </div>
                  <div className="flex-1">
                     <div className="flex justify-between text-xs mb-1">
                        <span className="font-bold text-green-400">Gemini 3 Pro (الصياغة النهائية)</span>
                        <span className="text-xs font-mono">{loadingStage === 'synthesizing' ? 'كتابة...' : 'انتظار'}</span>
                     </div>
                     <div className="h-1.5 w-full bg-omni-800 rounded-full overflow-hidden">
                        <div className={`h-full bg-green-500 transition-all duration-[10000ms] ease-out ${loadingStage === 'synthesizing' ? 'w-3/4' : 'w-0'}`}></div>
                     </div>
                  </div>
               </div>

            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-omni-700 bg-omni-900/90 backdrop-blur">
        <div className="max-w-4xl mx-auto relative flex items-end gap-3 bg-omni-800/80 p-3 rounded-2xl border border-omni-700 focus-within:border-omni-accent transition-all shadow-2xl">
           <button 
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="mb-1 p-3 bg-omni-accent hover:bg-cyan-300 text-omni-900 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed font-bold transform hover:scale-105"
          >
            {isLoading ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-paper-plane"></i>}
          </button>
           <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="اكتب سؤالاً معقداً لتشغيل الـ 76 نموذجاً..."
            className="w-full bg-transparent text-white p-3 max-h-40 min-h-[50px] resize-none focus:outline-none scrollbar-hide text-right font-medium"
            dir="rtl"
          />
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;