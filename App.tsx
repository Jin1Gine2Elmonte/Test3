
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import UnifiedWorkspace from './components/UnifiedWorkspace';
import VisualizerMode from './components/VisualizerMode';
import MemoryMode from './components/MemoryMode';
import SettingsModal from './components/SettingsModal';
import { ViewMode, FileContext, Message, OmniBackup } from './types';
import { hasApiKey } from './services/aiService';

const App: React.FC = () => {
  const [currentMode, setCurrentMode] = useState<ViewMode>('unified_core');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [keyCheckTrigger, setKeyCheckTrigger] = useState(0); 

  // --- Centralized State for Persistence & Portability ---
  
  // Files
  const [files, setFiles] = useState<FileContext[]>(() => {
    try {
      const saved = localStorage.getItem('omni_files');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  // Chat History (Unified)
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const saved = localStorage.getItem('omni_chat_messages');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  // Editor Content (Unified)
  const [editorContent, setEditorContent] = useState(() => {
    return localStorage.getItem('omni_story_content') || '';
  });

  // --- Persistence Effects ---
  useEffect(() => {
    localStorage.setItem('omni_files', JSON.stringify(files));
  }, [files]);

  useEffect(() => {
    localStorage.setItem('omni_chat_messages', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem('omni_story_content', editorContent);
  }, [editorContent]);

  // --- Initialization Check ---
  useEffect(() => {
    if (!hasApiKey()) {
      setShowSettingsModal(true);
    }
  }, [keyCheckTrigger]);

  const handleKeySaved = () => {
    setKeyCheckTrigger(prev => prev + 1);
  };

  const handleRestoreBackup = (backup: OmniBackup) => {
    if (backup.chatHistory) setMessages(backup.chatHistory);
    if (backup.storyContent !== undefined) setEditorContent(backup.storyContent);
    if (backup.files) setFiles(backup.files);
  };

  const renderContent = () => {
    switch (currentMode) {
      case 'unified_core':
        return (
          <UnifiedWorkspace 
            files={files} 
            editorContent={editorContent} 
            setEditorContent={setEditorContent}
            messages={messages}
            setMessages={setMessages}
          />
        );
      case 'visualizer':
        return <VisualizerMode />;
      case 'memory':
        return <MemoryMode files={files} setFiles={setFiles} />;
      default:
        return (
          <UnifiedWorkspace 
            files={files} 
            editorContent={editorContent} 
            setEditorContent={setEditorContent}
            messages={messages}
            setMessages={setMessages}
          />
        );
    }
  };

  return (
    <div className="flex h-screen bg-[#0f0c29] text-white overflow-hidden flex-row-reverse" dir="rtl">
      {/* Settings & Backup Modal */}
      {showSettingsModal && (
        <SettingsModal 
          onClose={() => setShowSettingsModal(false)} 
          onSaveKey={handleKeySaved}
          chatHistory={messages}
          storyContent={editorContent}
          files={files}
          onRestore={handleRestoreBackup}
        />
      )}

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
          onOpenSettings={() => setShowSettingsModal(true)}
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
