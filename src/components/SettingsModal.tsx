import React from 'react';
import { X, Settings, Sliders, Shield, Terminal, Check } from 'lucide-react';
import { EditorSettings } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: EditorSettings;
  onUpdateSettings: (newSettings: Partial<EditorSettings>) => void;
  isDark: boolean;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  isDark,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className={`w-full max-w-lg rounded-2xl shadow-2xl flex flex-col overflow-hidden border ${
        isDark ? 'bg-[#0F172A] border-slate-800 text-slate-100' : 'bg-white border-slate-300 text-slate-900'
      }`}>
        {/* Header */}
        <div className={`px-6 py-4 border-b flex items-center justify-between ${
          isDark ? 'bg-[#1E293B] border-slate-800' : 'bg-slate-50 border-slate-200'
        }`}>
          <div className="flex items-center gap-2.5">
            <Settings className="w-5 h-5 text-blue-400" />
            <h3 className="font-bold text-base text-slate-100">Editor & Sandbox Preferences</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-700/60 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 text-xs">
          {/* Font Size */}
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold text-sm text-slate-200">Font Size</div>
              <div className="text-slate-400">Editor code font size in pixels</div>
            </div>
            <select
              value={settings.fontSize}
              onChange={(e) => onUpdateSettings({ fontSize: Number(e.target.value) })}
              className={`px-3 py-1.5 rounded-lg border outline-none font-medium ${
                isDark ? 'bg-[#1E293B] border-slate-700 text-slate-200' : 'bg-slate-100 border-slate-300 text-slate-800'
              }`}
            >
              {[12, 13, 14, 15, 16, 18, 20].map((size) => (
                <option key={size} value={size}>
                  {size}px
                </option>
              ))}
            </select>
          </div>

          {/* Tab Size */}
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold text-sm text-slate-200">Tab Size (Indentation)</div>
              <div className="text-slate-400">Number of spaces per tab</div>
            </div>
            <select
              value={settings.tabSize}
              onChange={(e) => onUpdateSettings({ tabSize: Number(e.target.value) })}
              className={`px-3 py-1.5 rounded-lg border outline-none font-medium ${
                isDark ? 'bg-[#1E293B] border-slate-700 text-slate-200' : 'bg-slate-100 border-slate-300 text-slate-800'
              }`}
            >
              {[2, 4, 8].map((spaces) => (
                <option key={spaces} value={spaces}>
                  {spaces} spaces
                </option>
              ))}
            </select>
          </div>

          {/* Word Wrap */}
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold text-sm text-slate-200">Word Wrap</div>
              <div className="text-slate-400">Wrap long lines to fit viewport</div>
            </div>
            <button
              onClick={() => onUpdateSettings({ wordWrap: settings.wordWrap === 'on' ? 'off' : 'on' })}
              className={`px-3 py-1.5 rounded-lg border font-semibold transition-colors ${
                settings.wordWrap === 'on'
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : isDark ? 'bg-[#1E293B] border-slate-700 text-slate-400' : 'bg-slate-100 border-slate-300 text-slate-600'
              }`}
            >
              {settings.wordWrap === 'on' ? 'Enabled' : 'Disabled'}
            </button>
          </div>

          {/* Minimap */}
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold text-sm text-slate-200">Code Minimap</div>
              <div className="text-slate-400">Overview scrollbar on right margin</div>
            </div>
            <button
              onClick={() => onUpdateSettings({ minimap: !settings.minimap })}
              className={`px-3 py-1.5 rounded-lg border font-semibold transition-colors ${
                settings.minimap
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : isDark ? 'bg-[#1E293B] border-slate-700 text-slate-400' : 'bg-slate-100 border-slate-300 text-slate-600'
              }`}
            >
              {settings.minimap ? 'Shown' : 'Hidden'}
            </button>
          </div>

          {/* Sandbox Specs Info */}
          <div className={`p-4 rounded-xl border space-y-2 ${
            isDark ? 'bg-[#1E293B] border-slate-700' : 'bg-slate-50 border-slate-200'
          }`}>
            <div className="font-bold flex items-center gap-1.5 text-blue-400">
              <Shield className="w-4 h-4" />
              <span>Active Docker Sandbox Constraints</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300 font-mono">
              <div>• Memory Limit: 128 MB</div>
              <div>• CPU Cap: 0.5 Cores</div>
              <div>• Execution Timeout: 5.0s</div>
              <div>• Network Access: Blocked</div>
              <div>• PIDs Limit: 64 processes</div>
              <div>• Isolation: Disposable Temp</div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className={`px-6 py-3 border-t flex justify-end ${
          isDark ? 'bg-[#1E293B] border-slate-800' : 'bg-slate-50 border-slate-200'
        }`}>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition-all"
          >
            Save & Close
          </button>
        </div>
      </div>
    </div>
  );
};
