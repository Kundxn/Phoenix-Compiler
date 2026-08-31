import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  Play, 
  CheckCircle2, 
  XCircle, 
  Terminal, 
  HelpCircle,
  FileText
} from 'lucide-react';
import { TestCase } from '../types';

interface IoPanelProps {
  stdin: string;
  onStdinChange: (val: string) => void;
  testCases: TestCase[];
  onAddTestCase: () => void;
  onRemoveTestCase: (id: string) => void;
  onUpdateTestCase: (id: string, field: 'input' | 'expectedOutput', value: string) => void;
  onRunTestCases: () => void;
  isRunning: boolean;
  isDark: boolean;
}

export const IoPanel: React.FC<IoPanelProps> = ({
  stdin,
  onStdinChange,
  testCases,
  onAddTestCase,
  onRemoveTestCase,
  onUpdateTestCase,
  onRunTestCases,
  isRunning,
  isDark,
}) => {
  const [activeIoMode, setActiveIoMode] = useState<'custom' | 'testcases'>('custom');

  return (
    <div className={`w-full h-full flex flex-col font-mono text-xs select-text transition-colors ${
      isDark ? 'bg-[#0F172A] text-slate-200' : 'bg-[#fafafa] text-slate-900'
    }`}>
      {/* Top Selector Bar */}
      <div className={`h-10 px-3 border-b flex items-center justify-between select-none ${
        isDark ? 'bg-[#1E293B] border-slate-800' : 'bg-slate-100 border-slate-200'
      }`}>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setActiveIoMode('custom')}
            className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
              activeIoMode === 'custom'
                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Custom STDIN
          </button>
          <button
            onClick={() => setActiveIoMode('testcases')}
            className={`px-3 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              activeIoMode === 'testcases'
                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>Test Cases</span>
            <span className="px-1.5 py-0.2 bg-slate-800 text-slate-300 border border-slate-700 rounded-full text-[10px]">
              {testCases.length}
            </span>
          </button>
        </div>

        {activeIoMode === 'testcases' && (
          <div className="flex items-center gap-2">
            <button
              onClick={onAddTestCase}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium"
            >
              <Plus className="w-3 h-3" />
              <span>Add Case</span>
            </button>
            <button
              onClick={onRunTestCases}
              disabled={isRunning || testCases.length === 0}
              className="flex items-center gap-1 px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>Run All</span>
            </button>
          </div>
        )}
      </div>

      {/* Content Area */}
      <div className="flex-1 p-4 overflow-y-auto">
        {activeIoMode === 'custom' ? (
          <div className="h-full flex flex-col gap-2">
            <div className="flex items-center justify-between text-slate-400 text-[11px]">
              <span className="flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-blue-400" />
                Standard Input (STDIN) passed to program execution
              </span>
              <span className="text-slate-500">Multiline supported</span>
            </div>
            <textarea
              value={stdin}
              onChange={(e) => onStdinChange(e.target.value)}
              placeholder="Enter standard input here... (e.g. numbers, strings, test data for Scanner / cin / sys.stdin)"
              className={`flex-1 w-full p-3 rounded-lg border font-mono text-xs resize-none outline-none focus:ring-1 focus:ring-blue-500 transition-all ${
                isDark 
                  ? 'bg-[#1E293B] border-slate-700 text-slate-200 placeholder:text-slate-500' 
                  : 'bg-white border-slate-300 text-slate-800 placeholder:text-slate-400'
              }`}
            />
            <div className="text-[11px] text-slate-400 flex items-center justify-between pt-1">
              <span>Example: <code className="text-blue-400">42\nHello Phoenix</code></span>
              <span>Characters: {stdin.length}</span>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {testCases.map((tc, idx) => (
              <div 
                key={tc.id} 
                className={`p-3 rounded-lg border transition-all ${
                  isDark ? 'bg-[#1E293B] border-slate-700' : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 font-bold text-xs">
                    <span>Test Case #{idx + 1}</span>
                    {tc.status === 'PASSED' && (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded-full border border-emerald-500/30">
                        <CheckCircle2 className="w-3 h-3" /> PASSED
                      </span>
                    )}
                    {tc.status === 'FAILED' && (
                      <span className="flex items-center gap-1 text-[10px] text-rose-400 bg-rose-500/15 px-2 py-0.5 rounded-full border border-rose-500/30">
                        <XCircle className="w-3 h-3" /> FAILED
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => onRemoveTestCase(tc.id)}
                    className="p-1 rounded hover:bg-slate-700/50 text-slate-400 hover:text-red-400 transition-colors"
                    title="Delete test case"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-400 mb-1 block">Input (stdin):</label>
                    <textarea
                      value={tc.input}
                      onChange={(e) => onUpdateTestCase(tc.id, 'input', e.target.value)}
                      placeholder="Input..."
                      rows={3}
                      className={`w-full p-2 rounded border font-mono text-xs outline-none focus:ring-1 focus:ring-blue-500 ${
                        isDark ? 'bg-[#0F172A] border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-300'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400 mb-1 block">Expected Output:</label>
                    <textarea
                      value={tc.expectedOutput}
                      onChange={(e) => onUpdateTestCase(tc.id, 'expectedOutput', e.target.value)}
                      placeholder="Expected output..."
                      rows={3}
                      className={`w-full p-2 rounded border font-mono text-xs outline-none focus:ring-1 focus:ring-blue-500 ${
                        isDark ? 'bg-[#0F172A] border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-300'
                      }`}
                    />
                  </div>
                </div>

                {tc.actualOutput !== undefined && (
                  <div className="mt-2 pt-2 border-t border-slate-700/50 text-[11px]">
                    <span className="text-slate-400">Actual Output: </span>
                    <span className={`font-mono ${tc.status === 'PASSED' ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {tc.actualOutput || '(empty)'}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
