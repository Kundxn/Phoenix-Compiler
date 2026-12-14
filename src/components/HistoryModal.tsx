import React from 'react';
import { X, History, Trash2, CheckCircle2, AlertCircle, Clock, Play } from 'lucide-react';
import { ExecutionResult } from '../types';
import { LANGUAGES } from '../data/languages';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: ExecutionResult[];
  onClearHistory: () => void;
  onLoadResult: (res: ExecutionResult) => void;
  isDark: boolean;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  isOpen,
  onClose,
  history,
  onClearHistory,
  onLoadResult,
  isDark,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className={`w-full max-w-xl rounded-2xl shadow-2xl flex flex-col overflow-hidden border max-h-[80vh] ${
          isDark ? 'bg-[#0F172A] border-slate-800 text-slate-100' : 'bg-white border-slate-300 text-slate-900'
        }`}
      >
        {/* Header */}
        <div
          className={`px-6 py-4 border-b flex items-center justify-between ${
            isDark ? 'bg-[#1E293B] border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <History className="w-5 h-5 text-blue-400" />
            <h3 className="font-bold text-base text-slate-100">Execution History</h3>
          </div>
          <div className="flex items-center gap-2">
            {history.length > 0 && (
              <button
                onClick={onClearHistory}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-700/60 text-slate-400 hover:text-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-3 flex-1">
          {history.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs space-y-2">
              <History className="w-8 h-8 mx-auto opacity-40" />
              <p className="font-medium text-slate-300">No executions yet</p>
              <p>Run your code to track outputs, errors, and execution durations here.</p>
            </div>
          ) : (
            history.map((item, idx) => {
              const langName = item.language ? LANGUAGES[item.language]?.name : 'Program';
              const isOk = item.status === 'SUCCESS';
              const timeStr = item.timestamp
                ? new Date(item.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })
                : '';

              return (
                <div
                  key={`${item.timestamp || idx}-${idx}`}
                  className="p-3.5 rounded-xl border border-slate-800 bg-[#1E293B] space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {isOk ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      )}
                      <span className="font-semibold text-slate-100">{langName}</span>
                      <span className="text-slate-400">·</span>
                      <span className={isOk ? 'text-emerald-400' : 'text-rose-400'}>
                        {item.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-slate-400 tabular-nums">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {item.executionTime}
                      </span>
                      {timeStr && <span>{timeStr}</span>}
                    </div>
                  </div>

                  <pre className="p-2.5 rounded-lg bg-[#0F172A] border border-slate-800 font-mono text-[11px] text-slate-300 overflow-x-auto max-h-24 whitespace-pre-wrap">
                    {item.error || item.output || '(no output)'}
                  </pre>

                  <div className="flex justify-end">
                    <button
                      onClick={() => {
                        onLoadResult(item);
                        onClose();
                      }}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-medium text-blue-400 transition-colors"
                    >
                      <Play className="w-3 h-3" />
                      <span>Open in Console</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
