
export enum ModelType {
  REASONING = 'gemini-3-pro-preview',
  CREATIVE = 'gemini-3-pro-preview',
  VISUAL = 'gemini-2.5-flash-image', // Nano Banana
  FAST = 'gemini-2.5-flash'
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  image?: string; // base64
  isThinking?: boolean;
  timestamp: number;
}

export interface FileContext {
  id: string;
  name: string;
  type: string;
  content: string; // Extracted text content
  size: number;
}

export interface AppState {
  chatHistory: Message[];
  writerContent: string;
  files: FileContext[];
  generatedImages: string[];
}

export interface OmniBackup {
  version: number;
  timestamp: number;
  chatHistory: Message[];
  storyContent: string;
  files: FileContext[];
}

export type ViewMode = 'unified_core' | 'visualizer' | 'memory';
