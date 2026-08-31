import React, { useState } from 'react';
import { 
  Play, 
  Flame, 
  Sparkles, 
  ChevronDown, 
  Share2, 
  Save, 
  Sun, 
  Moon, 
  Server, 
  MoreVertical, 
  RotateCcw, 
  Code2, 
  Check, 
  Terminal,
  Zap,
  BookOpen
} from 'lucide-react';
import { SupportedLanguage } from '../types';
import { LANGUAGES } from '../data/languages';

interface HeaderProps {
  currentLanguage: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  onRun: () => void;
  isRunning: boolean;
  theme: 'vs-dark' | 'light' | 'hc-black';
  onThemeToggle: () => void;
  onOpenSpringBoot: () => void;
  onOpenShare: () => void;
  onOpenSave: () => void;
  onOpenTemplates: () => void;
  onResetCode: () => void;
  onToggleAi: () => void;
  isAiActive: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentLanguage,
  onLanguageChange,
  onRun,
  isRunning,
  theme,
  onThemeToggle,
  onOpenSpringBoot,
  onOpenShare,
  onOpenSave,
  onOpenTemplates,
  onResetCode,
  onToggleAi,
  isAiActive,
}) => {
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const isDark = theme !== 'light';

  const currentConfig = LANGUAGES[currentLanguage];

  return (
    <header className={`h-14 border-b flex items-center justify-between px-3 md:px-5 select-none z-30 transition-colors ${
      isDark ? 'bg-[#1E293B] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-800'
    }`}>
      {/* Left brand and logo */}
      <div className="flex items-center gap-3.5">
        <div className="flex items-center gap-2.5 cursor-pointer group" onClick={() => window.location.reload()}>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 via-indigo-500 to-sky-400 flex items-center justify-center shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <Flame className="w-4.5 h-4.5 text-white" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-base tracking-tight bg-gradient-to-r from-blue-400 via-sky-300 to-indigo-300 bg-clip-text text-transparent">
                Phoenix
              </span>
              <span className="font-semibold text-base text-slate-200">Compiler</span>
            </div>
          </div>
        </div>

        <button 
          onClick={onOpenTemplates}
          className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
            isDark 
              ? 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700/80 hover:text-white' 
              : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          <span>Snippets</span>
        </button>
      </div>

      {/* Center controls (Language selector, Run button, AI button) */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* AI Agent Toggle Button */}
        <button
          onClick={onToggleAi}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
            isAiActive
              ? 'bg-emerald-600 border-emerald-500 text-white shadow-md shadow-emerald-600/30'
              : isDark
                ? 'bg-slate-800/80 border-slate-700 text-emerald-400 hover:bg-slate-700/80 hover:border-slate-600'
                : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
          }`}
          title="Toggle Gemini AI Code Assistant & Fixer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span className="font-medium">AI Agent</span>
        </button>

        {/* Language Selection Dropdown */}
        <div className="relative">
          <button
            onClick={() => setLangMenuOpen(!langMenuOpen)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
              isDark
                ? 'bg-[#0F172A] hover:bg-slate-800 border-slate-700 text-slate-200'
                : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
            }`}
          >
            <span className="text-sm">{currentConfig.icon}</span>
            <span className="font-semibold">{currentConfig.name}</span>
            <span className="text-[10px] text-slate-400 hidden md:inline">({currentConfig.version.split(' ')[0]})</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {langMenuOpen && (
            <>
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setLangMenuOpen(false)} 
              />
              <div className={`absolute top-full mt-1.5 left-0 w-60 rounded-xl shadow-2xl border py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100 ${
                isDark ? 'bg-[#1E293B] border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-800'
              }`}>
                <div className="px-3 py-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase border-b border-slate-700/60">
                  Supported Languages
                </div>
                <div className="max-h-72 overflow-y-auto py-1">
                  {(Object.keys(LANGUAGES) as SupportedLanguage[]).map((langKey) => {
                    const cfg = LANGUAGES[langKey];
                    const isSelected = langKey === currentLanguage;
                    return (
                      <button
                        key={langKey}
                        onClick={() => {
                          onLanguageChange(langKey);
                          setLangMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 text-xs transition-colors ${
                          isSelected
                            ? 'bg-blue-500/15 text-blue-400 font-semibold'
                            : isDark
                              ? 'hover:bg-slate-800 text-slate-300'
                              : 'hover:bg-slate-100 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-sm">{cfg.icon}</span>
                          <span>{cfg.name}</span>
                          <span className="text-[10px] text-slate-400">({cfg.version.split(' ')[0]})</span>
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 text-blue-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Primary Run Button */}
        <button
          onClick={onRun}
          disabled={isRunning}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold text-white shadow-md transition-all transform active:scale-95 ${
            isRunning
              ? 'bg-blue-700 cursor-not-allowed opacity-80'
              : 'bg-blue-600 hover:bg-blue-500 shadow-blue-500/25 hover:shadow-blue-500/40'
          }`}
          title="Execute Code (Ctrl + Enter)"
        >
          {isRunning ? (
            <>
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Running...</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Run</span>
              <span className="hidden lg:inline text-[10px] font-normal opacity-80 bg-black/20 px-1.5 py-0.5 rounded">
                Ctrl+↵
              </span>
            </>
          )}
        </button>

        {/* More Actions Menu */}
        <div className="relative">
          <button
            onClick={() => setMoreMenuOpen(!moreMenuOpen)}
            className={`p-1.5 rounded-lg border transition-colors ${
              isDark ? 'border-slate-700 hover:bg-slate-800 text-slate-300' : 'border-slate-300 hover:bg-slate-100'
            }`}
            title="More Options"
          >
            <MoreVertical className="w-4 h-4 text-slate-400" />
          </button>

          {moreMenuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setMoreMenuOpen(false)} />
              <div className={`absolute top-full mt-1.5 right-0 w-52 rounded-xl shadow-2xl border py-1.5 z-50 ${
                isDark ? 'bg-[#1E293B] border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-800'
              }`}>
                <button
                  onClick={() => {
                    onResetCode();
                    setMoreMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs transition-colors ${
                    isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5 text-blue-400" />
                  <span>Reset to Starter Code</span>
                </button>
                <button
                  onClick={() => {
                    onOpenTemplates();
                    setMoreMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs transition-colors ${
                    isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5 text-sky-400" />
                  <span>Algorithm Templates</span>
                </button>
                <a
                  href={currentConfig.docsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs transition-colors ${
                    isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{currentConfig.name} Documentation</span>
                </a>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Right controls (Spring Boot Code, Theme toggle, Save, Share) */}
      <div className="flex items-center gap-2">
        {/* Spring Boot & Docker Sandbox View Button */}
        <button
          onClick={onOpenSpringBoot}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
            isDark
              ? 'bg-slate-800/90 border-slate-700 text-amber-300 hover:bg-slate-700'
              : 'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100'
          }`}
          title="View Spring Boot & Docker Architecture Code"
        >
          <Server className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden md:inline font-semibold">Spring Boot & Docker</span>
        </button>

        {/* Theme Toggle */}
        <button
          onClick={onThemeToggle}
          className={`p-1.5 rounded-lg border transition-colors ${
            isDark ? 'border-slate-700 hover:bg-slate-800 text-amber-400' : 'border-slate-300 hover:bg-slate-100 text-slate-700'
          }`}
          title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Save Code */}
        <button
          onClick={onOpenSave}
          className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
            isDark ? 'border-slate-700 hover:bg-slate-800 text-slate-300' : 'border-slate-300 hover:bg-slate-100'
          }`}
          title="Save snippet locally"
        >
          <Save className="w-3.5 h-3.5 text-slate-400" />
          <span className="hidden lg:inline">Save</span>
        </button>

        {/* Share Code */}
        <button
          onClick={onOpenShare}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
            isDark ? 'border-slate-700 hover:bg-slate-800 text-slate-300' : 'border-slate-300 hover:bg-slate-100'
          }`}
          title="Share code snippet"
        >
          <Share2 className="w-3.5 h-3.5 text-slate-400" />
          <span className="hidden lg:inline">Share</span>
        </button>
      </div>
    </header>
  );
};
