import React from 'react';
import { Mic, MicOff, Settings, CornerDownLeft, Command, Camera, ShieldCheck, Sparkles, Trash2 } from 'lucide-react';

interface HeaderBarProps {
  isListening: boolean;
  onToggleAudio: () => void;
  onTriggerAnswer: () => void;
  onTriggerScreenshot: () => void;
  onOpenSettings: () => void;
  onClear: () => void;
  isLoading?: boolean;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  isListening,
  onToggleAudio,
  onTriggerAnswer,
  onTriggerScreenshot,
  onOpenSettings,
  onClear,
  isLoading = false,
}) => {
  return (
    <div className="flex items-center justify-between px-3 py-2 bg-parakeet-dark/95 backdrop-blur border border-parakeet-border rounded-xl shadow-2xl text-xs text-gray-200 select-none drag-header">
      {/* Left: App Logo & Status */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded-lg border border-emerald-500/20 font-medium">
          <div className="w-4 h-4 rounded-full bg-emerald-500/20 flex items-center justify-center">
            <Sparkles className="w-2.5 h-2.5 text-emerald-400" />
          </div>
          <span className="font-semibold tracking-wide">GhostPilot AI</span>
        </div>

        {/* Screen Protection Status */}
        <div 
          className="flex items-center gap-1 text-gray-400 hover:text-emerald-400 transition-colors cursor-help px-1.5 py-1"
          title="Stealth Mode: Window is hidden from screen capture during screen shares"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
        </div>

        {/* Mic Toggle Button */}
        <button
          onClick={onToggleAudio}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-all ${
            isListening
              ? 'bg-red-500/15 border-red-500/30 text-red-400 animate-pulse'
              : 'bg-parakeet-card border-parakeet-border text-gray-300 hover:bg-gray-800'
          }`}
          title={isListening ? 'Audio Listening Active' : 'Audio Listening Off'}
        >
          {isListening ? (
            <>
              <Mic className="w-3.5 h-3.5 text-red-400" />
              <span className="font-medium text-[11px]">Listening...</span>
            </>
          ) : (
            <>
              <MicOff className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-[11px] text-gray-400">Audio Off</span>
            </>
          )}
        </button>
      </div>

      {/* Middle: Action Buttons */}
      <div className="flex items-center gap-1.5">
        {/* Answer Button */}
        <button
          onClick={onTriggerAnswer}
          disabled={isLoading}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-semibold rounded-lg shadow-sm transition-all disabled:opacity-50"
        >
          <span>Answer</span>
          <div className="flex items-center text-[10px] opacity-80 bg-emerald-700/50 px-1 rounded">
            <Command className="w-2.5 h-2.5" />
            <CornerDownLeft className="w-2.5 h-2.5" />
          </div>
        </button>

        {/* Screenshot Button */}
        <button
          onClick={onTriggerScreenshot}
          disabled={isLoading}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 active:bg-gray-900 border border-gray-700 text-gray-200 font-medium rounded-lg transition-all disabled:opacity-50"
        >
          <Camera className="w-3.5 h-3.5 text-indigo-400" />
          <span>Screenshot</span>
          <div className="flex items-center text-[10px] text-gray-400 bg-gray-900/60 px-1 rounded">
            <Command className="w-2.5 h-2.5" />
            <span>⇧S</span>
          </div>
        </button>
      </div>

      {/* Right: Controls */}
      <div className="flex items-center gap-1">
        <button
          onClick={onClear}
          className="p-1.5 text-gray-400 hover:text-gray-200 hover:bg-gray-800 rounded-lg transition-colors"
          title="Clear view"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onOpenSettings}
          className="p-1.5 text-gray-400 hover:text-gray-200 hover:bg-gray-800 rounded-lg transition-colors"
          title="Settings"
        >
          <Settings className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
