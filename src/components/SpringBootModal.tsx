import React, { useState } from 'react';
import { 
  X, 
  Copy, 
  Check, 
  Download, 
  Server, 
  ShieldCheck, 
  Cpu, 
  Lock, 
  Clock, 
  FileCode, 
  FolderTree,
  Terminal
} from 'lucide-react';
import { SPRING_BOOT_PROJECT_FILES } from '../data/springBootFiles';

interface SpringBootModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDark: boolean;
}

export const SpringBootModal: React.FC<SpringBootModalProps> = ({
  isOpen,
  onClose,
  isDark,
}) => {
  const [selectedFileIdx, setSelectedFileIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const currentFile = SPRING_BOOT_PROJECT_FILES[selectedFileIdx];

  const handleCopy = () => {
    navigator.clipboard.writeText(currentFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownloadFile = () => {
    const blob = new Blob([currentFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = currentFile.path.split('/').pop() || 'file.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className={`w-full max-w-5xl h-[88vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden border ${
        isDark ? 'bg-[#0F172A] border-slate-800 text-slate-100' : 'bg-white border-slate-300 text-slate-900'
      }`}>
        {/* Header */}
        <div className={`px-6 py-4 border-b flex items-center justify-between ${
          isDark ? 'bg-[#1E293B] border-slate-800' : 'bg-slate-50 border-slate-200'
        }`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base flex items-center gap-2">
                <span>Phoenix Spring Boot Backend & Docker Sandbox Engine</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Production-Ready
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Complete Java 17 + Spring Boot 3 + Docker Sandbox architecture implementation
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-700/60 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Security & Architecture Highlights Banner */}
        <div className={`px-6 py-2.5 border-b grid grid-cols-2 md:grid-cols-4 gap-4 text-xs ${
          isDark ? 'bg-[#0B1120] border-slate-800' : 'bg-slate-100 border-slate-200'
        }`}>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <div>
              <div className="font-semibold">Isolated Sandbox</div>
              <div className="text-[10px] text-slate-400">Disposable Docker Containers</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber-400" />
            <div>
              <div className="font-semibold">Network: NONE</div>
              <div className="text-[10px] text-slate-400">Prevents Exfiltration</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-blue-400" />
            <div>
              <div className="font-semibold">128MB / 0.5 CPU</div>
              <div className="text-[10px] text-slate-400">Resource Bounded</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-rose-400" />
            <div>
              <div className="font-semibold">5s Execution Timeout</div>
              <div className="text-[10px] text-slate-400">Guards Infinite Loops</div>
            </div>
          </div>
        </div>

        {/* Body: Split File Explorer + Code Viewer */}
        <div className="flex-1 flex flex-col md:flex-row min-h-0">
          {/* Left: File Tree */}
          <div className={`w-full md:w-72 border-r flex flex-col ${
            isDark ? 'bg-[#1E293B] border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}>
            <div className="p-3 border-b text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 border-slate-800">
              <FolderTree className="w-3.5 h-3.5" />
              <span>Project Structure</span>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {SPRING_BOOT_PROJECT_FILES.map((file, idx) => {
                const isSelected = idx === selectedFileIdx;
                return (
                  <button
                    key={file.path}
                    onClick={() => setSelectedFileIdx(idx)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-start gap-2.5 ${
                      isSelected
                        ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                        : isDark
                          ? 'text-slate-300 hover:bg-slate-800/80 border border-transparent'
                          : 'text-slate-700 hover:bg-slate-200 border border-transparent'
                    }`}
                  >
                    <FileCode className={`w-4 h-4 flex-shrink-0 mt-0.5 ${isSelected ? 'text-blue-400' : 'text-slate-400'}`} />
                    <div className="truncate">
                      <div className="font-semibold truncate">{file.path.split('/').pop()}</div>
                      <div className="text-[10px] text-slate-500 truncate">{file.path}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Code Viewer */}
          <div className="flex-1 flex flex-col min-w-0 bg-[#0F172A] text-slate-200">
            {/* Top file meta bar */}
            <div className={`h-11 px-4 border-b flex items-center justify-between text-xs ${
              isDark ? 'bg-[#1E293B] border-slate-800' : 'bg-slate-800 border-slate-700 text-slate-200'
            }`}>
              <div className="flex items-center gap-2 truncate">
                <FileCode className="w-4 h-4 text-blue-400" />
                <span className="font-mono font-bold text-slate-200">{currentFile.path}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium flex items-center gap-1.5 transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  onClick={handleDownloadFile}
                  className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
              </div>
            </div>

            {/* Description bar */}
            <div className="px-4 py-2 bg-blue-950/20 border-b border-blue-800/30 text-blue-300 text-xs flex items-center gap-2">
              <span className="font-semibold">Summary:</span>
              <span>{currentFile.description}</span>
            </div>

            {/* Source Code display */}
            <div className="flex-1 p-4 overflow-auto font-mono text-xs leading-relaxed selection:bg-blue-500/30">
              <pre className="text-slate-300 whitespace-pre">
                {currentFile.content}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
