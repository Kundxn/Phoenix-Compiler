import React, { useState, useEffect, useRef } from 'react';
import { 
  Terminal, 
  Trash2, 
  Copy, 
  Check, 
  Clock, 
  Cpu, 
  AlertCircle, 
  CheckCircle2, 
  Send,
  Sparkles,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { ExecutionResult } from '../types';

interface ConsoleOutputProps {
  result: ExecutionResult | null;
  isRunning: boolean;
  onClear: () => void;
  isDark: boolean;
  onSendStdin?: (input: string) => void;
}

export const ConsoleOutput: React.FC<ConsoleOutputProps> = ({
  result,
  isRunning,
  onClear,
  isDark,
  onSendStdin,
}) => {
  const [copied, setCopied] = useState(false);
  const [interactiveInput, setInteractiveInput] = useState('');
  const outputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [result, isRunning]);

  const handleCopy = () => {
    if (result) {
      const fullText = (result.output ? result.output + '\n' : '') + (result.error || '');
      navigator.clipboard.writeText(fullText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  const handleInteractiveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (interactiveInput.trim() && onSendStdin) {
      onSendStdin(interactiveInput);
      setInteractiveInput('');
    }
  };

  const getStatusBadge = () => {
    if (!result) return null;

    switch (result.status) {
      case 'SUCCESS':
        return (
          <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            SUCCESS
          </span>
        );
      case 'TIMEOUT':
        return (
          <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
            <Clock className="w-3 h-3 text-amber-400" />
            TIME LIMIT EXCEEDED
          </span>
        );
      case 'COMPILATION_ERROR':
        return (
          <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">
            <AlertCircle className="w-3 h-3 text-rose-400" />
            COMPILATION ERROR
          </span>
        );
      case 'ERROR':
      default:
        return (
          <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-500/15 text-red-400 border border-red-500/30">
            <AlertCircle className="w-3 h-3 text-red-400" />
            RUNTIME ERROR
          </span>
        );
    }
  };

  return (
    <div className={`w-full h-full flex flex-col font-mono select-text transition-colors ${
      isDark ? 'bg-[#0F172A] text-slate-200' : 'bg-[#fafafa] text-slate-900'
    }`}>
      {/* Console Top Toolbar */}
      <div className={`h-10 px-3 border-b flex items-center justify-between text-xs select-none transition-colors ${
        isDark ? 'bg-[#1E293B] border-slate-800' : 'bg-slate-100 border-slate-200'
      }`}>
        <div className="flex items-center gap-2">
          <Terminal className="w-3.5 h-3.5 text-blue-400" />
          <span className="font-semibold text-xs tracking-wide text-slate-200">STDOUT / STDERR</span>
          {getStatusBadge()}
        </div>

        <div className="flex items-center gap-1">
          {result && (
            <div className="hidden sm:flex items-center gap-3 text-[11px] text-slate-400 mr-2">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-amber-400" />
                {result.executionTime}
              </span>
              {result.memory && (
                <span className="flex items-center gap-1">
                  <Cpu className="w-3 h-3 text-blue-400" />
                  {result.memory}
                </span>
              )}
            </div>
          )}

          {result && (
            <button
              onClick={handleCopy}
              className="p-1.5 rounded hover:bg-slate-700/60 text-slate-400 hover:text-slate-200 transition-colors"
              title="Copy Output"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          )}

          <button
            onClick={onClear}
            className="p-1.5 rounded hover:bg-slate-700/60 text-slate-400 hover:text-slate-200 transition-colors"
            title="Clear Console"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Console Output Area */}
      <div 
        ref={outputRef}
        className="flex-1 p-4 overflow-y-auto text-xs leading-relaxed font-mono whitespace-pre-wrap selection:bg-blue-500/30"
      >
        {isRunning ? (
          <div className="flex items-center gap-3 py-8 text-blue-400">
            <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <span className="font-medium animate-pulse">
              Spawning isolated Docker sandbox container & executing code...
            </span>
          </div>
        ) : !result ? (
          /* Empty placeholder directly mimicking OneCompiler screenshot */
          <div className="h-full flex flex-col items-center justify-center text-center select-none py-16 opacity-60">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center mb-3 border border-blue-500/20">
              <span className="text-xl font-bold">&gt;_</span>
            </div>
            <p className="font-semibold text-sm tracking-wide text-slate-300">Live Console</p>
            <p className="text-xs text-slate-500 mt-1">Click Run to execute code</p>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Standard Output (stdout) */}
            {result.output && (
              <div className="text-emerald-400 font-mono">
                {result.output}
              </div>
            )}

            {/* Standard Error (stderr) */}
            {result.error && (
              <div className={`p-3 rounded-lg border font-mono text-xs ${
                isDark 
                  ? 'bg-rose-950/20 border-rose-800/40 text-rose-300' 
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}>
                <div className="flex items-center gap-1.5 font-bold mb-1 text-rose-400">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Execution Diagnostic Log:</span>
                </div>
                <div>{result.error}</div>
              </div>
            )}

            {/* Execution summary footer */}
            <div className="pt-3 mt-3 border-t border-slate-800 text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span>Process exited with code: {result.exitCode ?? 0}</span>
                <span>•</span>
                <span>Sandbox: 128MB / 0.5 CPU</span>
              </div>
              <div>Execution duration: {result.executionTime}</div>
            </div>
          </div>
        )}
      </div>

      {/* Interactive STDIN bottom bar */}
      <form onSubmit={handleInteractiveSubmit} className={`p-2 border-t flex items-center gap-2 ${
        isDark ? 'bg-[#1E293B] border-slate-800' : 'bg-slate-100 border-slate-200'
      }`}>
        <span className="text-blue-400 text-xs font-bold pl-1">&gt;</span>
        <input
          type="text"
          value={interactiveInput}
          onChange={(e) => setInteractiveInput(e.target.value)}
          placeholder="Send interactive stdin line (e.g. user input)..."
          className={`flex-1 bg-transparent text-xs outline-none px-2 py-1 placeholder:text-slate-500 ${
            isDark ? 'text-slate-200' : 'text-slate-800'
          }`}
        />
        <button
          type="submit"
          disabled={!interactiveInput.trim()}
          className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-xs font-medium transition-all"
        >
          <Send className="w-3 h-3" />
        </button>
      </form>
    </div>
  );
};
