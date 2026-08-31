import React, { useState } from 'react';
import { 
  Sparkles, 
  Wrench, 
  Zap, 
  HelpCircle, 
  Send, 
  Check, 
  ArrowRight, 
  Copy, 
  AlertTriangle,
  Lightbulb,
  Clock,
  Cpu
} from 'lucide-react';
import { AiExplanation, SupportedLanguage } from '../types';

interface AiAgentPanelProps {
  code: string;
  language: SupportedLanguage;
  lastError?: string;
  onApplyCode: (newCode: string) => void;
  isDark: boolean;
}

export const AiAgentPanel: React.FC<AiAgentPanelProps> = ({
  code,
  language,
  lastError,
  onApplyCode,
  isDark,
}) => {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AiExplanation | null>(null);
  const [userPrompt, setUserPrompt] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [applied, setApplied] = useState(false);

  const handleRequest = async (actionType: 'explain' | 'fix' | 'optimize' | 'custom') => {
    setLoading(true);
    setApplied(false);

    try {
      const response = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          language,
          error: actionType === 'fix' ? lastError : undefined,
          queryType: actionType,
          customPrompt: actionType === 'custom' ? userPrompt : undefined,
        }),
      });

      const data = await response.json();
      if (data.success && data.analysis) {
        setAnalysis(data.analysis);
      }
    } catch (err) {
      console.error('AI call failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    if (analysis?.fixedCode) {
      onApplyCode(analysis.fixedCode);
      setApplied(true);
      setTimeout(() => setApplied(false), 2000);
    }
  };

  const handleCopy = () => {
    if (analysis?.fixedCode) {
      navigator.clipboard.writeText(analysis.fixedCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1500);
    }
  };

  return (
    <div className={`w-full h-full flex flex-col font-sans select-text transition-colors ${
      isDark ? 'bg-[#0F172A] text-slate-200' : 'bg-[#fafafa] text-slate-900'
    }`}>
      {/* Top Bar */}
      <div className={`h-10 px-3 border-b flex items-center justify-between text-xs select-none ${
        isDark ? 'bg-[#1E293B] border-slate-800' : 'bg-slate-100 border-slate-200'
      }`}>
        <div className="flex items-center gap-1.5 font-bold text-emerald-400">
          <Sparkles className="w-4 h-4" />
          <span>Gemini AI Code Agent</span>
        </div>
        <span className="text-[11px] text-slate-400 font-mono">gemini-3.7-flash</span>
      </div>

      {/* Quick Action Chips */}
      <div className={`p-3 border-b flex flex-wrap gap-2 ${
        isDark ? 'bg-[#1E293B] border-slate-800' : 'bg-white border-slate-200'
      }`}>
        <button
          onClick={() => handleRequest('explain')}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25 transition-colors disabled:opacity-50"
        >
          <Lightbulb className="w-3.5 h-3.5" />
          <span>Explain Code</span>
        </button>

        <button
          onClick={() => handleRequest('fix')}
          disabled={loading}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 ${
            lastError
              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 hover:bg-rose-500/30 animate-pulse'
              : 'bg-amber-500/15 text-amber-400 border border-amber-500/30 hover:bg-amber-500/25'
          }`}
        >
          <Wrench className="w-3.5 h-3.5" />
          <span>{lastError ? 'Fix Last Error' : 'Check for Bugs'}</span>
        </button>

        <button
          onClick={() => handleRequest('optimize')}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-500/15 text-blue-400 border border-blue-500/30 hover:bg-blue-500/25 transition-colors disabled:opacity-50"
        >
          <Zap className="w-3.5 h-3.5 text-blue-400" />
          <span>Optimize Complexity</span>
        </button>
      </div>

      {/* Results Body */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-3 text-emerald-400">
            <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs font-medium animate-pulse">
              Gemini AI analyzing your {language.toUpperCase()} code...
            </p>
          </div>
        ) : !analysis ? (
          <div className="py-12 text-center text-slate-400 flex flex-col items-center justify-center">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-3">
              <Sparkles className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-slate-200">AI Code Assistant Ready</p>
            <p className="text-xs max-w-xs mt-1 text-slate-400">
              Select one of the actions above or ask any custom question about your code.
            </p>
          </div>
        ) : (
          <div className="space-y-4 text-xs">
            {/* Overview / Explanation */}
            {analysis.explanation && (
              <div className={`p-3.5 rounded-xl border leading-relaxed ${
                isDark ? 'bg-[#1E293B] border-slate-700 text-slate-200' : 'bg-white border-slate-200'
              }`}>
                <h4 className="font-bold text-slate-100 mb-1.5 flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                  Code Explanation:
                </h4>
                <p className="text-slate-300">{analysis.explanation}</p>
              </div>
            )}

            {/* Complexity badges */}
            {(analysis.timeComplexity || analysis.spaceComplexity) && (
              <div className="grid grid-cols-2 gap-2">
                {analysis.timeComplexity && (
                  <div className={`p-3 rounded-xl border flex items-center gap-2.5 ${
                    isDark ? 'bg-[#1E293B] border-slate-700' : 'bg-white border-slate-200'
                  }`}>
                    <Clock className="w-4 h-4 text-blue-400" />
                    <div>
                      <div className="text-[10px] text-slate-400">Time Complexity</div>
                      <div className="font-mono font-bold text-blue-400">{analysis.timeComplexity}</div>
                    </div>
                  </div>
                )}
                {analysis.spaceComplexity && (
                  <div className={`p-3 rounded-xl border flex items-center gap-2.5 ${
                    isDark ? 'bg-[#1E293B] border-slate-700' : 'bg-white border-slate-200'
                  }`}>
                    <Cpu className="w-4 h-4 text-indigo-400" />
                    <div>
                      <div className="text-[10px] text-slate-400">Space Complexity</div>
                      <div className="font-mono font-bold text-indigo-400">{analysis.spaceComplexity}</div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Suggestions / Bugs */}
            {analysis.suggestions && analysis.suggestions.length > 0 && (
              <div className={`p-3.5 rounded-xl border ${
                isDark ? 'bg-[#1E293B] border-slate-700' : 'bg-white border-slate-200'
              }`}>
                <h4 className="font-bold text-slate-100 mb-2">Suggestions & Observations:</h4>
                <ul className="space-y-1.5 pl-4 list-disc text-slate-300">
                  {analysis.suggestions.map((sug, i) => (
                    <li key={i}>{sug}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Fixed / Suggested Code */}
            {analysis.fixedCode && (
              <div className={`p-3.5 rounded-xl border space-y-2.5 ${
                isDark ? 'bg-[#1E293B] border-slate-700' : 'bg-white border-slate-200'
              }`}>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-100">Recommended Code Fix:</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={handleCopy}
                      className="px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-medium flex items-center gap-1 text-slate-200"
                    >
                      {copiedCode ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>Copy</span>
                    </button>
                    <button
                      onClick={handleApply}
                      className="px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-[11px] font-bold text-white flex items-center gap-1 shadow-sm"
                    >
                      {applied ? <Check className="w-3 h-3" /> : <ArrowRight className="w-3 h-3" />}
                      <span>{applied ? 'Applied!' : 'Apply to Editor'}</span>
                    </button>
                  </div>
                </div>
                <pre className="p-3 rounded-lg bg-[#0F172A] font-mono text-[11px] overflow-x-auto text-emerald-300 max-h-48 border border-slate-800">
                  {analysis.fixedCode}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Interactive Ask AI Form */}
      <form 
        onSubmit={(e) => {
          e.preventDefault();
          if (userPrompt.trim()) handleRequest('custom');
        }}
        className={`p-2.5 border-t flex items-center gap-2 ${
          isDark ? 'bg-[#1E293B] border-slate-800' : 'bg-slate-100 border-slate-200'
        }`}
      >
        <input
          type="text"
          value={userPrompt}
          onChange={(e) => setUserPrompt(e.target.value)}
          placeholder="Ask AI anything (e.g. 'How do I add error handling?')..."
          className={`flex-1 text-xs outline-none px-3 py-1.5 rounded-lg border ${
            isDark 
              ? 'bg-[#0F172A] border-slate-700 text-slate-200 placeholder:text-slate-500 focus:border-blue-500' 
              : 'bg-white border-slate-300 text-slate-800'
          }`}
        />
        <button
          type="submit"
          disabled={!userPrompt.trim() || loading}
          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Ask</span>
        </button>
      </form>
    </div>
  );
};
