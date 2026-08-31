import React, { useRef } from 'react';
import Editor, { Monaco, OnMount } from '@monaco-editor/react';
import { SupportedLanguage, EditorSettings } from '../types';
import { LANGUAGES } from '../data/languages';

interface CodeEditorProps {
  language: SupportedLanguage;
  value: string;
  onChange: (value: string) => void;
  settings: EditorSettings;
  onRun: () => void;
  isDark: boolean;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  language,
  value,
  onChange,
  settings,
  onRun,
  isDark,
}) => {
  const editorRef = useRef<any>(null);
  const langConfig = LANGUAGES[language];

  const handleEditorDidMount: OnMount = (editor, monaco: Monaco) => {
    editorRef.current = editor;

    // Define custom Professional Polish dark theme
    monaco.editor.defineTheme('phoenix-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '64748B', fontStyle: 'italic' },
        { token: 'keyword', foreground: '38BDF8' },
        { token: 'string', foreground: '34D399' },
        { token: 'number', foreground: 'FBBF24' },
        { token: 'type', foreground: 'A78BFA' },
        { token: 'function', foreground: '60A5FA' },
      ],
      colors: {
        'editor.background': '#0F172A',
        'editor.foreground': '#E2E8F0',
        'editorLineNumber.foreground': '#475569',
        'editorLineNumber.activeForeground': '#38BDF8',
        'editor.selectionBackground': '#334155',
        'editor.inactiveSelectionBackground': '#1E293B',
        'editorCursor.foreground': '#38BDF8',
        'editor.lineHighlightBackground': '#1E293B40',
      },
    });

    // Define clean light theme
    monaco.editor.defineTheme('phoenix-light', {
      base: 'vs',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#F8FAFC',
        'editor.foreground': '#0F172A',
        'editorLineNumber.foreground': '#94A3B8',
        'editorLineNumber.activeForeground': '#2563EB',
      },
    });

    monaco.editor.setTheme(isDark ? 'phoenix-dark' : 'phoenix-light');

    // Add Ctrl+Enter or Cmd+Enter keybinding for execution
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      onRun();
    });

    // Add Shift+Alt+F for auto-format
    editor.addCommand(monaco.KeyMod.Shift | monaco.KeyMod.Alt | monaco.KeyCode.KeyF, () => {
      editor.getAction('editor.action.formatDocument')?.run();
    });
  };

  return (
    <div className="w-full h-full relative overflow-hidden">
      <Editor
        height="100%"
        language={langConfig.monacoLanguage}
        value={value}
        onChange={(val) => onChange(val || '')}
        theme={isDark ? 'phoenix-dark' : 'phoenix-light'}
        onMount={handleEditorDidMount}
        loading={
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-400">
            <div className="w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-mono">Loading Monaco Editor Engine...</span>
          </div>
        }
        options={{
          fontSize: settings.fontSize,
          tabSize: settings.tabSize,
          wordWrap: settings.wordWrap,
          minimap: { enabled: settings.minimap },
          lineNumbers: settings.lineNumbers,
          scrollBeyondLastLine: false,
          automaticLayout: true,
          fontFamily: "'Fira Code', Consolas, Monaco, monospace",
          fontLigatures: true,
          cursorBlinking: 'smooth',
          cursorSmoothCaretAnimation: 'on',
          smoothScrolling: true,
          renderLineHighlight: 'all',
          bracketPairColorization: { enabled: true },
          autoClosingBrackets: 'always',
          suggestOnTriggerCharacters: true,
          padding: { top: 12, bottom: 12 },
        }}
      />
    </div>
  );
};
