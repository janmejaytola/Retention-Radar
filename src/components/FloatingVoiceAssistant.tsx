import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CustomerAccount } from '../types';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  X,
  Sparkles,
  RotateCcw,
  Bot,
  User,
  Square,
  ChevronDown,
  ExternalLink,
  AlertCircle,
  Zap,
  Wifi,
  WifiOff,
  CheckCircle2,
  Radio,
} from 'lucide-react';

interface FloatingVoiceAssistantProps {
  accounts: CustomerAccount[];
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isSpoken?: boolean;
  isStreaming?: boolean;
}

const STORAGE_KEY_MESSAGES = 'retention_radar_copilot_messages';

export const FloatingVoiceAssistant: React.FC<FloatingVoiceAssistantProps> = ({ accounts }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [messages, setMessages] = useState<Message[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(STORAGE_KEY_MESSAGES);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        }
      } catch {}
    }
    return [
      {
        id: 'welcome',
        role: 'assistant',
        text: `Hello! I'm your **Retention Radar Voice Copilot**. You can speak or type any question about customer churn risk, revenue at danger, or renewal timelines.\n\nTry asking: *"Which accounts need attention today?"* or *"Summarize Apex Global Logistics"*`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ];
  });
  const [inputValue, setInputValue] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingStage, setLoadingStage] = useState<string>('Analyzing risk signals...');
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [voiceOutputEnabled, setVoiceOutputEnabled] = useState<boolean>(true);
  const [speechSupported, setSpeechSupported] = useState<boolean>(true);
  const [transcriptPreview, setTranscriptPreview] = useState<string>('');
  const [micErrorMessage, setMicErrorMessage] = useState<string | null>(null);
  const [isInsideIframe, setIsInsideIframe] = useState<boolean>(false);

  // Offline / Online state detection
  const [isOnline, setIsOnline] = useState<boolean>(() => {
    return typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean'
      ? navigator.onLine
      : true;
  });
  const [showBackOnlineToast, setShowBackOnlineToast] = useState<boolean>(false);
  const [offlineNotice, setOfflineNotice] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const loadingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Suggested prompt chips
  const suggestedQueries = [
    'Which accounts need attention today?',
    'Summarize Apex Global Logistics',
    'What is our total at-risk MRR?',
    'Which accounts have renewals in < 60 days?',
  ];

  // Save messages to localStorage whenever updated
  useEffect(() => {
    if (typeof window !== 'undefined' && messages.length > 0) {
      try {
        const cacheable = messages.slice(-20).map((m) => ({
          id: m.id,
          role: m.role,
          text: m.text,
          timestamp: m.timestamp,
        }));
        localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(cacheable));
      } catch {}
    }
  }, [messages]);

  // Online / Offline event detection
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setOfflineNotice(null);
      setShowBackOnlineToast(true);
      const timer = setTimeout(() => {
        setShowBackOnlineToast(false);
      }, 4000);
      return () => clearTimeout(timer);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowBackOnlineToast(false);
      if (isListening) {
        try {
          recognitionRef.current?.stop();
        } catch {}
        setIsListening(false);
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [isListening]);

  // Detect iframe environment
  useEffect(() => {
    try {
      setIsInsideIframe(window.self !== window.top);
    } catch {
      setIsInsideIframe(true);
    }
  }, []);

  // Auto-scroll messages
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isOpen]);

  // Loading stage animation timer
  useEffect(() => {
    if (isLoading) {
      const stages = [
        'Analyzing risk signals...',
        'Scanning account telemetry & tickets...',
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

  // Initialize Speech Recognition
  const initSpeechRecognition = () => {
    if (typeof window === 'undefined') return null;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechSupported(false);
      return null;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setTranscriptPreview('');
        setMicErrorMessage(null);
      };

      recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        const currentText = finalTranscript || interimTranscript;
        setTranscriptPreview(currentText);
        setInputValue(currentText);

        if (finalTranscript.trim()) {
          try {
            recognition.stop();
          } catch {}
          handleSubmitQuery(finalTranscript.trim());
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
        setTranscriptPreview('');

        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          if (isInsideIframe) {
            setMicErrorMessage(
              "Voice input isn't available in this preview — please open the app in a new tab to use the mic."
            );
          } else {
            setMicErrorMessage(
              'Microphone access is blocked. Please allow microphone permissions in your browser.'
            );
          }
        } else if (event.error === 'no-speech') {
          // Silent reset
        } else if (event.error === 'network') {
          setMicErrorMessage('Voice network service was interrupted. Please try again or use text input.');
        } else if (event.error !== 'aborted') {
          setMicErrorMessage(`Voice input error (${event.error}). Please use text input or open in a new tab.`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      return recognition;
    } catch (err) {
      console.warn('Speech recognition initialization error:', err);
      setSpeechSupported(false);
      return null;
    }
  };

  useEffect(() => {
    initSpeechRecognition();

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }
      stopSpeaking();
    };
  }, []);

  // Text-To-Speech (TTS)
  const speakText = (rawText: string) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    try {
      window.speechSynthesis.cancel();
      currentUtteranceRef.current = null;

      const cleanText = rawText
        .replace(/\*\*(.*?)\*\*/g, '$1')
        .replace(/\*(.*?)\*/g, '$1')
        .replace(/#{1,6}\s?/g, '')
        .replace(/`/g, '')
        .replace(/\[(.*?)\]\(.*?\)/g, '$1')
        .replace(/[•\-\*]\s/g, '')
        .trim();

      if (!cleanText) return;

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = 1.05;
      utterance.pitch = 1.0;
      utterance.lang = 'en-US';

      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(
        (v) =>
          (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Samantha') || v.name.includes('Premium')) &&
          v.lang.startsWith('en')
      );
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      utterance.onstart = () => {
        setIsSpeaking(true);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        currentUtteranceRef.current = null;
      };

      utterance.onerror = (e) => {
        if (e.error !== 'interrupted' && e.error !== 'canceled') {
          console.warn('TTS playback issue:', e.error);
        }
        setIsSpeaking(false);
        currentUtteranceRef.current = null;
      };

      currentUtteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn('TTS playback error:', err);
      setIsSpeaking(false);
    }
  };

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
    setIsSpeaking(false);
    currentUtteranceRef.current = null;
  };

  // Toggle Voice Input
  const handleToggleVoice = () => {
    if (!isOnline) {
      setOfflineNotice('Voice Copilot needs an internet connection — you can still browse your last-loaded data.');
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      setIsListening(false);
      return;
    }

    stopSpeaking();
    setMicErrorMessage(null);
    setOfflineNotice(null);

    let recognition = recognitionRef.current;
    if (!recognition) {
      recognition = initSpeechRecognition();
    }

    if (!recognition) {
      if (isInsideIframe) {
        setMicErrorMessage(
          "Microphone capture is restricted in iframe preview. Open the app in a new tab for full voice support, or use text input."
        );
      } else {
        setMicErrorMessage(
          "Voice recognition isn't supported in this browser. Please type your query below."
        );
      }
      return;
    }

    try {
      recognition.start();
    } catch (err: any) {
      console.warn('SpeechRecognition start error:', err);
      try {
        recognition.stop();
        setTimeout(() => {
          recognition.start();
        }, 150);
      } catch {
        setMicErrorMessage('Unable to activate microphone. Please try typing your question.');
      }
    }
  };

  // Submit query with fast SSE streaming
  const handleSubmitQuery = async (queryText: string) => {
    const textToSubmit = queryText.trim();
    if (!textToSubmit || isLoading) return;

    if (!isOnline) {
      setOfflineNotice('Voice Copilot needs an internet connection — you can still browse your last-loaded data.');
      return;
    }

    if (isListening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    stopSpeaking();
    setOfflineNotice(null);

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: textToSubmit,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const assistantMsgId = `assistant-${Date.now()}`;
    const initialAssistantMsg: Message = {
      id: assistantMsgId,
      role: 'assistant',
      text: '',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isStreaming: true,
    };

    setMessages((prev) => [...prev, userMsg, initialAssistantMsg]);
    setInputValue('');
    setTranscriptPreview('');
    setIsLoading(true);

    const historyContext = messages
      .filter((m) => m.id !== 'welcome' && m.text.trim())
      .slice(-4)
      .map((m) => ({ role: m.role, text: m.text }));

    try {
      const response = await fetch('/api/ask-radar/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: textToSubmit,
          history: historyContext,
          spokenMode: true,
          accounts: accounts,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error ${response.status}`);
      }

      if (!response.body) {
        throw new Error('No streaming response body');
      }

      const reader = response.body.getReader();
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
              if (eventType === 'chunk' && parsed.text) {
                accumulatedText += parsed.text;
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === assistantMsgId
                      ? { ...msg, text: accumulatedText, isStreaming: true }
                      : msg
                  )
                );
              } else if (eventType === 'done' && parsed.fullText) {
                accumulatedText = parsed.fullText;
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === assistantMsgId
                      ? { ...msg, text: accumulatedText, isStreaming: false }
                      : msg
                  )
                );
              }
            } catch (parseErr) {
              console.warn('SSE parse error:', parseErr);
            }
          }
        }
      }

      // Mark streaming complete
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMsgId
            ? { ...msg, text: accumulatedText || 'Analyzed portfolio signals.', isStreaming: false }
            : msg
        )
      );

      // Trigger TTS if voice output is enabled
      if (voiceOutputEnabled && accumulatedText) {
        speakText(accumulatedText);
      }
    } catch (err: any) {
      console.warn('Streaming Copilot error, falling back to direct query:', err?.message || err);

      try {
        const fallbackRes = await fetch('/api/ask-radar', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question: textToSubmit,
            history: historyContext,
            spokenMode: true,
            accounts: accounts,
          }),
        });

        if (fallbackRes.ok) {
          const data = await fallbackRes.json();
          const fallbackText = data.answer || 'Telemetry query completed.';

          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMsgId
                ? { ...msg, text: fallbackText, isStreaming: false }
                : msg
            )
          );

          if (voiceOutputEnabled) {
            speakText(fallbackText);
          }
        } else {
          throw new Error('Fallback failed');
        }
      } catch {
        const qLower = textToSubmit.toLowerCase().trim();
        let fallbackMsg = '';

        if (
          qLower === 'who are you' ||
          qLower.startsWith('who are you') ||
          qLower.includes('what can you do') ||
          qLower.includes('introduce yourself') ||
          qLower.includes('what are you') ||
          qLower === 'help'
        ) {
          fallbackMsg = `I'm the **Retention Radar Voice Copilot**. Ask me about account health, churn risk, high-priority accounts needing attention, or specific customer summaries.`;
        } else {
          // Check specific account
          const matched = (accounts || []).find((a) => {
            const nl = a.name.toLowerCase();
            return qLower.includes(nl) || nl.split(' ').some((p) => p.length > 3 && qLower.includes(p));
          });

          if (matched) {
            fallbackMsg = `**${matched.name}** has a Risk Score of **${matched.riskScore}/100** (${matched.riskCategory.toUpperCase()} RISK, $${matched.mrr.toLocaleString()}/mo MRR) with contract renewal in **${matched.contractRenewalDays} days**. Recommended Action: ${matched.recommendedAction}`;
          } else {
            const sorted = [...(accounts || [])].sort((a, b) => b.riskScore - a.riskScore);
            const topHigh = sorted.filter((a) => a.riskScore >= 65);
            const topAccountsStr =
              topHigh.length > 0
                ? topHigh
                    .slice(0, 3)
                    .map(
                      (a) =>
                        `${a.name} (Risk: ${a.riskScore}/100, $${a.mrr.toLocaleString()}/mo, Renewal in ${a.contractRenewalDays}d)`
                    )
                    .join(', ')
                : 'Apex Global Logistics (Risk: 92/100) and Novaware Software (Risk: 86/100)';
            fallbackMsg = `Retention Radar is actively monitoring your customer accounts. Critical priority accounts needing immediate intervention are: ${topAccountsStr}.`;
          }
        }

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId
              ? { ...msg, text: fallbackMsg, isStreaming: false }
              : msg
          )
        );

        if (voiceOutputEnabled) {
          speakText(fallbackMsg);
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    stopSpeaking();
    const resetMessages: Message[] = [
      {
        id: 'welcome',
        role: 'assistant',
        text: `Conversation cleared. I'm ready to answer any questions about your B2B account health and retention signals!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ];
    setMessages(resetMessages);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(resetMessages));
      } catch {}
    }
  };

  const handleOpenNewTab = () => {
    if (typeof window !== 'undefined') {
      window.open(window.location.href, '_blank');
    }
  };

  // Simple markdown renderer
  const renderMessageContent = (text: string) => {
    if (!text) return null;
    return text.split('\n\n').map((paragraph, pIdx) => {
      const lines = paragraph.split('\n');
      return (
        <div key={pIdx} className="space-y-1">
          {lines.map((line, lIdx) => {
            const formatted = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
            return (
              <p
                key={lIdx}
                className="leading-relaxed"
                dangerouslySetInnerHTML={{ __html: formatted }}
              />
            );
          })}
        </div>
      );
    });
  };

  return (
    <>
      {/* Floating Action Button (FAB) in bottom-right corner */}
      <div className="fixed bottom-6 right-6 z-40 flex items-center justify-center">
        {/* Subtle Glowing Ring Animation when Idle */}
        {!isOpen && (
          <>
            {/* Ambient outer expanding radar wave */}
            <span className="absolute -inset-2.5 rounded-full border border-indigo-400/30 animate-[ping_3.2s_cubic-bezier(0,0,0.2,1)_infinite] pointer-events-none" />
            {/* Subtle soft glowing aura */}
            <span className="absolute -inset-1.5 rounded-full bg-indigo-500/20 blur-xs animate-pulse pointer-events-none" />
          </>
        )}

        <button
          id="btn-voice-assistant-fab"
          onClick={() => {
            if (isOpen) {
              stopSpeaking();
              setIsOpen(false);
            } else {
              setIsOpen(true);
            }
          }}
          className={`relative group w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 cursor-pointer overflow-hidden border ${
            isOpen
              ? 'bg-slate-900 text-white border-slate-700 shadow-slate-950/60 scale-95'
              : 'bg-gradient-to-tr from-slate-950 via-slate-900 to-indigo-950 text-white border-indigo-400/50 hover:border-indigo-300 hover:scale-105 shadow-indigo-950/60 hover:shadow-indigo-900/50'
          }`}
          title={isOpen ? 'Close Radar Copilot' : 'Ask Retention Radar AI Copilot (Voice & Telemetry)'}
        >
          {/* Animated Background Radar Conics */}
          {!isOpen && (
            <div className="absolute inset-0 opacity-25 group-hover:opacity-40 transition-opacity pointer-events-none">
              <div className="w-full h-full rounded-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-500/40 via-transparent to-transparent" />
            </div>
          )}

          {/* Icon state transition */}
          <div className="relative flex items-center justify-center">
            {isOpen ? (
              <X className="w-5 h-5 text-slate-300 group-hover:text-white transition-colors" />
            ) : (
              <div className="relative w-8 h-8 flex items-center justify-center">
                {/* Concentric Radar Rings */}
                <span className="absolute inset-0 rounded-full border border-indigo-400/35 group-hover:border-indigo-400/60 transition-colors" />
                <span className="absolute inset-1.5 rounded-full border border-indigo-300/45 group-hover:border-indigo-300/80 transition-colors" />

                {/* Central Pulse / Radar Beacon Icon */}
                <Radio className="w-4 h-4 text-indigo-200 group-hover:text-white transition-colors" />

                {/* Tiny Radar Sweep Ping Sparkle */}
                <Sparkles className="w-2.5 h-2.5 text-amber-300 absolute -top-1 -right-1 animate-pulse" />
              </div>
            )}
          </div>

          {/* Active Speaking Indicator */}
          {isSpeaking && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 items-center justify-center text-[8px] text-white">
                🔊
              </span>
            </span>
          )}

          {/* Active Listening Indicator */}
          {isListening && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500"></span>
            </span>
          )}

          {/* Offline Status Badge on button */}
          {!isOnline && !isOpen && (
            <span
              className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-amber-500 border-2 border-slate-900 flex items-center justify-center text-[8px] text-white font-bold"
              title="Offline mode"
            >
              !
            </span>
          )}
        </button>
      </div>

      {/* Expanded Voice / Chat Panel with Smooth Motion Transition */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: 'spring', stiffness: 360, damping: 26 }}
            className="fixed bottom-24 right-4 sm:right-6 w-[calc(100vw-2rem)] sm:w-[430px] h-[580px] max-h-[calc(100vh-7.5rem)] bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-3 bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-2.5">
                {/* Radar Brand Icon */}
                <div className="w-8 h-8 rounded-lg bg-indigo-950/80 border border-indigo-400/30 flex items-center justify-center relative overflow-hidden">
                  <Radio className="w-4 h-4 text-indigo-300" />
                  <span
                    className={`absolute bottom-0 right-0 w-2 h-2 rounded-full ${
                      isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                    }`}
                  />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-sm font-bold text-white font-['Plus_Jakarta_Sans']">
                      Radar Voice Copilot
                    </h3>
                    {/* Online vs Offline Status Badge */}
                    {isOnline ? (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        <Wifi className="w-2.5 h-2.5 text-emerald-400" />
                        Live Telemetry
                      </span>
                    ) : (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 flex items-center gap-1">
                        <WifiOff className="w-2.5 h-2.5 text-amber-400" />
                        Offline — showing cached data
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-300 flex items-center gap-1">
                    <span>{isOnline ? 'Gemini 2.5 Flash' : 'Offline Cached Mode'}</span>
                    <span>•</span>
                    <span>{accounts.length} accounts indexed</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {/* Voice output toggle */}
                <button
                  onClick={() => {
                    if (voiceOutputEnabled) {
                      stopSpeaking();
                      setVoiceOutputEnabled(false);
                    } else {
                      setVoiceOutputEnabled(true);
                    }
                  }}
                  className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                    voiceOutputEnabled
                      ? 'text-indigo-300 hover:bg-white/10'
                      : 'text-slate-500 hover:bg-white/10'
                  }`}
                  title={
                    voiceOutputEnabled
                      ? 'Voice output enabled (Click to mute)'
                      : 'Voice output muted (Click to enable)'
                  }
                >
                  {voiceOutputEnabled ? (
                    <Volume2 className="w-4 h-4 text-indigo-300" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-slate-400" />
                  )}
                </button>

                {/* Open in new tab helper */}
                {isInsideIframe && (
                  <button
                    onClick={handleOpenNewTab}
                    className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                    title="Open in new tab for full mic access"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}

                {/* Clear history */}
                <button
                  onClick={handleClearHistory}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                  title="Clear conversation history"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                {/* Close panel */}
                <button
                  onClick={() => {
                    stopSpeaking();
                    setIsOpen(false);
                  }}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                  title="Minimize voice assistant"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Back Online Reconnection Banner */}
            {showBackOnlineToast && (
              <div className="px-3.5 py-1.5 bg-emerald-900/90 text-white text-xs flex items-center justify-between border-b border-emerald-500/30 animate-in fade-in duration-200 shrink-0">
                <div className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-[11px]">Back online — live AI & streaming restored</span>
                </div>
                <button
                  onClick={() => setShowBackOnlineToast(false)}
                  className="text-emerald-300 hover:text-white p-0.5 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            {/* Microphone Permission / Fallback Alert Banner */}
            {micErrorMessage && (
              <div className="px-3.5 py-2.5 bg-amber-50 border-b border-amber-200 text-xs text-amber-900 flex items-start justify-between gap-2 animate-in fade-in duration-150 shrink-0">
                <div className="flex items-start gap-2 flex-1">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-medium leading-snug">{micErrorMessage}</p>
                    {isInsideIframe && (
                      <button
                        onClick={handleOpenNewTab}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 hover:text-indigo-900 underline cursor-pointer"
                      >
                        <span>Open App in New Tab</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => setMicErrorMessage(null)}
                  className="text-amber-500 hover:text-amber-800 p-0.5 rounded cursor-pointer"
                  title="Dismiss"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Active Speaking Audio Banner */}
            {isSpeaking && (
              <div className="px-3 py-1.5 bg-indigo-50 border-b border-indigo-100 flex items-center justify-between text-xs text-indigo-900 animate-in fade-in duration-150 shrink-0">
                <div className="flex items-center gap-2">
                  <span className="flex gap-0.5 items-end h-3.5">
                    <span className="w-1 bg-indigo-600 rounded-full animate-[bounce_0.6s_infinite_100ms] h-2"></span>
                    <span className="w-1 bg-indigo-600 rounded-full animate-[bounce_0.6s_infinite_200ms] h-3.5"></span>
                    <span className="w-1 bg-indigo-600 rounded-full animate-[bounce_0.6s_infinite_300ms] h-2.5"></span>
                  </span>
                  <span className="font-semibold text-[11px]">Speaking response aloud...</span>
                </div>
                <button
                  onClick={stopSpeaking}
                  className="px-2 py-0.5 rounded bg-indigo-200 hover:bg-indigo-300 text-indigo-950 font-bold text-[10px] flex items-center gap-1 cursor-pointer"
                >
                  <Square className="w-2.5 h-2.5 fill-current" />
                  <span>Stop</span>
                </button>
              </div>
            )}

            {/* Messages Feed */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-slate-50/50 text-xs">
              {messages.map((msg) => {
                if (msg.role === 'assistant' && !msg.text && msg.isStreaming) {
                  return null;
                }

                return (
                  <div
                    key={msg.id}
                    className={`flex gap-2 ${
                      msg.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {msg.role === 'assistant' && (
                      <div className="w-6 h-6 rounded-md bg-indigo-100 border border-indigo-200 text-indigo-700 flex items-center justify-center shrink-0 mt-0.5">
                        <Bot className="w-3.5 h-3.5" />
                      </div>
                    )}

                    <div
                      className={`max-w-[85%] rounded-2xl p-3 shadow-2xs space-y-1.5 ${
                        msg.role === 'user'
                          ? 'bg-slate-900 text-white rounded-br-xs font-medium'
                          : 'bg-white border border-slate-200 text-slate-800 rounded-bl-xs'
                      }`}
                    >
                      <div className="text-xs">{renderMessageContent(msg.text)}</div>

                      {msg.isStreaming && (
                        <span className="inline-block w-1.5 h-3 bg-indigo-600 animate-pulse ml-0.5 align-middle" />
                      )}

                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 text-[10px] text-slate-400">
                        <span>{msg.timestamp}</span>
                        {msg.role === 'assistant' && !msg.isStreaming && (
                          <button
                            onClick={() => speakText(msg.text)}
                            className="text-indigo-600 hover:text-indigo-800 font-semibold inline-flex items-center gap-1 cursor-pointer"
                            title="Read aloud"
                          >
                            <Volume2 className="w-3 h-3" />
                            <span>Speak</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {msg.role === 'user' && (
                      <div className="w-6 h-6 rounded-md bg-slate-800 text-white flex items-center justify-center shrink-0 mt-0.5">
                        <User className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Dynamic Multi-Step Progress Indicator */}
              {isLoading && (
                <div className="flex gap-2 items-start animate-in fade-in duration-150">
                  <div className="w-6 h-6 rounded-md bg-indigo-100 border border-indigo-200 text-indigo-700 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                  <div className="p-3 bg-white border border-slate-200 rounded-2xl rounded-bl-xs shadow-2xs space-y-2 min-w-[200px]">
                    <div className="flex items-center gap-2 text-xs text-indigo-900 font-semibold">
                      <span className="w-2 h-2 rounded-full bg-indigo-600 animate-ping" />
                      <span>{loadingStage}</span>
                    </div>
                    {/* Subtle animated progress bar */}
                    <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                      <div className="bg-gradient-to-r from-indigo-500 to-indigo-700 h-full rounded-full animate-[shimmer_1.2s_infinite] w-3/4" />
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Suggestion Chips */}
            <div className="px-3 py-2 bg-white border-t border-slate-100 overflow-x-auto whitespace-nowrap flex gap-1.5 text-[11px] shrink-0">
              {suggestedQueries.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSubmitQuery(q)}
                  disabled={!isOnline}
                  className={`px-2.5 py-1 rounded-full transition-colors border shrink-0 font-medium ${
                    isOnline
                      ? 'bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 border-slate-200/80 cursor-pointer'
                      : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed opacity-60'
                  }`}
                  title={isOnline ? q : 'Query unavailable while offline'}
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Live Voice Recording Transcript Preview */}
            {isListening && (
              <div className="px-4 py-2.5 bg-red-50/95 border-t border-red-200 flex items-center justify-between text-xs text-red-900 animate-in fade-in duration-150 shrink-0">
                <div className="flex items-center gap-2 overflow-hidden">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping shrink-0" />
                  <span className="font-bold text-red-700 shrink-0">Listening:</span>
                  <span className="truncate italic text-red-950 font-medium">
                    {transcriptPreview || 'Speak now into microphone...'}
                  </span>
                </div>
                <button
                  onClick={handleToggleVoice}
                  className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-[10px] font-bold shrink-0 cursor-pointer shadow-xs"
                >
                  Done
                </button>
              </div>
            )}

            {/* Offline Info Notice Banner when user attempts interaction or is offline */}
            {(!isOnline || offlineNotice) && (
              <div className="px-3.5 py-2 bg-amber-50/90 border-t border-amber-200/80 text-xs text-amber-900 flex items-center gap-2 shrink-0 animate-in fade-in">
                <WifiOff className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <p className="leading-snug text-[11px]">
                  <span className="font-semibold">Voice Copilot needs an internet connection</span> — you can still browse your last-loaded data and previous answers above.
                </p>
              </div>
            )}

            {/* Footer Input Area */}
            <div className="p-3 bg-white border-t border-slate-200 shrink-0 space-y-2">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSubmitQuery(inputValue);
                }}
                className="flex items-center gap-2"
              >
                {/* Mic Action Button */}
                <button
                  type="button"
                  onClick={handleToggleVoice}
                  disabled={!isOnline || isLoading}
                  className={`p-2.5 rounded-xl flex items-center justify-center transition-all shadow-2xs relative ${
                    !isOnline
                      ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed opacity-60'
                      : isListening
                      ? 'bg-red-600 text-white animate-pulse cursor-pointer'
                      : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 cursor-pointer'
                  }`}
                  title={
                    !isOnline
                      ? 'Voice input requires an active internet connection'
                      : isListening
                      ? 'Click to stop listening'
                      : 'Click to speak question via microphone'
                  }
                >
                  {isListening ? (
                    <MicOff className="w-4 h-4" />
                  ) : (
                    <Mic className="w-4 h-4" />
                  )}
                </button>

                {/* Text Input */}
                <input
                  id="input-voice-assistant-text"
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={
                    !isOnline
                      ? 'Voice Copilot needs an internet connection — you can still browse your last-loaded data'
                      : isListening
                      ? 'Listening to voice...'
                      : 'Ask a question or tap mic...'
                  }
                  disabled={!isOnline || isLoading}
                  className={`flex-1 rounded-xl px-3.5 py-2 text-xs transition-all ${
                    !isOnline
                      ? 'bg-slate-100 text-slate-500 border border-slate-200 cursor-not-allowed placeholder:text-slate-400'
                      : 'bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white'
                  }`}
                />

                {/* Send Button */}
                <button
                  type="submit"
                  disabled={!isOnline || !inputValue.trim() || isLoading}
                  className={`p-2.5 rounded-xl text-white flex items-center justify-center transition-all shadow-2xs ${
                    isOnline && inputValue.trim() && !isLoading
                      ? 'bg-indigo-600 hover:bg-indigo-500 cursor-pointer'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                  title={!isOnline ? 'Unavailable offline' : 'Send query'}
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
