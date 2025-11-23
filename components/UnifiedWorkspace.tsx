import React, { useState, useRef, useEffect } from 'react';
import { Message, FileContext } from '../types';
import { generateSuperEntityResponse } from '../services/aiService';
import ReactMarkdown from 'react-markdown';

interface UnifiedWorkspaceProps {
  files: FileContext[];
  editorContent: string;
  setEditorContent: React.Dispatch<React.SetStateAction<string>>;
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
}

const UnifiedWorkspace: React.FC<UnifiedWorkspaceProps> = ({ 
  files, 
  editorContent, 
  setEditorContent, 
  messages, 
  setMessages 
}) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  // Loading stages for the "Insane Time" simulation effect
  const [loadingStage, setLoadingStage] = useState<string>('idle');
  const [progress, setProgress] = useState(0);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loadingStage]);

  // Simulation of the "Deep Thinking" phases
  useEffect(() => {
    if (!isLoading) {
      setLoadingStage('idle');
      setProgress(0);
      return;
    }
    
    const phases = [
      { t: 0, msg: "INITIALIZING_HIVE_MIND", p: 5 },
      { t: 1000, msg: "ACTIVATING_76_ANALYSIS_NODES", p: 15 },
      { t: 3000, msg: "DEEP_DIMENSIONAL_SCANNING", p: 30 },
      { t: 6000, msg: "CROSS_REFERENCING_CONTEXT", p: 45 },
      { t: 9000, msg: "SIMULATING_PLOT_OUTCOMES", p: 60 },
      { t: 12000, msg: "CRITICAL_REVIEW_PROTOCOL_R1", p: 75 },
      { t: 15000, msg: "SYNTHESIZING_DIVINE_PROSE", p: 90 },
      { t: 18000, msg: "FINAL_POLISH", p: 98 },
    ];

    const timeouts: ReturnType<typeof setTimeout>[] = [];
    phases.forEach(phase => {
      const timeout = setTimeout(() => {
        setLoadingStage(phase.msg);
        setProgress(phase.p);
      }, phase.t);
      timeouts.push(timeout);
    });

    return () => timeouts.forEach(clearTimeout);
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
      // Pass conversation history, current editor content, and files
      const response = await generateSuperEntityResponse(
        input, 
        editorContent, 
        messages, 
        files
      );

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: response,
        timestamp: Date.now(),
        isThinking: true
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: "⚠️ عطل في المصفوفة: لم نتمكن من إتمام عملية التفكير العميق.",
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInject = (text: string) => {
    const separator = editorContent ? '\n\n' : '';
    setEditorContent(prev => prev + separator + text);
  };

  return (
    <div className="flex flex-col lg:flex-row h-full bg-[#0f0c29] overflow-hidden">
      
      {/* LEFT: THE EDITOR (The Canvas) */}
      <div className="flex-1 flex flex-col h-1/2 lg:h-full border-b lg:border-b-0 lg:border-l border-white/5 relative order-2 lg:order-1">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 pointer-events-none"></div>
        
        <div className="p-4 bg-black/20 backdrop-blur border-b border-white/5 flex justify-between items-center z-10">
           <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-pink-600 to-purple-700 flex items-center justify-center text-white shadow-lg">
                 <i className="fa-solid fa-feather-pointed"></i>
              </div>
              <h2 className="font-bold text-white text-lg">المخطوطة المقدسة</h2>
           </div>
           <div className="flex gap-2">
             <span className="px-3 py-1 rounded-full bg-white/5 text-xs text-gray-400 border border-white/10">
               {editorContent.length} حرف
             </span>
             <button 
               onClick={() => setEditorContent('')}
               className="w-8 h-8 rounded-lg hover:bg-red-500/20 hover:text-red-400 text-gray-500 transition flex items-center justify-center"
               title="مسح الكل"
             >
               <i className="fa-solid fa-eraser"></i>
             </button>
           </div>
        </div>

        <textarea
          value={editorContent}
          onChange={(e) => setEditorContent(e.target.value)}
          className="flex-1 w-full bg-transparent text-gray-200 p-8 md:p-12 focus:outline-none resize-none font-serif text-xl leading-10 text-right custom-scrollbar placeholder-gray-700 z-0 relative"
          placeholder="اكتب هنا، أو اطلب من الكيان الموحد (على اليسار) أن يكتب لك..."
          dir="rtl"
        />
      </div>

      {/* RIGHT: THE CORE (Mind + Chat) */}
      <div className="w-full lg:w-[500px] xl:w-[600px] flex flex-col h-1/2 lg:h-full bg-[#131129] relative order-1 lg:order-2 z-20 shadow-2xl">
        
        {/* Dynamic Header */}
        <div className="p-4 border-b border-white/10 bg-black/20 backdrop-blur flex items-center justify-between">
           <div className="flex items-center gap-2">
              <i className="fa-solid fa-dna text-omni-accent animate-pulse"></i>
              <span className="font-mono text-xs text-omni-accent font-bold tracking-widest">OMNI_ENTITY_ACTIVE</span>
           </div>
           <div className="flex gap-1">
              <div className="w-1 h-4 bg-omni-accent/20 rounded-full"></div>
              <div className="w-1 h-4 bg-omni-accent/40 rounded-full"></div>
              <div className="w-1 h-4 bg-omni-accent/60 rounded-full"></div>
              <div className="w-1 h-4 bg-omni-accent rounded-full animate-pulse"></div>
           </div>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar relative">
           {/* Background Effects */}
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-omni-secondary/5 rounded-full blur-3xl pointer-events-none"></div>

           {messages.length === 0 && (
             <div className="text-center mt-20 opacity-50">
               <div className="w-24 h-24 mx-auto border border-dashed border-omni-accent/30 rounded-full flex items-center justify-center mb-4 relative">
                  <div className="absolute inset-0 rounded-full border-t-2 border-omni-accent animate-spin-slow"></div>
                  <i className="fa-solid fa-microchip text-3xl text-white"></i>
               </div>
               <h3 className="text-xl font-bold text-white">العقل الموحد جاهز</h3>
               <p className="text-sm text-gray-400 mt-2 px-8">
                 مدمج بنماذج التحليل العميق. اطلب كتابة فصل، تحليل شخصية، أو نقد أدبي.
                 <br/><span className="text-omni-accent text-xs mt-1 block">التفكير يستغرق وقتاً للحصول على العظمة.</span>
               </p>
             </div>
           )}

           {messages.map((msg) => (
             <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-start' : 'items-end'}`}>
               <div 
                 className={`max-w-[90%] rounded-2xl p-4 relative group transition-all ${
                   msg.role === 'user' 
                     ? 'bg-white/5 text-gray-200 border border-white/10 rounded-br-none' 
                     : 'bg-gradient-to-b from-[#1e1b4b] to-[#0f0c29] text-white border border-omni-accent/20 rounded-bl-none shadow-[0_0_20px_rgba(0,0,0,0.3)]'
                 }`}
               >
                 {msg.role === 'model' && (
                   <div className="flex justify-between items-center mb-3 border-b border-white/5 pb-2">
                      <div className="text-[10px] font-bold text-omni-accent flex items-center gap-1">
                        <i className="fa-solid fa-brain"></i> Super Entity
                      </div>
                      <button 
                        onClick={() => handleInject(msg.content)}
                        className="text-[10px] bg-omni-accent/10 text-omni-accent px-2 py-1 rounded hover:bg-omni-accent hover:text-black transition flex items-center gap-1"
                      >
                        <i className="fa-solid fa-file-import"></i> إدراج
                      </button>
                   </div>
                 )}
                 <div className="prose prose-invert prose-sm max-w-none leading-relaxed opacity-90">
                   <ReactMarkdown>{msg.content}</ReactMarkdown>
                 </div>
               </div>
             </div>
           ))}
           
           {/* THINKING HUD VISUALIZATION */}
           {isLoading && (
             <div className="my-4 bg-black/40 border border-omni-accent/30 rounded-xl p-4 backdrop-blur relative overflow-hidden animate-in fade-in slide-in-from-bottom-4">
               <div className="absolute inset-0 bg-omni-accent/5 animate-pulse"></div>
               <div className="flex items-center justify-between mb-3 relative z-10">
                  <span className="text-xs font-mono text-omni-accent font-bold animate-pulse">{loadingStage.replace(/_/g, ' ')}</span>
                  <span className="text-xs font-mono text-gray-400">{progress}%</span>
               </div>
               
               {/* Progress Bar */}
               <div className="h-1.5 w-full bg-gray-800 rounded-full overflow-hidden relative z-10 mb-4">
                  <div className="h-full bg-gradient-to-r from-omni-secondary to-omni-accent transition-all duration-300" style={{width: `${progress}%`}}></div>
               </div>

               {/* Cluster Vis */}
               <div className="grid grid-cols-10 gap-1 opacity-50">
                  {Array.from({length: 40}).map((_, i) => (
                    <div 
                      key={i} 
                      className={`h-1 rounded-full transition-all duration-100 ${Math.random() > 0.5 ? 'bg-omni-accent' : 'bg-gray-700'}`}
                      style={{opacity: Math.random()}}
                    ></div>
                  ))}
               </div>
               <div className="text-[10px] text-center text-gray-500 mt-2 font-mono">
                 Processing massive context vector...
               </div>
             </div>
           )}
           <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-black/30 border-t border-white/10 backdrop-blur relative z-30">
           <div className="relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="خاطب الكيان الموحد: 'حلل الشخصية'، 'اكتب المشهد التالي'..."
                className="w-full bg-[#0f0c29] border border-white/10 rounded-xl py-3 px-4 pr-12 text-white focus:border-omni-accent focus:outline-none resize-none h-14 max-h-32 scrollbar-hide text-sm transition-all"
                dir="rtl"
              />
              <button 
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="absolute left-2 top-2 w-10 h-10 rounded-lg bg-omni-accent text-omni-900 flex items-center justify-center hover:bg-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? <i className="fa-solid fa-gear fa-spin"></i> : <i className="fa-solid fa-paper-plane"></i>}
              </button>
           </div>
           <div className="text-[9px] text-center text-gray-500 mt-2 font-mono">
              MAX_THINKING_BUDGET: 32,768 TOKENS | MODE: SUPERNATURAL
           </div>
        </div>
      </div>
    </div>
  );
};

export default UnifiedWorkspace;