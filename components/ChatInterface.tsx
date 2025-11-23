import React, { useState, useRef, useEffect } from 'react';
import { Message, FileContext } from '../types';
import { generateSuperEntityResponse } from '../services/aiService';
import ReactMarkdown from 'react-markdown';

interface ChatInterfaceProps {
  files: FileContext[];
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ files, messages, setMessages }) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState<'idle' | 'analyzing' | 'reviewing' | 'synthesizing'>('idle');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loadingStage]);

  useEffect(() => {
    if (!isLoading) {
      setLoadingStage('idle');
      return;
    }
    setLoadingStage('analyzing');
    const t1 = setTimeout(() => setLoadingStage('reviewing'), 4000);
    const t2 = setTimeout(() => setLoadingStage('synthesizing'), 7000);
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
      const responseText = await generateSuperEntityResponse(input, "", messages, files);
      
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
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#131129] relative overflow-hidden font-sans">
      
      {/* Dynamic Background */}
      <div className="absolute inset-0 pointer-events-none">
         <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-omni-secondary/10 rounded-full blur-[120px] animate-pulse-slow"></div>
         <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-omni-accent/5 rounded-full blur-[100px]"></div>
         <div className="absolute inset-0 opacity-[0.02]" style={{backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`}}></div>
      </div>

      {/* Header */}
      <div className="px-6 py-4 bg-white/5 backdrop-blur-xl border-b border-white/5 sticky top-0 z-20 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4">
          <div className="bg-black/30 p-2 rounded-lg border border-white/10">
             <i className="fa-solid fa-network-wired text-omni-accent"></i>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white leading-tight">مركز العمليات</h2>
            <div className="flex items-center gap-2 text-[10px] text-gray-400">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
              <span>R-1 Protocol Active</span>
              <span className="text-gray-600">|</span>
              <span>Gemini 3 Pro</span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {messages.length > 0 && (
            <button 
              onClick={clearHistory}
              className="w-9 h-9 rounded-lg bg-white/5 hover:bg-red-500/20 hover:text-red-400 text-gray-400 transition flex items-center justify-center border border-transparent hover:border-red-500/30"
              title="مسح الذاكرة"
            >
              <i className="fa-solid fa-trash-can text-sm"></i>
            </button>
          )}
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 z-10 scroll-smooth custom-scrollbar">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-[70vh] text-gray-500">
            <div className="relative group cursor-default">
               <div className="absolute inset-0 bg-omni-accent/20 blur-[60px] rounded-full group-hover:bg-omni-accent/30 transition duration-1000"></div>
               <i className="fa-solid fa-microchip text-[100px] mb-8 text-white/10 relative z-10 group-hover:text-omni-accent/80 transition duration-500"></i>
               <i className="fa-solid fa-bolt absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-5xl text-omni-accent/50 z-20 animate-pulse"></i>
            </div>
            <h3 className="text-3xl font-black text-white mb-2 tracking-tight">النظام جاهز</h3>
            <p className="text-gray-400 text-lg font-light">شبكة التحليل العميق بانتظار أوامرك</p>
            <div className="mt-8 flex gap-3">
              <span className="px-3 py-1 bg-white/5 rounded-full text-xs border border-white/10">76 نموذج تحليل</span>
              <span className="px-3 py-1 bg-white/5 rounded-full text-xs border border-white/10">تدقيق R1</span>
            </div>
          </div>
        )}
        
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'} animate-in fade-in slide-in-from-bottom-4 duration-500`}>
            <div className={`relative max-w-[85%] md:max-w-[75%] rounded-3xl p-6 md:p-8 shadow-2xl backdrop-blur-lg transition-all group ${
              msg.role === 'user' 
                ? 'bg-gradient-to-br from-[#24243e] to-[#302b63] text-white rounded-br-sm border border-white/10' 
                : 'bg-[#0f0c29]/80 border border-omni-accent/20 rounded-bl-sm shadow-[0_0_30px_rgba(0,0,0,0.3)]'
            }`}>
              
              {/* Header for Model */}
              {msg.role === 'model' && (
                <div className="mb-6 pb-4 border-b border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                     <div className="w-6 h-6 rounded-full bg-omni-accent/10 flex items-center justify-center border border-omni-accent/30">
                        <i className="fa-solid fa-robot text-omni-accent text-[10px]"></i>
                     </div>
                     <span className="text-xs font-bold text-gray-300 tracking-wide">OMNI INTELLIGENCE</span>
                  </div>
                  <div className="flex gap-1.5">
                     <span className="w-1.5 h-1.5 rounded-full bg-white/20"></span>
                     <span className="w-1.5 h-1.5 rounded-full bg-white/20"></span>
                  </div>
                </div>
              )}
              
              <div className="prose prose-invert prose-lg max-w-none leading-8 text-gray-100 font-light">
                <ReactMarkdown>{msg.content}</ReactMarkdown>
              </div>

              <button 
                onClick={() => handleCopy(msg.content, msg.id)}
                className={`absolute top-4 left-4 p-2 rounded-lg bg-black/20 hover:bg-white/10 backdrop-blur transition-all duration-200 opacity-0 group-hover:opacity-100 ${copiedId === msg.id ? 'text-green-400' : 'text-gray-400'}`}
                title="نسخ"
              >
                <i className={`fa-solid ${copiedId === msg.id ? 'fa-check' : 'fa-copy'}`}></i>
              </button>
            </div>
          </div>
        ))}

        {/* HUD Thinking Visualization */}
        {isLoading && (
          <div className="flex justify-end w-full animate-in fade-in duration-700">
            <div className="w-full md:max-w-lg bg-black/40 rounded-xl border border-omni-accent/30 p-5 backdrop-blur-md shadow-[0_0_40px_rgba(0,210,255,0.05)]">
               
               <div className="flex justify-between items-center mb-4 border-b border-white/10 pb-2">
                 <span className="text-xs font-mono text-omni-accent animate-pulse">SYSTEM_PROCESSING_NODE_89</span>
                 <i className="fa-solid fa-gear fa-spin text-gray-500 text-xs"></i>
               </div>

               <div className="space-y-4">
                  {/* Step 1 */}
                  <div className={`flex items-center gap-4 transition-all duration-500 ${loadingStage === 'analyzing' ? 'opacity-100 scale-100' : 'opacity-40 scale-95'}`}>
                     <div className={`w-2 h-full absolute left-0 bg-omni-accent/50 blur-md transition-all ${loadingStage === 'analyzing' ? 'h-10' : 'h-0'}`}></div>
                     <div className={`w-8 h-8 rounded bg-black/50 border flex items-center justify-center ${loadingStage === 'analyzing' ? 'border-omni-accent text-omni-accent shadow-[0_0_10px_rgba(0,210,255,0.4)]' : 'border-gray-700 text-gray-700'}`}>
                        <i className="fa-solid fa-network-wired text-xs"></i>
                     </div>
                     <div className="flex-1">
                        <div className="flex justify-between text-xs mb-1">
                           <span className="font-bold text-gray-300">Analysis Matrix (76 Nodes)</span>
                           <span className="font-mono text-omni-accent">{loadingStage === 'analyzing' ? 'RUNNING' : 'WAITING'}</span>
                        </div>
                        <div className="h-1 bg-gray-800 rounded-full overflow-hidden">
                           <div className={`h-full bg-omni-accent shadow-[0_0_10px_#00d2ff] transition-all duration-[4000ms] ease-linear ${loadingStage === 'analyzing' ? 'w-full' : (loadingStage !== 'idle' ? 'w-full' : 'w-0')}`}></div>
                        </div>
                     </div>
                  </div>

                  {/* Step 2 */}
                  <div className={`flex items-center gap-4 transition-all duration-500 ${loadingStage === 'reviewing' ? 'opacity-100 scale-100' : 'opacity-40 scale-95'}`}>
                     <div className={`w-8 h-8 rounded bg-black/50 border flex items-center justify-center ${loadingStage === 'reviewing' ? 'border-purple-500 text-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.4)]' : 'border-gray-700 text-gray-700'}`}>
                        <i className="fa-solid fa-magnifying-glass text-xs"></i>
                     </div>
                     <div className="flex-1">
                        <div className="flex justify-between text-xs mb-1">
                           <span className="font-bold text-gray-300">Logic Verification</span>
                           <span className="font-mono text-purple-400">{loadingStage === 'reviewing' ? 'SCANNING' : 'WAITING'}</span>
                        </div>
                        <div className="h-1 bg-gray-800 rounded-full overflow-hidden">
                           <div className={`h-full bg-purple-500 shadow-[0_0_10px_#a855f7] transition-all duration-[3000ms] ease-linear ${loadingStage === 'reviewing' ? 'w-full' : (['synthesizing'].includes(loadingStage) ? 'w-full' : 'w-0')}`}></div>
                        </div>
                     </div>
                  </div>

                  {/* Step 3 */}
                  <div className={`flex items-center gap-4 transition-all duration-500 ${loadingStage === 'synthesizing' ? 'opacity-100 scale-100' : 'opacity-40 scale-95'}`}>
                     <div className={`w-8 h-8 rounded bg-black/50 border flex items-center justify-center ${loadingStage === 'synthesizing' ? 'border-green-500 text-green-500 shadow-[0_0_10px_rgba(34,197,94,0.4)]' : 'border-gray-700 text-gray-700'}`}>
                        <i className="fa-solid fa-pen-fancy text-xs"></i>
                     </div>
                     <div className="flex-1">
                        <div className="flex justify-between text-xs mb-1">
                           <span className="font-bold text-gray-300">Final Synthesis</span>
                           <span className="font-mono text-green-400">{loadingStage === 'synthesizing' ? 'GENERATING' : 'WAITING'}</span>
                        </div>
                        <div className="h-1 bg-gray-800 rounded-full overflow-hidden">
                           <div className={`h-full bg-green-500 shadow-[0_0_10px_#22c55e] transition-all duration-[10000ms] ease-linear ${loadingStage === 'synthesizing' ? 'w-[80%]' : 'w-0'}`}></div>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Floating Input Area */}
      <div className="p-6 pb-8 relative z-20">
        <div className="max-w-4xl mx-auto">
           <div className={`relative bg-white/5 backdrop-blur-2xl rounded-3xl p-2 flex items-end gap-2 border transition-all duration-300 shadow-2xl ${isLoading ? 'border-omni-accent/30 shadow-[0_0_20px_rgba(0,210,255,0.1)]' : 'border-white/10 hover:border-white/20'}`}>
              
              <button 
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className={`mb-1 p-4 rounded-2xl transition-all duration-300 flex items-center justify-center shrink-0 ${
                   input.trim() && !isLoading 
                   ? 'bg-omni-accent text-omni-900 shadow-[0_0_15px_rgba(0,210,255,0.5)] hover:scale-105 cursor-pointer' 
                   : 'bg-white/5 text-gray-500 cursor-not-allowed'
                }`}
              >
                {isLoading ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-paper-plane text-lg"></i>}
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
                placeholder="اكتب هنا.. استخدم القدرات التحليلية الكاملة..."
                className="w-full bg-transparent text-white p-4 max-h-48 min-h-[60px] resize-none focus:outline-none scrollbar-hide text-right font-medium text-lg placeholder-gray-500/50"
                dir="rtl"
              />
              
              <div className="absolute -top-3 right-6 px-3 py-1 bg-black/80 border border-white/10 rounded-full text-[10px] text-gray-400 font-mono backdrop-blur-md shadow-lg pointer-events-none">
                 AI_INPUT_STREAM
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;