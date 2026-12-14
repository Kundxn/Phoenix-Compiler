import React from 'react';
import { 
  CheckCircle2, 
  Terminal, 
  ShieldCheck, 
  BookOpen, 
  Cpu, 
  Clock, 
  ExternalLink 
} from 'lucide-react';
import { SupportedLanguage } from '../types';
import { LANGUAGES } from '../data/languages';

interface StatusBarProps {
  language: SupportedLanguage;
  isDark: boolean;
  isRunning: boolean;
  tabSize?: number;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  language,
  isDark,
  isRunning,
  tabSize = 4,
}) => {
  const langCfg = LANGUAGES[language];

  return (
    <footer className={`h-6 border-t px-3 flex items-center justify-between text-[11px] select-none font-sans transition-colors ${
      isDark ? 'bg-[#0B1120] border-slate-800 text-slate-400' : 'bg-slate-100 border-slate-200 text-slate-600'
    }`}>
      {/* Left state info */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          {isRunning ? (
            <>
              <div className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
              <span className="text-blue-400 font-medium">Executing...</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400 font-medium">Ready</span>
            </>
          )}
        </div>

        <div className="hidden sm:flex items-center gap-1.5 text-slate-400">
          <Terminal className="w-3 h-3 text-slate-400" />
          <span>Phoenix Sandbox</span>
        </div>

        <div className="hidden md:flex items-center gap-1.5 text-slate-400">
          <ShieldCheck className="w-3 h-3 text-amber-400" />
          <span>128MB / 0.5 CPU / 5s</span>
        </div>
      </div>

      {/* Right meta info */}
      <div className="flex items-center gap-3">
        <div className="hidden lg:inline text-slate-500">Spaces: {tabSize}</div>
        <div className="hidden sm:inline text-slate-500">UTF-8</div>
        <div className="flex items-center gap-1 font-medium text-blue-400">
          <span>{langCfg.name}</span>
          <span className="opacity-70 text-[10px]">({langCfg.version.split(' ')[0]})</span>
        </div>
        <a
          href={langCfg.docsUrl}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1 text-slate-400 hover:text-blue-400 transition-colors"
          title={`${langCfg.name} Reference Manual`}
        >
          <span>Wiki</span>
          <ExternalLink className="w-2.5 h-2.5 opacity-70" />
        </a>
      </div>
    </footer>
  );
};
