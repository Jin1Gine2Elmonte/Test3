
import React from 'react';
import { ViewMode } from '../types';

interface SidebarProps {
  currentMode: ViewMode;
  setMode: (mode: ViewMode) => void;
  fileCount: number;
  onOpenSettings?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentMode, setMode, fileCount, onOpenSettings }) => {
  const navItems: { id: ViewMode; label: string; icon: string; desc: string }[] = [
    { id: 'unified_core', label: 'الكيان الموحد', icon: 'fa-dna', desc: 'العقل + المحرر الخارق' },
    { id: 'visualizer', label: 'راسم الخيال', icon: 'fa-palette', desc: 'Nano Banana صور' },
    { id: 'memory', label: 'ذاكرة النظام', icon: 'fa-server', desc: 'إدارة الملفات' },
  ];

  return (
    <div className="w-20 md:w-72 h-full bg-[#0f0c29]/90 backdrop-blur-xl border-l border-white/5 flex flex-col shrink-0 transition-all duration-300 shadow-2xl z-50 relative overflow-hidden">
      {/* Ambient Glow */}
      <div className="absolute top-0 left-0 w-full h-40 bg-omni-accent/5 blur-3xl pointer-events-none"></div>

      <div className="p-8 flex items-center justify-center md:justify-start gap-4 border-b border-white/5 relative z-10">
        <div className="relative group">
            <div className="absolute inset-0 bg-omni-accent blur-lg opacity-40 group-hover:opacity-60 transition-opacity duration-500"></div>
            <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-omni-800 to-black border border-omni-accent/30 flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                <i className="fa-solid fa-infinity text-omni-accent text-2xl animate-pulse"></i>
            </div>
        </div>
        <div className="hidden md:block">
            <h1 className="text-2xl font-black text-white tracking-wider">
              Omni<span className="text-omni-accent">Core</span>
            </h1>
            <div className="text-[10px] text-gray-400 font-mono tracking-widest uppercase">Unified Intelligence</div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-8 px-4 space-y-3">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setMode(item.id)}
            className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 group relative overflow-hidden border
              ${currentMode === item.id 
                ? 'bg-gradient-to-r from-omni-800/80 to-black/50 border-omni-accent/50 shadow-[0_0_20px_rgba(0,210,255,0.15)]' 
                : 'bg-transparent border-transparent hover:bg-white/5 hover:border-white/5'
              }`}
          >
            {currentMode === item.id && (
               <div className="absolute inset-0 bg-gradient-to-r from-omni-accent/10 to-transparent opacity-50"></div>
            )}
            
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${currentMode === item.id ? 'bg-omni-accent text-omni-900 scale-110 shadow-lg shadow-omni-accent/20' : 'text-gray-400 group-hover:text-white group-hover:bg-white/10'}`}>
                <i className={`fa-solid ${item.icon} text-lg`}></i>
            </div>
            
            <div className="hidden md:block text-right flex-1 z-10">
              <div className={`font-bold text-md transition-colors ${currentMode === item.id ? 'text-white' : 'text-gray-400 group-hover:text-white'}`}>
                {item.label}
              </div>
              <div className={`text-[10px] transition-colors ${currentMode === item.id ? 'text-omni-accent/80' : 'text-gray-600 group-hover:text-gray-500'}`}>
                {item.desc}
              </div>
            </div>
            
            {/* Badge for memory */}
            {item.id === 'memory' && fileCount > 0 && (
              <span className="absolute top-3 left-3 md:static md:ml-auto min-w-[20px] h-5 flex items-center justify-center bg-omni-accent text-omni-900 text-[10px] font-bold px-1.5 rounded-full shadow-lg shadow-omni-accent/50 z-20">
                {fileCount}
              </span>
            )}
            
            {currentMode === item.id && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-12 bg-omni-accent rounded-r-full blur-[1px]"></div>
            )}
          </button>
        ))}
      </nav>

      <div className="p-6 bg-gradient-to-t from-[#0f0c29] to-transparent">
        <div className="bg-gradient-to-br from-omni-800/50 to-black/50 rounded-2xl p-1 border border-white/5 backdrop-blur-sm relative group overflow-hidden">
            <div className="absolute inset-0 bg-omni-accent/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <button 
              onClick={onOpenSettings}
              className="flex items-center justify-between w-full p-3 rounded-xl hover:bg-white/5 transition-colors group-hover:text-white"
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-black/40 flex items-center justify-center border border-white/10 text-gray-400 group-hover:text-omni-accent group-hover:border-omni-accent/50 transition-all">
                        <i className="fa-solid fa-gear text-sm"></i>
                    </div>
                    <div className="hidden md:block text-right">
                        <div className="text-xs font-bold text-gray-300">الإعدادات</div>
                    </div>
                </div>
                <div className="hidden md:block">
                    <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_10px_#22c55e] animate-pulse"></div>
                </div>
            </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
