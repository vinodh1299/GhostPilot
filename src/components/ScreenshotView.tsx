import React, { useState } from 'react';
import { CodingSolutionResponse } from '../types';
import { Code, Check, Copy, Clock, Database, Layers } from 'lucide-react';

interface ScreenshotViewProps {
  data: CodingSolutionResponse;
}

export const ScreenshotView: React.FC<ScreenshotViewProps> = ({ data }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(data.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mt-2 bg-parakeet-card/95 border border-parakeet-border rounded-xl p-4 text-xs text-gray-200 shadow-xl space-y-3.5 max-h-[480px] overflow-y-auto">
      {/* Header */}
      <div className="flex items-start justify-between border-b border-gray-800 pb-2.5">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-100 text-sm">{data.problemTitle}</span>
            {data.difficulty && (
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                data.difficulty === 'Easy' ? 'bg-emerald-500/20 text-emerald-400' :
                data.difficulty === 'Medium' ? 'bg-amber-500/20 text-amber-400' :
                'bg-red-500/20 text-red-400'
              }`}>
                {data.difficulty}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 mt-1.5 text-[11px] text-gray-400">
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-indigo-400" />
              <span>Time: <strong className="text-gray-200">{data.timeComplexity}</strong></span>
            </div>
            <div className="flex items-center gap-1">
              <Database className="w-3 h-3 text-purple-400" />
              <span>Space: <strong className="text-gray-200">{data.spaceComplexity}</strong></span>
            </div>
          </div>
        </div>

        <button
          onClick={handleCopy}
          className="flex items-center gap-1 text-[11px] text-gray-400 hover:text-emerald-400 bg-gray-800/80 hover:bg-gray-800 px-2 py-1 rounded border border-gray-700 transition-all"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? 'Copied Code' : 'Copy Code'}</span>
        </button>
      </div>

      {/* Key Solution Steps */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 font-medium text-gray-400 text-[11px] uppercase tracking-wider">
          <Layers className="w-3.5 h-3.5 text-emerald-400" />
          <span>Key Algorithm Steps</span>
        </div>
        <ol className="list-decimal list-inside space-y-1 text-gray-300 pl-1 leading-relaxed">
          {data.keySteps.map((step, idx) => (
            <li key={idx} className="marker:text-emerald-400 marker:font-semibold">
              <span className="ml-1">{step}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Code Solution Block */}
      <div className="space-y-1.5 pt-1">
        <div className="flex items-center justify-between text-gray-400 text-[11px]">
          <div className="flex items-center gap-1 font-medium">
            <Code className="w-3.5 h-3.5 text-indigo-400" />
            <span className="uppercase">{data.language} Solution Code</span>
          </div>
        </div>
        <div className="bg-parakeet-dark/95 border border-gray-800 rounded-lg p-3 font-mono text-[11px] text-emerald-300 overflow-x-auto">
          <pre>{data.code}</pre>
        </div>
      </div>
    </div>
  );
};
