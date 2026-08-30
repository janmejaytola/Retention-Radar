import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Bot, HelpCircle, CornerDownLeft, RefreshCw, Zap } from 'lucide-react';
import { CustomerAccount } from '../types';

interface AskRadarAssistantProps {
  onAccountSelect?: (accountId: string) => void;
  accounts?: CustomerAccount[];
}

export const AskRadarAssistant: React.FC<AskRadarAssistantProps> = ({ onAccountSelect, accounts }) => {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState('Analyzing risk signals...');
  const [response, setResponse] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [usedModel, setUsedModel] = useState<string | null>(null);

  const loadingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const sampleQuestions = [
    'Which accounts are renewing in the next 45 days with declining usage?',
    'What is our total MRR at critical churn risk?',
    'Summarize why Apex Global Logistics and Novaware Software are flagging red.',
    'Which accounts have 100% seat utilization and are ready for an expansion upgrade?',
  ];

  useEffect(() => {
    if (isLoading) {
      const stages = [
        'Analyzing risk signals...',
        'Scanning account usage & ticket telemetry...',
        'Synthesizing conversational response...',
      ];
      let step = 0;
      setLoadingStage(stages[0]);

      loadingIntervalRef.current = setInterval(() => {
        step = (step + 1) % stages.length;
        setLoadingStage(stages[step]);
      }, 500);
    } else {
      if (loadingIntervalRef.current) {
        clearInterval(loadingIntervalRef.current);
        loadingIntervalRef.current = null;
      }
    }

    return () => {
      if (loadingIntervalRef.current) {
        clearInterval(loadingIntervalRef.current);
      }
    };
  }, [isLoading]);

  const handleAsk = async (questionToAsk?: string) => {
    const q = questionToAsk || query;
    if (!q.trim() || isLoading) return;

    setIsLoading(true);
    setIsStreaming(true);
    setResponse('');
    setUsedModel(null);

    try {
      const res = await fetch('/api/ask-radar/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, accounts: accounts }),
      });

      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      if (!res.body) throw new Error('No stream body');

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulatedText = '';
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const block of lines) {
          if (!block.trim()) continue;

          let eventType = 'message';
          let eventData = '';

          const blockLines = block.split('\n');
          for (const line of blockLines) {
            if (line.startsWith('event:')) {
              eventType = line.replace(/^event:\s*/, '').trim();
            } else if (line.startsWith('data:')) {
              eventData = line.replace(/^data:\s*/, '').trim();
            }
          }

          if (eventData) {
            try {
              const parsed = JSON.parse(eventData);
              if (eventType === 'start' && parsed.model) {
                setUsedModel(parsed.model);
              } else if (eventType === 'chunk' && parsed.text) {
                accumulatedText += parsed.text;
                setResponse(accumulatedText);
              } else if (eventType === 'done') {
                if (parsed.fullText) {
                  accumulatedText = parsed.fullText;
                  setResponse(accumulatedText);
                }
                if (parsed.model) {
                  setUsedModel(parsed.model);
                }
              }
            } catch (pErr) {
              console.warn('SSE parse warning:', pErr);
            }
          }
        }
      }

      setResponse(accumulatedText || 'Telemetry query completed.');
      setIsStreaming(false);
    } catch (err) {
      console.warn('Streaming failed, attempting fallback query:', err);

      try {
        const fallbackRes = await fetch('/api/ask-radar', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question: q, accounts: accounts }),
        });

        if (fallbackRes.ok) {
          const data = await fallbackRes.json();
          setResponse(data.answer);
          setUsedModel(data.model || 'gemini-2.5-flash');
        } else {
          throw new Error('Fallback failed');
        }
      } catch {
        setResponse(
          'Unable to query the Retention Radar Copilot at this moment. Please check your connection or try again.'
        );
      } finally {
        setIsStreaming(false);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-950 text-white rounded-2xl p-6 shadow-md border border-indigo-800/40 relative overflow-hidden">
      {/* Background ambient decoration */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

      <div className="relative z-10 space-y-4">
        {/* Header Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <span>Ask Retention Radar Copilot</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-indigo-500/30 text-indigo-200 rounded-full border border-indigo-400/30 flex items-center gap-1">
                  <Zap className="w-2.5 h-2.5 text-amber-400 fill-current" />
                  Gemini 2.5 Flash
                </span>
              </h3>
              <p className="text-xs text-slate-300">
                Fast conversational telemetry copilot answering questions with prioritized signals.
              </p>
            </div>
          </div>

          {response && (
            <button
              onClick={() => {
                setResponse(null);
                setQuery('');
              }}
              className="text-xs text-slate-400 hover:text-white transition-colors flex items-center gap-1 cursor-pointer self-start sm:self-auto"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Clear Answer</span>
            </button>
          )}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk();
          }}
          className="relative flex items-center"
        >
          <input
            id="input-ask-radar"
            type="text"
            placeholder="e.g. Which Enterprise accounts have critical unresolved tickets and renewal within 60 days?"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={isLoading}
            className="w-full pl-4 pr-24 py-3 text-xs sm:text-sm bg-slate-800/90 text-white rounded-xl border border-slate-700 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30 focus:outline-none placeholder:text-slate-400 shadow-inner"
          />
          <button
            type="submit"
            disabled={!query.trim() || isLoading}
            className="absolute right-2 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-bold text-xs rounded-lg transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            {isLoading ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <>
                <span>Ask AI</span>
                <CornerDownLeft className="w-3 h-3" />
              </>
            )}
          </button>
        </form>

        {/* Suggestion Prompts */}
        {!response && !isLoading && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] text-slate-400 font-medium mr-1 flex items-center gap-1">
              <HelpCircle className="w-3 h-3" /> Suggested queries:
            </span>
            {sampleQuestions.map((q, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setQuery(q);
                  handleAsk(q);
                }}
                className="text-[11px] bg-slate-800/80 hover:bg-slate-700/90 text-indigo-200 hover:text-white px-2.5 py-1 rounded-lg border border-slate-700/80 transition-colors cursor-pointer text-left"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Multi-Step Loading State */}
        {isLoading && !response && (
          <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 flex flex-col gap-2 animate-in fade-in duration-150">
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin shrink-0" />
              <p className="text-xs text-indigo-200 font-medium">{loadingStage}</p>
            </div>
            <div className="w-full bg-slate-700/50 h-1 rounded-full overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-500 to-indigo-400 h-full rounded-full animate-[shimmer_1s_infinite] w-2/3" />
            </div>
          </div>
        )}

        {/* Streaming / Final Response Box */}
        {response && (
          <div className="p-4 rounded-xl bg-slate-800/90 border border-indigo-500/30 text-xs sm:text-sm text-slate-200 leading-relaxed space-y-2 animate-in fade-in duration-200 shadow-lg">
            <div className="flex items-center justify-between pb-2 border-b border-slate-700 text-[11px] text-indigo-300 font-bold">
              <span className="flex items-center gap-1.5">
                <Bot className="w-3.5 h-3.5 text-indigo-400" />
                Retention Radar AI Response
              </span>
              <span className="text-slate-400 text-[10px]">
                Grounding: {usedModel || 'gemini-2.5-flash'}
              </span>
            </div>
            <div className="whitespace-pre-line text-slate-100 font-sans leading-relaxed pt-1">
              {response}
              {isStreaming && (
                <span className="inline-block w-1.5 h-3.5 bg-indigo-400 animate-pulse ml-1 align-middle" />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
