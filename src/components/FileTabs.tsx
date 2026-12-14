import React from 'react';
import { 
  Plus, 
  X, 
  Copy, 
  Check, 
  RotateCcw, 
  Maximize2, 
  Minimize2, 
  AlignLeft,
  Terminal
} from 'lucide-react';
import { CodeFile, SupportedLanguage } from '../types';
import { LANGUAGES } from '../data/languages';

interface FileTabsProps {
  files: CodeFile[];
  activeFileId: string;
  onSelectFile: (id: string) => void;
  onAddFile: () => void;
  onCloseFile: (id: string) => void;
  onFormatCode: () => void;
  onResetCode: () => void;
  isDark: boolean;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  currentLanguage: SupportedLanguage;
  isConsoleOpen?: boolean;
  onOpenConsole?: () => void;
}

export const FileTabs: React.FC<FileTabsProps> = ({
  files,
  activeFileId,
  onSelectFile,
  onAddFile,
  onCloseFile,
  onFormatCode,
  onResetCode,
  isDark,
  isFullscreen,
  onToggleFullscreen,
  currentLanguage,
  isConsoleOpen = true,
  onOpenConsole,
}) => {
  const [copied, setCopied] = React.useState(false);
  const activeFile = files.find(f => f.id === activeFileId);
  const langConfig = LANGUAGES[currentLanguage];

  const handleCopy = () => {
    if (activeFile) {
      navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className={`h-10 border-b flex items-center justify-between px-2 select-none transition-colors ${
      isDark ? 'bg-[#1E293B] border-slate-800' : 'bg-slate-100 border-slate-200'
    }`}>
      {/* Tab List */}
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
        {files.map((file) => {
          const isActive = file.id === activeFileId;
          return (
            <div
              key={file.id}
              onClick={() => onSelectFile(file.id)}
              className={`group flex items-center gap-2 px-3 py-1.5 rounded-t-md text-xs font-medium cursor-pointer border-t-2 transition-all ${
                isActive
                  ? isDark
                    ? 'bg-[#0F172A] text-slate-100 border-blue-500 shadow-sm'
                    : 'bg-white text-slate-900 border-blue-500 shadow-sm'
                  : isDark
                    ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 border-transparent'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200 border-transparent'
              }`}
            >
              <span className="text-xs">{langConfig.icon}</span>
              <span>{file.name}</span>
              {files.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onCloseFile(file.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-slate-700/50 transition-opacity"
                  title="Close file"
                >
                  <X className="w-3 h-3 text-slate-400 hover:text-red-400" />
                </button>
              )}
            </div>
          );
        })}

        {/* Add File Button */}
        <button
          onClick={onAddFile}
          className={`p-1.5 rounded-md transition-colors ${
            isDark ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
          }`}
          title="Add new file"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Quick Action Tools */}
      <div className="flex items-center gap-1">
        <button
          onClick={onFormatCode}
          className={`p-1.5 rounded-md transition-colors ${
            isDark ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
          }`}
          title="Format Code (Beautify)"
        >
          <AlignLeft className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={handleCopy}
          className={`p-1.5 rounded-md transition-colors ${
            isDark ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
          }`}
          title="Copy Code"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
        </button>

        <button
          onClick={onResetCode}
          className={`p-1.5 rounded-md transition-colors ${
            isDark ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
          }`}
          title="Reset to Starter Template"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onToggleFullscreen}
          className={`p-1.5 rounded-md transition-colors ${
            isDark ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
          }`}
          title={isFullscreen ? 'Show Console Panel' : 'Expand Editor'}
        >
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>

        {!isConsoleOpen && onOpenConsole && (
          <button
            onClick={onOpenConsole}
            className={`ml-1 flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              isDark
                ? 'bg-slate-800/80 border-slate-700 text-blue-400 hover:bg-slate-700 hover:text-blue-300'
                : 'bg-white border-slate-300 text-blue-600 hover:bg-slate-50'
            }`}
            title="Open Console Panel"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Console</span>
          </button>
        )}
      </div>
    </div>
  );
};
