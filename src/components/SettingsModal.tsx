import React, { useState, useRef } from 'react';
import { AppSettings, AIModel } from '../types';
import { X, FileText, Upload, Check, Sparkles, Key, Cpu, User, ExternalLink, Edit3 } from 'lucide-react';

interface SettingsModalProps {
  settings: AppSettings;
  onSave: (newSettings: Partial<AppSettings>) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ settings, onSave, onClose }) => {
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [selectedModel, setSelectedModel] = useState<AIModel>(settings.selectedModel);
  const [autoGenerate, setAutoGenerate] = useState(settings.autoGenerate);
  const [resumeName, setResumeName] = useState<string | null>(settings.resumeFileName);
  const [resumeText, setResumeText] = useState<string>(settings.resumeText);
  const [isUploading, setIsUploading] = useState(false);
  const [showManualTextInput, setShowManualTextInput] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle native file selection dialog via Electron IPC
  const handleNativeFileUpload = async () => {
    if (window.api && typeof window.api.selectAndParseResume === 'function') {
      setIsUploading(true);
      try {
        const result = await window.api.selectAndParseResume();
        if (result.success && result.text) {
          setResumeName(result.fileName || 'MY_RESUME.pdf');
          setResumeText(result.text);
          onSave({ resumeFileName: result.fileName || 'MY_RESUME.pdf', resumeText: result.text });
        }
      } catch (err) {
        console.error('File upload error:', err);
      } finally {
        setIsUploading(false);
      }
    } else {
      // Trigger HTML file input fallback
      fileInputRef.current?.click();
    }
  };

  // Handle standard HTML File Input change (.pdf, .txt, .md)
  const handleHTMLFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setResumeName(file.name);
    setIsUploading(true);

    try {
      if (file.type === 'application/pdf') {
        const arrayBuffer = await file.arrayBuffer();
        // Extract basic readable text or raw content fallback
        const decoder = new TextDecoder('utf-8');
        const rawText = decoder.decode(arrayBuffer);
        // Extract plain words from PDF text stream
        const extracted = rawText.replace(/[^\x20-\x7E\n]/g, ' ').replace(/\s+/g, ' ');
        setResumeText(extracted.slice(0, 3000));
      } else {
        const text = await file.text();
        setResumeText(text);
      }
      onSave({ resumeFileName: file.name, resumeText });
    } catch (err) {
      console.error('Failed reading file:', err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveAll = () => {
    // Save to LocalStorage for persistence across app restarts
    localStorage.setItem('ghostpilot_api_key', apiKey);
    localStorage.setItem('ghostpilot_model', selectedModel);
    localStorage.setItem('ghostpilot_resume_name', resumeName || '');
    localStorage.setItem('ghostpilot_resume_text', resumeText);

    onSave({
      apiKey,
      selectedModel,
      autoGenerate,
      resumeFileName: resumeName,
      resumeText,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-parakeet-card border border-parakeet-border rounded-xl w-full max-w-md p-5 text-xs text-gray-200 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        {/* Hidden File Input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleHTMLFileChange}
          accept=".pdf,.txt,.md,.doc,.docx"
          className="hidden"
        />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-800 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <h2 className="font-semibold text-gray-100 text-sm">GhostPilot AI Settings</h2>
          </div>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* AI Provider & Model Settings */}
        <div className="space-y-2">
          <label className="flex items-center gap-1.5 font-medium text-gray-300">
            <Cpu className="w-3.5 h-3.5 text-indigo-400" />
            <span>AI Model Provider</span>
          </label>
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value as AIModel)}
            className="w-full bg-parakeet-dark border border-gray-700 rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-emerald-500"
          >
            <option value="GPT-4.1 Mini">OpenAI GPT-4o Mini (Fast & Accurate)</option>
            <option value="GPT-4.1">OpenAI GPT-4o (Maximum Quality)</option>
            <option value="Gemini 2.0 Flash">Google Gemini 2.0 Flash (Free API Tier)</option>
            <option value="Gemini 1.5 Pro">Google Gemini 1.5 Pro</option>
          </select>
        </div>

        {/* API Key Section */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-1.5 font-medium text-gray-300">
              <Key className="w-3.5 h-3.5 text-amber-400" />
              <span>API Key</span>
            </label>
            <a
              href={selectedModel.includes('Gemini') ? "https://aistudio.google.com/app/apikey" : "https://platform.openai.com/api-keys"}
              target="_blank"
              rel="noreferrer"
              className="text-[10px] text-emerald-400 hover:underline flex items-center gap-0.5"
            >
              <span>Get Free Key</span>
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </div>
          <input
            type="password"
            placeholder={selectedModel.includes('Gemini') ? "AIzaSy..." : "sk-..."}
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            className="w-full bg-parakeet-dark border border-gray-700 rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-emerald-500 font-mono"
          />
          <p className="text-[10px] text-gray-400">
            {apiKey ? '✓ API Key configured.' : '💡 Tip: You can get a free Gemini API key from Google AI Studio, or enter an OpenAI key.'}
          </p>
        </div>

        {/* Resume & Context Section */}
        <div className="space-y-2 border-t border-gray-800 pt-3">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-1.5 font-medium text-gray-300">
              <User className="w-3.5 h-3.5 text-purple-400" />
              <span>Candidate Resume & Background</span>
            </label>
            <button
              onClick={() => setShowManualTextInput(!showManualTextInput)}
              className="text-[10px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              <Edit3 className="w-3 h-3" />
              <span>{showManualTextInput ? 'Hide Text' : 'Paste Text Directly'}</span>
            </button>
          </div>

          {/* Upload Box */}
          <div className="flex items-center justify-between bg-parakeet-dark border border-gray-700 rounded-lg p-2.5">
            <div className="flex items-center gap-2 truncate">
              <FileText className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span className="truncate text-gray-200 font-medium">
                {resumeName ? resumeName : (resumeText ? 'Resume text loaded' : 'No resume uploaded yet')}
              </span>
            </div>
            <button
              onClick={handleNativeFileUpload}
              disabled={isUploading}
              className="flex items-center gap-1 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 border border-gray-600 rounded-lg text-emerald-400 font-medium transition-all text-[11px]"
            >
              <Upload className="w-3 h-3" />
              <span>{isUploading ? 'Uploading...' : (resumeName || resumeText ? 'Change File' : 'Upload Resume')}</span>
            </button>
          </div>

          {/* Direct Text Paste Textarea */}
          {showManualTextInput && (
            <div className="space-y-1 pt-1">
              <span className="text-[10px] text-gray-400">Paste your resume text or bio:</span>
              <textarea
                rows={4}
                value={resumeText}
                onChange={(e) => {
                  setResumeText(e.target.value);
                  if (!resumeName) setResumeName('Pasted Resume Context');
                }}
                placeholder="Paste your skills, past experience, and projects here..."
                className="w-full bg-parakeet-dark border border-gray-700 rounded-lg p-2 text-[11px] text-gray-200 focus:outline-none focus:border-emerald-500 font-sans resize-none"
              />
            </div>
          )}

          {resumeText && !showManualTextInput && (
            <p className="text-[10px] text-emerald-400 italic">
              ✓ Active Resume Context ({resumeText.length} chars). Answers will sound authentic to your experience.
            </p>
          )}
        </div>

        {/* Behavior Toggles */}
        <div className="space-y-2 border-t border-gray-800 pt-3">
          <label className="flex items-center gap-2 cursor-pointer text-gray-300">
            <input
              type="checkbox"
              checked={autoGenerate}
              onChange={(e) => setAutoGenerate(e.target.checked)}
              className="accent-emerald-500 rounded w-3.5 h-3.5"
            />
            <span>Auto-generate answer on keyboard shortcut</span>
          </label>
        </div>

        {/* Save Actions */}
        <div className="flex items-center justify-end gap-2 border-t border-gray-800 pt-3">
          <button
            onClick={onClose}
            className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleSaveAll}
            className="flex items-center gap-1 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-semibold shadow-sm"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Save & Apply</span>
          </button>
        </div>
      </div>
    </div>
  );
};
