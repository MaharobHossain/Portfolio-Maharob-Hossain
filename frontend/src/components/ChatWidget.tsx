import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, Loader2, MessageCircle, Send, UserCheck, X } from 'lucide-react';
import { chatService } from '../services/chatService';
import { ChatMessageItem } from '../types';
import { cn } from '../utils/cn';
import { extractApiError } from '../utils/format';

const STORAGE_KEY = 'maharob_chat_session_id';

const QUICK_PROMPTS = [
  'What are Maharob’s main skills?',
  'Tell me about his projects',
  'What Shopify services does he offer?',
  'How can I contact or hire him?',
];

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [input, setInput] = useState('');
  const [visitorName, setVisitorName] = useState('');
  const [isBooting, setIsBooting] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const initSession = async () => {
      setIsBooting(true);
      setError(null);
      try {
        if (sessionId) {
          try {
            const existing = await chatService.getSession(sessionId);
            setMessages(existing.messages);
            setIsBooting(false);
            return;
          } catch {
            // Session no longer exists; create a fresh one
          }
        }
        const created = await chatService.createSession({
          visitor_name: visitorName.trim() || undefined,
        });
        setSessionId(created.id);
        setMessages(created.messages);
        try {
          localStorage.setItem(STORAGE_KEY, created.id);
        } catch {
          // Ignore storage restrictions
        }
      } catch (err) {
        setError(extractApiError(err, 'Unable to start chat right now.'));
      } finally {
        setIsBooting(false);
      }
    };

    void initSession();
  }, [isOpen, sessionId, visitorName]);

  // Poll gently while open so manual replies from Maharob's Admin Dashboard appear live
  useEffect(() => {
    if (!isOpen || !sessionId) return;
    const interval = window.setInterval(async () => {
      try {
        const updated = await chatService.getSession(sessionId);
        setMessages(updated.messages);
      } catch {
        // Ignore transient poll errors
      }
    }, 5000);
    return () => window.clearInterval(interval);
  }, [isOpen, sessionId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const sendText = async (textToSend: string) => {
    const cleaned = textToSend.trim();
    if (!cleaned || !sessionId || isSending) return;

    setInput('');
    setIsSending(true);
    setError(null);
    try {
      const response = await chatService.sendMessage(sessionId, {
        message: cleaned,
        visitor_name: visitorName.trim() || undefined,
      });
      setMessages((prev) => [...prev, response.visitor_message, response.ai_reply]);
    } catch (err) {
      setError(extractApiError(err, 'Failed to send message.'));
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendText(input);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Close AI chat assistant' : 'Open AI chat assistant'}
        className="fixed bottom-5 right-5 z-40 flex h-14 items-center gap-2.5 rounded-full border border-[#2a2a33] bg-[#ff5a1f] px-5 text-sm font-semibold text-white shadow-[0_12px_32px_rgba(255,90,31,0.35)] transition-transform hover:scale-105 active:scale-95"
      >
        {isOpen ? (
          <X className="h-5 w-5" />
        ) : (
          <>
            <MessageCircle className="h-5 w-5" />
            <span className="hidden sm:inline">Ask AI Assistant</span>
          </>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="fixed bottom-24 right-4 z-50 flex h-[74vh] max-h-[580px] w-[calc(100vw-2rem)] max-w-[390px] flex-col overflow-hidden rounded-3xl border border-[#26262C] bg-[#111115] text-white shadow-2xl sm:right-5"
          >
            <div className="flex items-center justify-between border-b border-[#24242b] bg-[#16161b] px-4 py-3.5">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ff5a1f] text-white">
                  <Bot className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">Maharob Portfolio AI</p>
                  <p className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Instant answers · Saved for manual reply
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Minimize chat"
                className="rounded-lg p-1.5 text-neutral-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="border-b border-[#24242b] bg-[#0e0e12] px-4 py-2">
              <input
                type="text"
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                placeholder="Your name (optional, for personal follow-up)"
                className="w-full bg-transparent text-xs text-neutral-200 placeholder:text-neutral-500 focus:outline-none"
              />
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {isBooting ? (
                <div className="flex h-full items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-[#ff5a1f]" />
                </div>
              ) : (
                <>
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={cn(
                        'flex flex-col gap-1',
                        msg.sender === 'visitor' ? 'items-end' : 'items-start',
                      )}
                    >
                      <span className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                        {msg.sender === 'admin' && (
                          <>
                            <UserCheck className="h-3 w-3 text-emerald-400" />
                            <span className="text-emerald-400">Maharob (Admin)</span>
                          </>
                        )}
                        {msg.sender === 'ai' && <span>Django AI</span>}
                        {msg.sender === 'visitor' && <span>You</span>}
                      </span>
                      <div
                        className={cn(
                          'max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed sm:text-sm',
                          msg.sender === 'visitor'
                            ? 'rounded-tr-sm bg-[#ff5a1f] text-white'
                            : msg.sender === 'admin'
                              ? 'rounded-tl-sm border border-emerald-500/40 bg-emerald-950/60 text-emerald-100'
                              : 'rounded-tl-sm border border-[#26262C] bg-[#1a1a21] text-neutral-200',
                        )}
                      >
                        {msg.message}
                      </div>
                    </div>
                  ))}

                  {messages.length <= 1 && (
                    <div className="pt-2">
                      <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                        Suggested questions
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {QUICK_PROMPTS.map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => void sendText(prompt)}
                            className="rounded-full border border-[#26262C] bg-[#18181f] px-3 py-1 text-left text-[11px] text-neutral-300 transition-colors hover:border-[#ff5a1f] hover:text-white"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {isSending && (
                    <div className="flex items-center gap-2 text-xs text-neutral-400">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#ff5a1f]" />
                      <span>Thinking...</span>
                    </div>
                  )}

                  {error && (
                    <div className="rounded-xl border border-red-500/30 bg-red-950/40 px-3 py-2 text-xs text-red-300">
                      {error}
                    </div>
                  )}
                  <div ref={endRef} />
                </>
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-[#24242b] bg-[#16161b] p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything about Maharob..."
                className="h-10 flex-1 rounded-full border border-[#26262C] bg-[#0e0e12] px-4 text-xs text-white placeholder:text-neutral-500 focus:border-[#ff5a1f] focus:outline-none sm:text-sm"
              />
              <button
                type="submit"
                disabled={isSending || !input.trim() || !sessionId}
                aria-label="Send message"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ff5a1f] text-white transition-colors hover:bg-[#e14a12] disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
