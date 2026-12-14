import React, { useState, useEffect, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import { 
  Terminal, 
  Sparkles, 
  FileText, 
  Maximize2, 
  Minimize2,
  Code2,
  Layers,
  History,
  X,
  Play
} from 'lucide-react';
import { 
  SupportedLanguage, 
  CodeFile, 
  ExecutionResult, 
  TestCase, 
  EditorSettings 
} from './types';
import { LANGUAGES } from './data/languages';
import { Header } from './components/Header';
import { SidebarNav } from './components/SidebarNav';
import { FileTabs } from './components/FileTabs';
import { CodeEditor } from './components/CodeEditor';
import { ConsoleOutput } from './components/ConsoleOutput';
import { IoPanel } from './components/IoPanel';
import { AiAgentPanel } from './components/AiAgentPanel';
import { SettingsModal } from './components/SettingsModal';
import { ShareModal, decodeSnippetParam } from './components/ShareModal';
import { HistoryModal } from './components/HistoryModal';
import { StatusBar } from './components/StatusBar';

const STORAGE_WORKSPACE_KEY = 'phoenix_workspace_v1';
const STORAGE_SETTINGS_KEY = 'phoenix_settings_v1';

const DEFAULT_EDITOR_SETTINGS: EditorSettings = {
  fontSize: 14,
  tabSize: 4,
  theme: 'vs-dark',
  themeName: 'Phoenix Dark',
  wordWrap: 'on',
  minimap: true,
  lineNumbers: 'on',
  formatOnSave: true,
  autoCloseBrackets: true,
};

function getInitialWorkspace(): {
  language: SupportedLanguage;
  files: CodeFile[];
  activeFileId: string;
} {
  try {
    const params = new URLSearchParams(window.location.search);
    const shared = params.get('s');
    if (shared) {
      const decoded = decodeSnippetParam(shared);
      if (decoded) {
        const cfg = LANGUAGES[decoded.language];
        const id = 'file-shared-1';
        return {
          language: decoded.language,
          files: [
            {
              id,
              name: cfg.defaultFileName,
              language: decoded.language,
              content: decoded.code,
              isMain: true,
            },
          ],
          activeFileId: id,
        };
      }
    }

    const savedRaw = localStorage.getItem(STORAGE_WORKSPACE_KEY);
    if (savedRaw) {
      const parsed = JSON.parse(savedRaw);
      if (
        parsed &&
        typeof parsed.language === 'string' &&
        parsed.language in LANGUAGES &&
        Array.isArray(parsed.files) &&
        parsed.files.length > 0
      ) {
        return {
          language: parsed.language as SupportedLanguage,
          files: parsed.files,
          activeFileId: parsed.activeFileId || parsed.files[0].id,
        };
      }
    }
  } catch {
    // ignore storage/parse errors
  }

  return {
    language: 'java',
    files: [
      {
        id: 'file-1',
        name: LANGUAGES['java'].defaultFileName,
        language: 'java',
        content: LANGUAGES['java'].defaultCode,
        isMain: true,
      },
    ],
    activeFileId: 'file-1',
  };
}

function getInitialSettings(): EditorSettings {
  try {
    const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (raw) {
      return { ...DEFAULT_EDITOR_SETTINGS, ...JSON.parse(raw) };
    }
  } catch {
    // ignore
  }
  return DEFAULT_EDITOR_SETTINGS;
}

export default function App() {
  const initialWorkspace = useRef(getInitialWorkspace()).current;

  // State: Language & Code Files
  const [currentLanguage, setCurrentLanguage] = useState<SupportedLanguage>(initialWorkspace.language);
  const [files, setFiles] = useState<CodeFile[]>(initialWorkspace.files);
  const [activeFileId, setActiveFileId] = useState<string>(initialWorkspace.activeFileId);

  // State: Execution
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null);
  const [stdin, setStdin] = useState<string>('');
  const [testCases, setTestCases] = useState<TestCase[]>([
    { id: 'tc-1', name: 'Case 1', input: 'Phoenix 2026', expectedOutput: 'Hello, World!\nStandard Input Received: Phoenix 2026' }
  ]);
  const [executionHistory, setExecutionHistory] = useState<ExecutionResult[]>([]);

  // State: Right Panel Tab
  const [rightTab, setRightTab] = useState<'console' | 'io' | 'ai'>('console');
  const [sidebarTab, setSidebarTab] = useState<string>('files');

  // State: UI & Splitter
  const [theme] = useState<'vs-dark' | 'light' | 'hc-black'>('vs-dark');
  const [splitPercent, setSplitPercent] = useState<number>(55); // 55% editor, 45% console
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isRightPanelOpen, setIsRightPanelOpen] = useState<boolean>(true);
  const [isSaved, setIsSaved] = useState<boolean>(false);

  // State: Modals
  const [settingsModalOpen, setSettingsModalOpen] = useState<boolean>(false);
  const [shareModalOpen, setShareModalOpen] = useState<boolean>(false);
  const [historyModalOpen, setHistoryModalOpen] = useState<boolean>(false);

  // State: Editor Preferences
  const [editorSettings, setEditorSettings] = useState<EditorSettings>(getInitialSettings);

  const isDark = theme !== 'light';
  const containerRef = useRef<HTMLDivElement>(null);

  // Persist workspace & settings locally
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_WORKSPACE_KEY,
        JSON.stringify({
          language: currentLanguage,
          files,
          activeFileId,
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [currentLanguage, files, activeFileId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(editorSettings));
    } catch {
      // ignore
    }
  }, [editorSettings]);

  const handleSaveWorkspace = useCallback(() => {
    try {
      localStorage.setItem(
        STORAGE_WORKSPACE_KEY,
        JSON.stringify({
          language: currentLanguage,
          files,
          activeFileId,
        })
      );
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 1600);
    } catch {
      // ignore
    }
  }, [currentLanguage, files, activeFileId]);

  // Active File
  const activeFile = files.find(f => f.id === activeFileId) || files[0];

  // Language Change handler
  const handleLanguageChange = (newLang: SupportedLanguage) => {
    setCurrentLanguage(newLang);
    const langConfig = LANGUAGES[newLang];
    const newId = `file-${Date.now()}`;
    setFiles([
      {
        id: newId,
        name: langConfig.defaultFileName,
        language: newLang,
        content: langConfig.defaultCode,
        isMain: true,
      }
    ]);
    setActiveFileId(newId);
    setExecutionResult(null);
  };

  // Update active file content
  const handleCodeChange = (newContent: string) => {
    setFiles(prev => prev.map(f => f.id === activeFileId ? { ...f, content: newContent } : f));
  };

  // Add new file tab
  const handleAddFile = () => {
    const langConfig = LANGUAGES[currentLanguage];
    const ext = langConfig.defaultFileName.split('.').pop();
    const count = files.length + 1;
    const newFile: CodeFile = {
      id: `file-${Date.now()}`,
      name: `Module${count}.${ext}`,
      language: currentLanguage,
      content: `// Module ${count}\n`,
    };
    setFiles(prev => [...prev, newFile]);
    setActiveFileId(newFile.id);
  };

  // Close file tab
  const handleCloseFile = (id: string) => {
    if (files.length <= 1) return;
    const remaining = files.filter(f => f.id !== id);
    setFiles(remaining);
    if (activeFileId === id) {
      setActiveFileId(remaining[0].id);
    }
  };

  // Reset current code to starter boilerplate
  const handleResetCode = () => {
    const langConfig = LANGUAGES[currentLanguage];
    handleCodeChange(langConfig.boilerplateCode);
    setExecutionResult(null);
  };

  // Format Code (Simple JS/TS/General indenter)
  const handleFormatCode = () => {
    const content = activeFile.content;
    const lines = content.split('\n');
    let indent = 0;
    const formatted = lines.map(line => {
      const trimmed = line.trim();
      if (trimmed.startsWith('}') || trimmed.startsWith(']') || trimmed.startsWith(')')) {
        indent = Math.max(0, indent - 1);
      }
      const indented = ' '.repeat(indent * editorSettings.tabSize) + trimmed;
      if (trimmed.endsWith('{') || trimmed.endsWith('[') || trimmed.endsWith('(')) {
        indent++;
      }
      return indented;
    }).join('\n');

    handleCodeChange(formatted);
  };

  const parseExecutionResponse = async (response: Response): Promise<ExecutionResult> => {
    const raw = await response.text();
    try {
      const parsed = JSON.parse(raw) as ExecutionResult;
      if (!response.ok && !parsed.error) {
        return {
          output: '',
          error: `Execution service returned status ${response.status}.`,
          executionTime: '0ms',
          status: 'ERROR',
          exitCode: 1,
        };
      }
      return parsed;
    } catch {
      throw new Error(
        raw
          ? `Server returned non-JSON response (${response.status}): ${raw.slice(0, 120)}`
          : `Execution service returned empty response (${response.status}).`
      );
    }
  };

  // Primary Code Execution
  const handleRun = useCallback(async (overrideStdin?: string) => {
    if (isRunning) return;

    const effectiveStdin = typeof overrideStdin === 'string' ? overrideStdin : stdin;
    setIsRunning(true);
    setIsRightPanelOpen(true);
    setRightTab('console');

    try {
      const response = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: currentLanguage,
          code: activeFile.content,
          stdin: effectiveStdin,
          timeout: 5000,
        }),
      });

      const data = await parseExecutionResponse(response);
      const resultWithLang: ExecutionResult = {
        ...data,
        language: currentLanguage,
        timestamp: data.timestamp || Date.now(),
      };
      setExecutionResult(resultWithLang);
      setExecutionHistory(prev => [resultWithLang, ...prev.slice(0, 19)]);

      // Confetti celebration on clean execution without errors
      if (data.status === 'SUCCESS' && !data.error) {
        confetti({
          particleCount: 40,
          spread: 60,
          origin: { y: 0.85, x: 0.75 },
          colors: ['#F97316', '#10B981', '#F59E0B', '#3B82F6'],
        });
      }
    } catch (err: any) {
      const errRes: ExecutionResult = {
        output: '',
        error: 'Execution request failed: ' + err.message,
        executionTime: '0ms',
        status: 'ERROR',
        exitCode: 1,
        language: currentLanguage,
        timestamp: Date.now(),
      };
      setExecutionResult(errRes);
      setExecutionHistory(prev => [errRes, ...prev.slice(0, 19)]);
    } finally {
      setIsRunning(false);
    }
  }, [isRunning, currentLanguage, activeFile, stdin]);

  // Run Test Cases
  const handleRunTestCases = async () => {
    if (isRunning || testCases.length === 0) return;

    setIsRunning(true);
    const updatedTestCases = [...testCases];

    for (let i = 0; i < updatedTestCases.length; i++) {
      const tc = updatedTestCases[i];
      try {
        const response = await fetch('/api/execute', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            language: currentLanguage,
            code: activeFile.content,
            stdin: tc.input,
            timeout: 5000,
          }),
        });
        const data = await parseExecutionResponse(response);
        const actual = (data.output || '').trim();
        const expected = tc.expectedOutput.trim();
        const passed = actual === expected || actual.includes(expected);

        updatedTestCases[i] = {
          ...tc,
          actualOutput: actual || data.error,
          status: passed ? 'PASSED' : 'FAILED',
          executionTime: data.executionTime,
        };
      } catch (err: any) {
        updatedTestCases[i] = {
          ...tc,
          actualOutput: err?.message || 'Execution error',
          status: 'FAILED',
        };
      }
    }

    setTestCases(updatedTestCases);
    setIsRunning(false);
  };

  // Keyboard shortcut listener (Ctrl+Enter / Cmd+Enter, Ctrl+S / Cmd+S)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        handleRun();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSaveWorkspace();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleRun, handleSaveWorkspace]);

  // Mouse drag splitter logic
  const handleMouseDown = () => {
    setIsDragging(true);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const newPercent = ((e.clientX - rect.left) / rect.width) * 100;
      if (newPercent > 20 && newPercent < 80) {
        setSplitPercent(newPercent);
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  return (
    <div className={`w-screen h-screen flex flex-col overflow-hidden font-sans select-none ${
      isDark ? 'bg-[#0F172A] text-slate-100 dark' : 'bg-[#f4f4f5] text-slate-900'
    }`}>
      {/* Top Header Bar */}
      <Header
        currentLanguage={currentLanguage}
        onLanguageChange={handleLanguageChange}
        onRun={() => handleRun()}
        isRunning={isRunning}
        theme={theme}
        onOpenShare={() => setShareModalOpen(true)}
        onOpenSave={handleSaveWorkspace}
        isSaved={isSaved}
        onResetCode={handleResetCode}
        onToggleAi={() => {
          if (!isRightPanelOpen) {
            setIsRightPanelOpen(true);
            setRightTab('ai');
          } else {
            setRightTab(prev => prev === 'ai' ? 'console' : 'ai');
          }
        }}
        isAiActive={isRightPanelOpen && rightTab === 'ai'}
      />

      {/* Main Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Leftmost Sidebar Icon Navigation Strip */}
        <SidebarNav
          activeTab={sidebarTab}
          onSelectTab={(tab) => {
            setSidebarTab(tab);
            if (tab === 'settings') setSettingsModalOpen(true);
            if (tab === 'history') setHistoryModalOpen(true);
            if (tab === 'ai') {
              setIsRightPanelOpen(true);
              setRightTab('ai');
            }
          }}
          isDark={isDark}
        />

        {/* Resizable Code Editor & Console Workspace */}
        <div ref={containerRef} className="flex-1 flex overflow-hidden relative">
          {/* Left Panel: File Tabs & Code Editor */}
          <div 
            style={{ width: isRightPanelOpen ? `${splitPercent}%` : '100%' }}
            className={`h-full flex flex-col overflow-hidden transition-colors ${
              isRightPanelOpen ? (isDark ? 'border-r border-slate-800' : 'border-r border-slate-300') : ''
            }`}
          >
            {/* File Tab Strip */}
            <FileTabs
              files={files}
              activeFileId={activeFileId}
              onSelectFile={setActiveFileId}
              onAddFile={handleAddFile}
              onCloseFile={handleCloseFile}
              onFormatCode={handleFormatCode}
              onResetCode={handleResetCode}
              isDark={isDark}
              isFullscreen={!isRightPanelOpen}
              onToggleFullscreen={() => setIsRightPanelOpen(prev => !prev)}
              currentLanguage={currentLanguage}
              isConsoleOpen={isRightPanelOpen}
              onOpenConsole={() => {
                setIsRightPanelOpen(true);
                setRightTab('console');
              }}
            />

            {/* Code Editor */}
            <div className="flex-1 relative overflow-hidden">
              <CodeEditor
                language={currentLanguage}
                value={activeFile.content}
                onChange={handleCodeChange}
                settings={editorSettings}
                onRun={handleRun}
                isDark={isDark}
              />
            </div>
          </div>

          {isRightPanelOpen && (
            <>
              {/* Draggable Vertical Divider Splitter */}
              <div
                onMouseDown={handleMouseDown}
                className={`w-1.5 h-full cursor-col-resize flex items-center justify-center hover:bg-blue-500 transition-colors z-20 ${
                  isDragging ? 'bg-blue-500' : isDark ? 'bg-slate-800/80' : 'bg-slate-200'
                }`}
                title="Drag to resize panels"
              >
                <div className="w-0.5 h-8 bg-slate-500/40 rounded-full" />
              </div>

              {/* Right Panel: Tabbed Console, I/O, AI Agent */}
              <div 
                style={{ width: `${100 - splitPercent}%` }}
                className="h-full flex flex-col overflow-hidden"
              >
                {/* Right Top Tab Strip (OneCompiler Style) */}
                <div className={`h-10 px-2 border-b flex items-center justify-between select-none ${
                  isDark ? 'bg-[#1E293B] border-slate-800' : 'bg-slate-100 border-slate-200'
                }`}>
                  <div className="flex items-center gap-1">
                    {/* Console Tab */}
                    <button
                      onClick={() => setRightTab('console')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                        rightTab === 'console'
                          ? isDark 
                            ? 'bg-[#0F172A] text-blue-400 shadow-sm border-b-2 border-blue-500' 
                            : 'bg-white text-blue-600 shadow-sm border-b-2 border-blue-500'
                          : isDark
                            ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                      }`}
                    >
                      <Terminal className="w-3.5 h-3.5" />
                      <span>Console</span>
                    </button>

                    {/* I/O Tab */}
                    <button
                      onClick={() => setRightTab('io')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                        rightTab === 'io'
                          ? isDark 
                            ? 'bg-[#0F172A] text-blue-400 shadow-sm border-b-2 border-blue-500' 
                            : 'bg-white text-blue-600 shadow-sm border-b-2 border-blue-500'
                          : isDark
                            ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>I/O</span>
                    </button>

                    {/* AI Agent Tab */}
                    <button
                      onClick={() => setRightTab('ai')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                        rightTab === 'ai'
                          ? isDark 
                            ? 'bg-[#0F172A] text-emerald-400 shadow-sm border-b-2 border-emerald-500' 
                            : 'bg-white text-emerald-600 shadow-sm border-b-2 border-emerald-500'
                          : isDark
                            ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                      <span>AI Agent</span>
                    </button>
                  </div>

                  <button
                    onClick={() => setIsRightPanelOpen(false)}
                    className={`p-1.5 rounded-md transition-colors ${
                      isDark
                        ? 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200'
                    }`}
                    title="Close console panel"
                    aria-label="Close console panel"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

            {/* Right Panel View Body */}
            <div className="flex-1 overflow-hidden relative">
              {rightTab === 'console' && (
                <ConsoleOutput
                  result={executionResult}
                  isRunning={isRunning}
                  onClear={() => setExecutionResult(null)}
                  isDark={isDark}
                  onSendStdin={(val) => {
                    setStdin(val);
                    handleRun(val);
                  }}
                />
              )}

              {rightTab === 'io' && (
                <IoPanel
                  stdin={stdin}
                  onStdinChange={setStdin}
                  testCases={testCases}
                  onAddTestCase={() => {
                    setTestCases(prev => [
                      ...prev,
                      {
                        id: `tc-${Date.now()}`,
                        name: `Case ${prev.length + 1}`,
                        input: '',
                        expectedOutput: '',
                      }
                    ]);
                  }}
                  onRemoveTestCase={(id) => {
                    setTestCases(prev => prev.filter(t => t.id !== id));
                  }}
                  onUpdateTestCase={(id, field, val) => {
                    setTestCases(prev => prev.map(t => t.id === id ? { ...t, [field]: val } : t));
                  }}
                  onRunTestCases={handleRunTestCases}
                  isRunning={isRunning}
                  isDark={isDark}
                />
              )}

              {rightTab === 'ai' && (
                <AiAgentPanel
                  code={activeFile.content}
                  language={currentLanguage}
                  lastError={executionResult?.error}
                  onApplyCode={handleCodeChange}
                  isDark={isDark}
                />
              )}
            </div>
          </div>
            </>
          )}
        </div>
      </div>

      {/* Bottom Status Bar */}
      <StatusBar
        language={currentLanguage}
        isDark={isDark}
        isRunning={isRunning}
        tabSize={editorSettings.tabSize}
      />

      {/* Modals */}
      <SettingsModal
        isOpen={settingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
        settings={editorSettings}
        onUpdateSettings={(newSettings) => setEditorSettings(prev => ({ ...prev, ...newSettings }))}
        isDark={isDark}
      />

      <ShareModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        code={activeFile.content}
        language={currentLanguage}
        fileName={activeFile.name}
        isDark={isDark}
      />

      <HistoryModal
        isOpen={historyModalOpen}
        onClose={() => setHistoryModalOpen(false)}
        history={executionHistory}
        onClearHistory={() => setExecutionHistory([])}
        onLoadResult={(res) => {
          setExecutionResult(res);
          setIsRightPanelOpen(true);
          setRightTab('console');
        }}
        isDark={isDark}
      />
    </div>
  );
}
