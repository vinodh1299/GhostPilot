import React, { useState, useEffect } from 'react';
import { HeaderBar } from './components/HeaderBar';
import { AnswerView } from './components/AnswerView';
import { ScreenshotView } from './components/ScreenshotView';
import { SettingsModal } from './components/SettingsModal';
import { AppSettings, AnswerResponse, CodingSolutionResponse, AIModel } from './types';
import { aiService } from './services/aiService';
import { audioService } from './services/audioService';
import { ocrService } from './services/ocrService';
import { resumeService } from './services/resumeService';
import { Loader2 } from 'lucide-react';

export const App: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings>({
    apiKey: '',
    selectedModel: 'Gemini 3.6 Flash',
    resumeFileName: null,
    resumeText: '',
    autoGenerate: true,
    systemPrompt: 'You are an expert technical candidate in a live coding interview.',
    outputLanguage: 'English',
  });

  // Load saved settings from LocalStorage or environment
  useEffect(() => {
    const savedKey = localStorage.getItem('ghostpilot_api_key') || (import.meta as any).env?.VITE_GEMINI_API_KEY || '';
    const savedModel = (localStorage.getItem('ghostpilot_model') as AIModel) || 'Gemini 3.6 Flash';
    const savedResumeName = localStorage.getItem('ghostpilot_resume_name') || null;
    const savedResumeText = localStorage.getItem('ghostpilot_resume_text') || '';

    if (savedResumeText) {
      resumeService.setResume(savedResumeText, savedResumeName || undefined);
    }

    setSettings((prev) => ({
      ...prev,
      apiKey: savedKey,
      selectedModel: savedModel,
      resumeFileName: savedResumeName,
      resumeText: savedResumeText,
    }));
  }, []);

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [activeView, setActiveView] = useState<'none' | 'answer' | 'screenshot'>('none');
  const [answerData, setAnswerData] = useState<AnswerResponse | null>(null);
  const [codingData, setCodingData] = useState<CodingSolutionResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Subscribe to audio transcript changes
  useEffect(() => {
    const unsubscribe = audioService.subscribe((state) => {
      setIsListening(state.isListening);
      setTranscript(state.transcript);
    });
    return unsubscribe;
  }, []);

  // Sync window size when view changes
  useEffect(() => {
    if (window.api && typeof window.api.resizeWindow === 'function') {
      const height = activeView === 'none' ? 64 : 520;
      window.api.resizeWindow(height);
    }
  }, [activeView]);

  // Listen for native Electron global hotkeys (Cmd+Enter / Cmd+Shift+S)
  useEffect(() => {
    if (window.api && typeof window.api.onGlobalShortcut === 'function') {
      const cleanup = window.api.onGlobalShortcut((shortcut) => {
        if (shortcut === 'answer') {
          handleTriggerAnswer();
        } else if (shortcut === 'screenshot') {
          handleTriggerScreenshot();
        }
      });
      return cleanup;
    }
  }, [transcript, settings]);

  const handleToggleAudio = () => {
    const nextListening = audioService.toggleListening();
    setIsListening(nextListening);
  };

  const handleTriggerAnswer = async () => {
    setIsLoading(true);
    setActiveView('answer');
    try {
      const questionToUse = transcript || 'Explain Big O notation with a simple example.';
      const resumeContext = resumeService.getResumeText() || settings.resumeText;
      const response = await aiService.generateAnswer(
        questionToUse,
        resumeContext,
        settings.apiKey,
        settings.selectedModel
      );
      setAnswerData(response);
    } catch (err) {
      console.error('Answer generation error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTriggerScreenshot = async () => {
    setIsLoading(true);
    setActiveView('screenshot');
    try {
      const imageData = await ocrService.captureScreen();
      const response = await aiService.solveCodingProblem(
        imageData,
        settings.apiKey,
        settings.selectedModel
      );
      setCodingData(response);
    } catch (err) {
      console.error('Screenshot solution error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveSettings = (newSettings: Partial<AppSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      if (newSettings.resumeText !== undefined) {
        resumeService.setResume(newSettings.resumeText, newSettings.resumeFileName || undefined);
      }
      return updated;
    });
  };

  const handleClear = () => {
    setActiveView('none');
    setAnswerData(null);
    setCodingData(null);
  };

  return (
    <div className="w-full h-full p-2">
      {/* Floating Toolbar Header */}
      <HeaderBar
        isListening={isListening}
        onToggleAudio={handleToggleAudio}
        onTriggerAnswer={handleTriggerAnswer}
        onTriggerScreenshot={handleTriggerScreenshot}
        onOpenSettings={() => setShowSettings(true)}
        onClear={handleClear}
        isLoading={isLoading}
      />

      {/* Loading Overlay */}
      {isLoading && (
        <div className="mt-2 bg-parakeet-card/90 border border-parakeet-border rounded-xl p-4 flex items-center justify-center gap-2 text-xs text-emerald-400 font-medium animate-pulse">
          <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
          <span>Generating AI Response...</span>
        </div>
      )}

      {/* Answer View */}
      {!isLoading && activeView === 'answer' && answerData && (
        <AnswerView data={answerData} />
      )}

      {/* Screenshot Coding View */}
      {!isLoading && activeView === 'screenshot' && codingData && (
        <ScreenshotView data={codingData} />
      )}

      {/* Settings Modal */}
      {showSettings && (
        <SettingsModal
          settings={settings}
          onSave={handleSaveSettings}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
};
