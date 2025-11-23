
import { OmniBackup, Message, FileContext } from '../types';

export const createBackup = (
  chatHistory: Message[],
  storyContent: string,
  files: FileContext[]
): void => {
  const backup: OmniBackup = {
    version: 1,
    timestamp: Date.now(),
    chatHistory,
    storyContent,
    files
  };

  const dataStr = JSON.stringify(backup, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `omnicore-brain-${new Date().toISOString().slice(0, 10)}.omni.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const parseBackup = (file: File): Promise<OmniBackup> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        // Basic validation
        if (!json.timestamp || !Array.isArray(json.chatHistory)) {
          throw new Error("Invalid backup format");
        }
        resolve(json as OmniBackup);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = reject;
    reader.readAsText(file);
  });
};
