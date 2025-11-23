import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatInterface from './components/ChatInterface';
import StoryMode from './components/StoryMode';
import VisualizerMode from './components/VisualizerMode';
import MemoryMode from './components/MemoryMode';
import { ViewMode, FileContext } from './types';

const App: React.FC = () => {
  const [currentMode, setCurrentMode] = useState<ViewMode>('chat');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Persistent File Storage
  const [files, setFiles] = useState<FileContext[]>(() => {
    try {
      const savedFiles = localStorage.getItem('omni_files');
      return savedFiles ? JSON.parse(savedFiles) : [];
    } catch (error) {
      console.error("Failed to load files from storage", error);
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('omni_files', JSON.stringify(files));
    } catch (error) {
      console.error("Storage quota exceeded or error saving files", error);
      // Optional: Alert user if storage is full
    }
  }, [files]);

  const renderContent = () => {
    switch (currentMode) {
      case 'chat':
        return <ChatInterface files={files} />;
      case 'writer':
        return <StoryMode files={files} />;
      case 'visualizer':
        return <VisualizerMode />;
      case 'memory':
        return <MemoryMode files={files} setFiles={setFiles} />;
      default:
        return <ChatInterface files={files} />;
    }
  };

  return (
    <div className="flex h-screen bg-[#0f0c29] text-white overflow-hidden flex-row-reverse" dir="rtl">
      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-black/80 z-40 md:hidden" onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* Sidebar Wrapper (Right Side for RTL) */}
      <div className={`fixed inset-y-0 right-0 z-50 transform md:relative md:translate-x-0 transition-transform duration-300 ${
        mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
      }`}>
        <Sidebar 
          currentMode={currentMode} 
          setMode={(mode) => {
            setCurrentMode(mode);
            setMobileMenuOpen(false);
          }} 
          fileCount={files.length}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full w-full relative">
        {/* Mobile Header */}
        <div className="md:hidden flex items-center p-4 bg-omni-900 border-b border-omni-700 justify-between">
           <div className="flex items-center gap-4">
              <button onClick={() => setMobileMenuOpen(true)} className="text-white">
                <i className="fa-solid fa-bars text-xl"></i>
              </button>
              <span className="font-bold text-omni-accent text-lg">OmniCore</span>
           </div>
        </div>

        <main className="flex-1 overflow-hidden relative">
           {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;