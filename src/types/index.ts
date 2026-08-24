export type AIModel = 'GPT-4.1 Mini' | 'GPT-4.1' | 'Gemini 3.6 Flash' | 'Gemini 1.5 Pro';

export interface AppSettings {
  apiKey: string;
  selectedModel: AIModel;
  resumeFileName: string | null;
  resumeText: string;
  autoGenerate: boolean;
  systemPrompt: string;
  outputLanguage: string;
}

export interface AnswerResponse {
  question: string;
  answerSummary: string;
  bulletPoints: string[];
  codeSnippet?: {
    language: string;
    code: string;
  };
  timestamp: string;
}

export interface CodingSolutionResponse {
  problemTitle: string;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  keySteps: string[];
  timeComplexity: string;
  spaceComplexity: string;
  code: string;
  language: string;
  timestamp: string;
}

export interface AudioTranscriptState {
  isListening: boolean;
  transcript: string;
  lastQuestion: string;
}

declare global {
  interface Window {
    api?: {
      captureScreen: () => Promise<string | null>;
      selectAndParseResume: () => Promise<{ success: boolean; fileName?: string; text?: string; error?: string }>;
      resizeWindow: (height: number) => Promise<void>;
      onGlobalShortcut: (callback: (shortcut: 'answer' | 'screenshot') => void) => () => void;
    };
  }
}
