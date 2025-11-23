import React from 'react';
import { ViewMode } from '../types';

interface SidebarProps {
  currentMode: ViewMode;
  setMode: (mode: ViewMode) => void;
  fileCount: number;
}

const Sidebar: React.FC<SidebarProps> = ({ currentMode, setMode, fileCount }) => {
  const navItems: { id: ViewMode; label: string; icon: string; desc: string }[] = [
    { id: 'chat', label: 'العقل الخارق', icon: 'fa-brain', desc: 'تحليل 76 نموذج + R1' },
    { id: 'writer', label: 'المؤلف الأسطوري', icon: 'fa-book-open', desc: 'سرد قصصي ومانهوا' },
    { id: 'visualizer', label: 'راسم الخيال', icon: 'fa-palette', desc: 'Nano Banana صور' },
    { id: 'memory', label: 'ذاكرة النظام', icon: 'fa-sd-card', desc: 'إدارة الملفات' },
  ];

  return (
    <div className="w-20 md:w-72 bg-omni-900 border-l border-omni-700 flex flex-col h-full shrink-0 transition-all duration-300 shadow-2xl z-50">
      <div className="p-6 flex items-center justify-center md:justify-start gap-3 border-b border-omni-700">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-omni-accent to-omni-secondary flex items-center justify-center shadow-lg shadow-omni-accent/20">
            <i className="fa-solid fa-atom text-white text-2xl animate-spin-slow"></i>
        </div>
        <h1 className="hidden md:block text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-l from-white to-omni-accent tracking-tighter">
          OmniCore
        </h1>
      </div>

      <nav className="flex-1 overflow-y-auto py-6">
        <ul className="space-y-3 px-3">
          {navItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => setMode(item.id)}
                className={`w-full flex items-center gap-4 p-4 rounded-xl transition-all duration-300 group relative overflow-hidden
                  ${currentMode === item.id 
                    ? 'bg-gradient-to-l from-omni-800 to-omni-700 text-omni-accent shadow-lg border border-omni-700' 
                    : 'text-gray-400 hover:bg-omni-800/50 hover:text-white'
                  }`}
              >
                {currentMode === item.id && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-omni-accent rounded-r-full"></div>
                )}
                
                <div className="w-8 flex justify-center">
                    <i className={`fa-solid ${item.icon} text-xl transition-transform group-hover:scale-110`}></i>
                </div>
                <div className="hidden md:block text-right flex-1">
                  <div className="font-bold text-lg">{item.label}</div>
                  <div className="text-[10px] opacity-60 font-medium tracking-wide">{item.desc}</div>
                </div>
                
                {/* Badge for memory */}
                {item.id === 'memory' && fileCount > 0 && (
                  <span className="absolute top-2 left-2 md:top-auto md:bottom-auto md:left-4 bg-omni-accent text-omni-900 text-xs font-bold px-2 py-0.5 rounded-full shadow-lg shadow-omni-accent/50">
                    {fileCount}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-6 border-t border-omni-700 bg-omni-900">
        <div className="bg-omni-800/80 rounded-xl p-4 border border-omni-700 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-xs text-gray-400 font-bold">النظام نشط</span>
            </div>
            <div className="text-xs text-gray-500 text-center md:text-right leading-relaxed">
              مدعوم بـ <span className="text-omni-accent font-bold">Gemini 3 Pro</span>
              <br/>
              قدرات تحليلية فائقة
            </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;