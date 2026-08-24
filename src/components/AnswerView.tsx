import React, { useState } from 'react';
import { AnswerResponse } from '../types';
import { HelpCircle, Check, Copy, Code2, Sparkles } from 'lucide-react';

interface AnswerViewProps {
  data: AnswerResponse;
}

export const AnswerView: React.FC<AnswerViewProps> = ({ data }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const textToCopy = `Question: ${data.question}\n\nSummary:\n${data.answerSummary}\n\nKey Points:\n` +
      data.bulletPoints.map(p => `- ${p}`).join('\n') +
      (data.codeSnippet ? `\n\nCode (${data.codeSnippet.language}):\n${data.codeSnippet.code}` : '');
    
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mt-2 bg-parakeet-card/95 border border-parakeet-border rounded-xl p-4 text-xs text-gray-200 shadow-xl space-y-3.5 max-h-[480px] overflow-y-auto">
      {/* Header Question */}
      <div className="flex items-start justify-between gap-2 border-b border-gray-800 pb-2.5">
        <div className="flex items-start gap-2">
          <div className="p-1 rounded-md bg-purple-500/10 text-purple-400 mt-0.5">
            <HelpCircle className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Question</div>
            <h3 className="font-semibold text-gray-100 text-sm leading-snug">{data.question}</h3>
          </div>
        </div>

        <button
          onClick={handleCopy}
          className="flex items-center gap-1 text-[11px] text-gray-400 hover:text-emerald-400 bg-gray-800/80 hover:bg-gray-800 px-2 py-1 rounded border border-gray-700 transition-all"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      {/* Answer Summary */}
      <div className="flex items-start gap-2 bg-emerald-500/5 border border-emerald-500/20 rounded-lg p-2.5">
        <Sparkles className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-emerald-400 mr-1.5">Answer:</span>
          <span className="text-gray-200 leading-relaxed">{data.answerSummary}</span>
        </div>
      </div>

      {/* Key Bullet Points */}
      <div className="space-y-2">
        <div className="font-medium text-gray-400 text-[11px] uppercase tracking-wider">Key Concepts & Points</div>
        <ul className="space-y-1.5">
          {data.bulletPoints.map((point, index) => (
            <li key={index} className="flex items-start gap-2 text-gray-300">
              <span className="text-emerald-400 font-bold mt-0.5">•</span>
              <span className="leading-relaxed">{point}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Optional Code Snippet */}
      {data.codeSnippet && (
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-gray-400 text-[11px]">
            <div className="flex items-center gap-1 font-medium">
              <Code2 className="w-3.5 h-3.5 text-indigo-400" />
              <span className="uppercase">{data.codeSnippet.language} Example</span>
            </div>
          </div>
          <div className="bg-parakeet-dark/90 border border-gray-800 rounded-lg p-3 font-mono text-[11px] text-emerald-300 overflow-x-auto">
            <pre>{data.codeSnippet.code}</pre>
          </div>
        </div>
      )}
    </div>
  );
};
