import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Sparkles,
  Wrench,
  Zap,
  Send,
  Check,
  ArrowRight,
  Copy,
  Lightbulb,
  Square,
  Trash2,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import { SupportedLanguage } from '../types';

interface AiAgentPanelProps {
  code: string;
  language: SupportedLanguage;
  lastError?: string;
  onApplyCode: (newCode: string) => void;
  isDark: boolean;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isError?: boolean;
}

type Segment =
  | { type: 'text'; content: string }
  | { type: 'code'; lang: string; content: string; complete: boolean };

function parseMessageSegments(raw: string): Segment[] {
  const normalized = raw.replace(/\r\n/g, '\n');
  const segments: Segment[] = [];
  const fenceRegex = /```([a-zA-Z0-9_+-]*)[ \t]*\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = fenceRegex.exec(normalized)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: 'text',
        content: normalized.slice(lastIndex, match.index),
      });
    }
    segments.push({
      type: 'code',
      lang: match[1] || '',
      content: match[2].replace(/\n$/, ''),
      complete: true,
    });
    lastIndex = fenceRegex.lastIndex;
  }

  const remaining = normalized.slice(lastIndex);
  if (remaining) {
    const openFenceMatch = remaining.match(/^([\s\S]*?)```([a-zA-Z0-9_+-]*)[ \t]*\n([\s\S]*)$/);
    if (openFenceMatch) {
      if (openFenceMatch[1]) {
        segments.push({ type: 'text', content: openFenceMatch[1] });
      }
      segments.push({
        type: 'code',
        lang: openFenceMatch[2] || '',
        content: openFenceMatch[3],
        complete: false,
      });
    } else {
      segments.push({ type: 'text', content: remaining });
    }
  }

  return segments;
}

function looksLikeCodeSnippet(text: string): boolean {
  if (text.includes('```')) return false;
  const lines = text.split('\n');
  const hasCodeSignals =
    /(\b(public\s+class|import\s+|#include|def\s+\w+|function\s+\w+|const\s+\w+\s*=|System\.out\.|console\.log|printf\(|cout\s*<<)\b|[{};]\s*$)/.test(
      text
    );
  return hasCodeSignals && (lines.length >= 2 || text.length > 80);
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('`') && token.endsWith('`') && token.length >= 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-slate-800 text-emerald-300 font-mono text-[11px]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    if (token.startsWith('**') && token.endsWith('**') && token.length >= 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-100">
          {token.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

const FormattedTextBlock: React.FC<{ content: string }> = ({ content }) => {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  return (
    <div className="space-y-1.5 leading-relaxed text-slate-300">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;

        if (trimmed.startsWith('### ')) {
          return (
            <h5 key={i} className="font-semibold text-slate-100 text-xs pt-1">
              {renderInlineFormatting(trimmed.slice(4))}
            </h5>
          );
        }
        if (trimmed.startsWith('## ') || trimmed.startsWith('# ')) {
          const title = trimmed.replace(/^#+\s*/, '');
          return (
            <h4 key={i} className="font-bold text-slate-100 text-[13px] pt-1">
              {renderInlineFormatting(title)}
            </h4>
          );
        }
        if (/^[-*•]\s+/.test(trimmed)) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="text-emerald-400 select-none">•</span>
              <span>{renderInlineFormatting(trimmed.replace(/^[-*•]\s+/, ''))}</span>
            </div>
          );
        }
        if (/^\d+\.\s+/.test(trimmed)) {
          const numMatch = trimmed.match(/^(\d+\.)\s+(.*)$/);
          if (numMatch) {
            return (
              <div key={i} className="flex items-start gap-2 pl-1">
                <span className="text-emerald-400 font-mono text-[11px] pt-0.5 select-none">
                  {numMatch[1]}
                </span>
                <span>{renderInlineFormatting(numMatch[2])}</span>
              </div>
            );
          }
        }
        return <p key={i}>{renderInlineFormatting(line)}</p>;
      })}
    </div>
  );
};

export const AiAgentPanel: React.FC<AiAgentPanelProps> = ({
  code,
  language,
  lastError,
  onApplyCode,
  isDark,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [userPrompt, setUserPrompt] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [appliedId, setAppliedId] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isStreaming]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [userPrompt]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
  }, []);

  const sendMessage = useCallback(
    async (promptText: string, options?: { isRetry?: boolean }) => {
      const trimmed = promptText.trim();
      if (!trimmed || isStreaming) return;

      const isRetry = Boolean(options?.isRetry);
      setLastFailedPrompt(null);
      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: trimmed,
      };
      const assistantId = `m-${Date.now() + 1}`;
      const assistantPlaceholder: ChatMessage = {
        id: assistantId,
        role: 'model',
        text: '',
      };

      const cleanHistory = messages.filter((m) => !m.isError);
      const historyForApi = (isRetry ? cleanHistory : [...cleanHistory, userMsg]).map((m) => ({
        role: m.role,
        text: m.text,
      }));

      setMessages((prev) => {
        const withoutErrors = prev.filter((m) => !m.isError);
        return isRetry
          ? [...withoutErrors, assistantPlaceholder]
          : [...prev, userMsg, assistantPlaceholder];
      });
      setIsStreaming(true);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const response = await fetch('/api/ai/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            messages: historyForApi,
            code,
            language,
            lastError: lastError || '',
          }),
        });

        if (!response.ok) {
          let errText = `Request failed (${response.status})`;
          try {
            const errJson = await response.json();
            if (errJson?.error) errText = errJson.error;
          } catch {
            // keep default error message
          }
          throw new Error(errText);
        }

        const reader = response.body?.getReader();
        if (!reader) {
          throw new Error('Streaming response body unavailable.');
        }

        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split('\n\n');
          buffer = events.pop() || '';

          for (const event of events) {
            const lines = event.split('\n');
            for (const line of lines) {
              if (!line.startsWith('data: ')) continue;
              const payload = line.slice(6).trim();
              if (payload === '[DONE]') continue;

              try {
                const parsed = JSON.parse(payload);
                if (parsed.error) {
                  throw new Error(parsed.error);
                }
                if (parsed.text) {
                  accumulated += parsed.text;
                  setMessages((prev) =>
                    prev.map((m) => (m.id === assistantId ? { ...m, text: accumulated } : m))
                  );
                }
              } catch (parseErr: any) {
                if (parseErr?.message && !parseErr.message.includes('JSON')) {
                  throw parseErr;
                }
              }
            }
          }
        }

        if (!accumulated.trim()) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, text: 'No response returned. Please try again.', isError: true }
                : m
            )
          );
          setLastFailedPrompt(trimmed);
        }
      } catch (err: any) {
        if (err?.name === 'AbortError') {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId && !m.text
                ? { ...m, text: 'Generation stopped.' }
                : m
            )
          );
        } else {
          const message = err?.message || 'Unable to reach AI assistant.';
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, text: message, isError: true } : m
            )
          );
          setLastFailedPrompt(trimmed);
        }
      } finally {
        abortRef.current = null;
        setIsStreaming(false);
      }
    },
    [code, isStreaming, language, lastError, messages]
  );

  const handleQuickAction = (action: 'explain' | 'fix' | 'optimize') => {
    if (action === 'explain') {
      sendMessage('Explain what this code does step by step, along with its time and space complexity.');
    } else if (action === 'fix') {
      sendMessage(
        lastError
          ? 'Diagnose the latest error in my code, explain the root cause briefly, and provide the complete fixed code.'
          : 'Check this code for any bugs, edge cases, or logic issues and provide the fixed code if needed.'
      );
    } else {
      sendMessage('Optimize this code for better time and space complexity and explain the improvements.');
    }
  };

  const handleCopyBlock = (blockId: string, blockCode: string) => {
    navigator.clipboard.writeText(blockCode);
    setCopiedId(blockId);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleApplyBlock = (blockId: string, blockCode: string) => {
    onApplyCode(blockCode);
    setAppliedId(blockId);
    setTimeout(() => setAppliedId(null), 2000);
  };

  const handleSubmit = () => {
    if (userPrompt.trim() && !isStreaming) {
      const text = userPrompt;
      setUserPrompt('');
      sendMessage(text);
    }
  };

  return (
    <div
      className={`w-full h-full flex flex-col font-sans select-text transition-colors ${
        isDark ? 'bg-[#0F172A] text-slate-200' : 'bg-[#fafafa] text-slate-900'
      }`}
    >
      {/* Top Bar */}
      <div
        className={`h-10 px-3 border-b flex items-center justify-between text-xs select-none ${
          isDark ? 'bg-[#1E293B] border-slate-800' : 'bg-slate-100 border-slate-200'
        }`}
      >
        <div className="flex items-center gap-1.5 font-semibold text-emerald-400">
          <Sparkles className="w-4 h-4" />
          <span>AI Code Assistant</span>
        </div>
        {messages.length > 0 && (
          <button
            onClick={() => {
              stopStreaming();
              setMessages([]);
              setLastFailedPrompt(null);
            }}
            className="flex items-center gap-1 px-2 py-1 rounded text-[11px] text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            title="Clear conversation"
          >
            <Trash2 className="w-3 h-3" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {/* Quick Action Chips */}
      <div
        className={`p-2.5 border-b flex flex-wrap gap-2 ${
          isDark ? 'bg-[#1E293B] border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <button
          onClick={() => handleQuickAction('explain')}
          disabled={isStreaming}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <Lightbulb className="w-3.5 h-3.5" />
          <span>Explain Code</span>
        </button>

        <button
          onClick={() => handleQuickAction('fix')}
          disabled={isStreaming}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 ${
            lastError
              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30'
              : 'bg-amber-500/15 text-amber-400 border border-amber-500/30 hover:bg-amber-500/25'
          }`}
        >
          <Wrench className="w-3.5 h-3.5" />
          <span>{lastError ? 'Fix Last Error' : 'Check for Bugs'}</span>
        </button>

        <button
          onClick={() => handleQuickAction('optimize')}
          disabled={isStreaming}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-500/15 text-blue-400 border border-blue-500/30 hover:bg-blue-500/25 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <Zap className="w-3.5 h-3.5 text-blue-400" />
          <span>Optimize</span>
        </button>
      </div>

      {/* Chat Stream Body */}
      <div ref={scrollRef} className="flex-1 p-4 overflow-y-auto space-y-4">
        {messages.length === 0 ? (
          <div className="py-10 text-center text-slate-400 flex flex-col items-center justify-center">
            <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-3">
              <Sparkles className="w-5 h-5" />
            </div>
            <p className="text-sm font-semibold text-slate-200">AI Code Assistant Ready</p>
            <p className="text-xs max-w-xs mt-1 text-slate-400 leading-relaxed">
              Your active {language.toUpperCase()} editor code is already attached automatically. Pick an action above or ask any question below.
            </p>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isLastModel = idx === messages.length - 1 && msg.role === 'model';
            if (msg.role === 'user') {
              const userSegments = parseMessageSegments(msg.text);
              const isRawCode = looksLikeCodeSnippet(msg.text);
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[90%] px-3.5 py-2.5 rounded-xl bg-blue-600/15 border border-blue-500/30 text-slate-100 text-xs leading-relaxed space-y-2 overflow-hidden">
                    {isRawCode ? (
                      <pre className="p-2.5 rounded-lg bg-[#0F172A]/90 border border-slate-800 font-mono text-[11px] text-slate-200 overflow-x-auto whitespace-pre leading-relaxed">
                        {msg.text}
                      </pre>
                    ) : (
                      userSegments.map((seg, sIdx) =>
                        seg.type === 'code' ? (
                          <pre
                            key={sIdx}
                            className="p-2.5 rounded-lg bg-[#0F172A]/90 border border-slate-800 font-mono text-[11px] text-slate-200 overflow-x-auto whitespace-pre leading-relaxed"
                          >
                            {seg.content}
                          </pre>
                        ) : (
                          <div key={sIdx} className="whitespace-pre-wrap break-words">
                            {seg.content}
                          </div>
                        )
                      )
                    )}
                  </div>
                </div>
              );
            }

            if (msg.isError) {
              return (
                <div
                  key={msg.id}
                  className="p-3.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-200 text-xs space-y-2"
                >
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{msg.text}</span>
                  </div>
                  {lastFailedPrompt && (
                    <button
                      onClick={() => sendMessage(lastFailedPrompt, { isRetry: true })}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-[11px] font-medium transition-colors"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Retry</span>
                    </button>
                  )}
                </div>
              );
            }

            const segments = parseMessageSegments(msg.text);

            return (
              <div
                key={msg.id}
                className={`p-3.5 rounded-xl border text-xs space-y-3 ${
                  isDark ? 'bg-[#1E293B] border-slate-700/80' : 'bg-white border-slate-200'
                }`}
              >
                {segments.length === 0 && isStreaming && isLastModel ? (
                  <div className="flex items-center gap-2 text-emerald-400 py-1">
                    <div className="w-3.5 h-3.5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                    <span className="text-xs text-slate-300">Generating response...</span>
                  </div>
                ) : (
                  segments.map((seg, sIdx) => {
                    if (seg.type === 'text') {
                      return <FormattedTextBlock key={sIdx} content={seg.content} />;
                    }
                    const blockId = `${msg.id}-${sIdx}`;
                    return (
                      <div
                        key={sIdx}
                        className="rounded-lg overflow-hidden border border-slate-800 bg-[#0F172A]"
                      >
                        <div className="px-3 py-1.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
                          <span className="font-mono text-[10px] uppercase text-slate-400">
                            {seg.lang || language}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => handleCopyBlock(blockId, seg.content)}
                              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-medium flex items-center gap-1 text-slate-200 transition-colors whitespace-nowrap shrink-0"
                            >
                              {copiedId === blockId ? (
                                <Check className="w-3 h-3 text-emerald-400" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                              <span>{copiedId === blockId ? 'Copied' : 'Copy'}</span>
                            </button>
                            <button
                              onClick={() => handleApplyBlock(blockId, seg.content)}
                              className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-[11px] font-semibold text-white flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                            >
                              {appliedId === blockId ? (
                                <Check className="w-3 h-3" />
                              ) : (
                                <ArrowRight className="w-3 h-3" />
                              )}
                              <span>{appliedId === blockId ? 'Applied' : 'Apply to Editor'}</span>
                            </button>
                          </div>
                        </div>
                        <pre className="p-3 font-mono text-[11px] overflow-x-auto text-emerald-300 max-h-64 leading-relaxed whitespace-pre">
                          {seg.content}
                        </pre>
                      </div>
                    );
                  })
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Interactive Ask AI Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
        className={`p-2.5 border-t flex items-end gap-2 ${
          isDark ? 'bg-[#1E293B] border-slate-800' : 'bg-slate-100 border-slate-200'
        }`}
      >
        <textarea
          ref={textareaRef}
          rows={1}
          value={userPrompt}
          onChange={(e) => setUserPrompt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
          placeholder="Ask AI about your code... (Shift+Enter for new line)"
          className={`flex-1 text-xs outline-none px-3 py-2 rounded-lg border resize-none leading-relaxed ${
            isDark
              ? 'bg-[#0F172A] border-slate-700 text-slate-200 placeholder:text-slate-500 focus:border-emerald-500'
              : 'bg-white border-slate-300 text-slate-800'
          }`}
        />
        {isStreaming ? (
          <button
            type="button"
            onClick={stopStreaming}
            className="px-3 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <Square className="w-3 h-3 fill-current" />
            <span>Stop</span>
          </button>
        ) : (
          <button
            type="submit"
            disabled={!userPrompt.trim()}
            className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Ask</span>
          </button>
        )}
      </form>
    </div>
  );
};
