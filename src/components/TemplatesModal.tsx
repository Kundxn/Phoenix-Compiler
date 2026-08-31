import React, { useState } from 'react';
import { X, Code2, Play, Check, Filter } from 'lucide-react';
import { CODE_TEMPLATES, LANGUAGES } from '../data/languages';
import { SupportedLanguage } from '../types';

interface TemplatesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (code: string, language: SupportedLanguage) => void;
  isDark: boolean;
}

export const TemplatesModal: React.FC<TemplatesModalProps> = ({
  isOpen,
  onClose,
  onSelectTemplate,
  isDark,
}) => {
  const [filterCategory, setFilterCategory] = useState<string>('All');

  if (!isOpen) return null;

  const categories = ['All', 'Algorithms', 'Data Structures', 'I/O & Streams'];

  const filtered = filterCategory === 'All'
    ? CODE_TEMPLATES
    : CODE_TEMPLATES.filter(t => t.category === filterCategory);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className={`w-full max-w-3xl rounded-2xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden border ${
        isDark ? 'bg-[#0F172A] border-slate-800 text-slate-100' : 'bg-white border-slate-300 text-slate-900'
      }`}>
        {/* Header */}
        <div className={`px-6 py-4 border-b flex items-center justify-between ${
          isDark ? 'bg-[#1E293B] border-slate-800' : 'bg-slate-50 border-slate-200'
        }`}>
          <div className="flex items-center gap-2.5">
            <Code2 className="w-5 h-5 text-blue-400" />
            <h3 className="font-bold text-base text-slate-100">Algorithm & Problem Starter Templates</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-700/60 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Filters */}
        <div className={`px-6 py-3 border-b flex items-center gap-2 text-xs ${
          isDark ? 'bg-[#0B1120] border-slate-800' : 'bg-slate-100 border-slate-200'
        }`}>
          <span className="text-slate-400 font-medium mr-1">Category:</span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1 rounded-lg font-medium transition-all ${
                filterCategory === cat
                  ? 'bg-blue-600 text-white shadow-sm'
                  : isDark
                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                    : 'bg-white hover:bg-slate-200 text-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* List of Templates */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {filtered.map((item, idx) => {
            const langCfg = LANGUAGES[item.language];
            return (
              <div
                key={idx}
                className={`p-4 rounded-xl border transition-all hover:border-blue-500/50 ${
                  isDark ? 'bg-[#1E293B] border-slate-700' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{langCfg.icon}</span>
                    <span className="font-bold text-sm text-slate-100">{item.name}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-500/15 text-blue-400 border border-blue-500/20">
                      {item.language.toUpperCase()}
                    </span>
                    <span className="text-xs text-slate-400">({item.category})</span>
                  </div>
                  <button
                    onClick={() => {
                      onSelectTemplate(item.code, item.language);
                      onClose();
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Load & Run</span>
                  </button>
                </div>
                <pre className="p-3 rounded-lg bg-[#0F172A] font-mono text-xs overflow-x-auto text-slate-300 max-h-32 border border-slate-800">
                  {item.code}
                </pre>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
