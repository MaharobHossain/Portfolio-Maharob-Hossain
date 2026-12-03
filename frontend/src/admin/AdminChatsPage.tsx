import React, { useCallback, useEffect, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Send,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { ErrorState } from '../components/ui/ErrorState';
import { LoadingSpinner } from '../components/ui/LoadingState';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { AdminLayout } from '../layouts/AdminLayout';
import { chatService } from '../services/chatService';
import { ChatSession, ChatSessionSummary } from '../types';
import { cn } from '../utils/cn';
import { extractApiError, formatDate } from '../utils/format';

export function AdminChatsPage() {
  useDocumentTitle('AI Chat Conversations — Portfolio CMS');
  const [sessions, setSessions] = useState<ChatSessionSummary[]>([]);
  const [selectedSession, setSelectedSession] = useState<ChatSession | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSessions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const list = await chatService.listAdminSessions();
      setSessions(list);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load chat conversations.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSessions();
  }, [loadSessions]);

  const openSession = async (sessionId: string) => {
    setIsLoadingDetail(true);
    setError(null);
    try {
      const detail = await chatService.getAdminSession(sessionId);
      setSelectedSession(detail);
      setSessions((prev) =>
        prev.map((s) =>
          s.id === sessionId ? { ...s, has_unread_visitor_message: false } : s,
        ),
      );
    } catch (err) {
      setError(extractApiError(err, 'Failed to open chat session.'));
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSession || !replyText.trim()) return;
    setIsSending(true);
    setError(null);
    try {
      const createdMsg = await chatService.sendAdminReply(selectedSession.id, replyText.trim());
      setSelectedSession((prev) =>
        prev ? { ...prev, messages: [...prev.messages, createdMsg] } : prev,
      );
      setReplyText('');
      await loadSessions();
    } catch (err) {
      setError(extractApiError(err, 'Unable to send manual reply.'));
    } finally {
      setIsSending(false);
    }
  };

  const handleToggleResolved = async () => {
    if (!selectedSession) return;
    try {
      const updated = await chatService.updateAdminSession(selectedSession.id, {
        is_resolved: !selectedSession.is_resolved,
      });
      setSelectedSession(updated);
      await loadSessions();
    } catch (err) {
      setError(extractApiError(err, 'Unable to update session status.'));
    }
  };

  const handleDelete = async (sessionId: string) => {
    if (!window.confirm('Delete this chat conversation permanently?')) return;
    try {
      await chatService.deleteAdminSession(sessionId);
      if (selectedSession?.id === sessionId) {
        setSelectedSession(null);
      }
      await loadSessions();
    } catch (err) {
      setError(extractApiError(err, 'Failed to delete chat session.'));
    }
  };

  return (
    <AdminLayout
      title="AI Chat Inbox"
      subtitle="View visitor chats with the Django AI assistant and send manual replies anytime."
    >
      {isLoading ? (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-[#E8E8E8] bg-white">
          <LoadingSpinner className="h-7 w-7" />
        </div>
      ) : error && sessions.length === 0 ? (
        <ErrorState message={error} onRetry={loadSessions} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="divide-y divide-[#E8E8E8] overflow-hidden rounded-2xl border border-[#E8E8E8] bg-white">
              {sessions.length === 0 ? (
                <p className="p-8 text-center text-sm text-[#666666]">
                  No visitor chat conversations yet.
                </p>
              ) : (
                sessions.map((session) => (
                  <button
                    key={session.id}
                    type="button"
                    onClick={() => void openSession(session.id)}
                    className={cn(
                      'flex w-full flex-col gap-1.5 p-4 text-left transition-colors hover:bg-[#FAFAFA]',
                      selectedSession?.id === session.id && 'bg-[#F5F5F5]',
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {session.has_unread_visitor_message && (
                          <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        )}
                        <span className="text-sm font-semibold text-[#111111]">
                          {session.visitor_name || 'Visitor'}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-[#666666]">
                        {formatDate(session.updated_at)}
                      </span>
                    </div>
                    {session.last_message && (
                      <p className="line-clamp-2 text-xs text-[#666666]">
                        <span className="font-semibold uppercase">
                          [{session.last_message.sender}]
                        </span>{' '}
                        {session.last_message.message}
                      </p>
                    )}
                    <div className="flex items-center gap-2 pt-1">
                      <span className="rounded-full bg-[#F5F5F5] px-2 py-0.5 font-mono text-[10px] text-[#666666]">
                        {session.message_count} messages
                      </span>
                      {session.is_resolved && (
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                          Resolved
                        </span>
                      )}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="flex min-h-[480px] flex-col overflow-hidden rounded-2xl border border-[#E8E8E8] bg-white">
              {isLoadingDetail ? (
                <div className="flex flex-1 items-center justify-center">
                  <LoadingSpinner />
                </div>
              ) : !selectedSession ? (
                <div className="flex flex-1 flex-col items-center justify-center p-8 text-center text-sm text-[#666666]">
                  <MessageCircle className="mb-3 h-8 w-8 text-[#666666]/60" />
                  <p>Select a conversation on the left to inspect messages and reply manually.</p>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E8E8] p-4">
                    <div>
                      <h2 className="font-display text-2xl leading-none text-[#111111]">
                        {selectedSession.visitor_name || 'Visitor'}
                      </h2>
                      <p className="mt-1 font-mono text-xs text-[#666666]">
                        Session {selectedSession.id.slice(0, 8)} ·{' '}
                        {selectedSession.visitor_email || 'No email provided'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant={selectedSession.is_resolved ? 'primary' : 'outline'}
                        onClick={handleToggleResolved}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{selectedSession.is_resolved ? 'Resolved' : 'Mark Resolved'}</span>
                      </Button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(selectedSession.id)}
                        title="Delete conversation"
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 space-y-3 overflow-y-auto bg-[#FAFAFA] p-4">
                    {selectedSession.messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={cn(
                          'flex flex-col gap-1',
                          msg.sender === 'admin' ? 'items-end' : 'items-start',
                        )}
                      >
                        <span className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[#666666]">
                          {msg.sender === 'ai' && <Bot className="h-3 w-3" />}
                          {msg.sender === 'admin' && <UserCheck className="h-3 w-3 text-emerald-600" />}
                          <span>{msg.sender}</span>
                        </span>
                        <div
                          className={cn(
                            'max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
                            msg.sender === 'admin'
                              ? 'bg-[#111111] text-white'
                              : msg.sender === 'ai'
                                ? 'border border-[#E8E8E8] bg-white text-[#111111]'
                                : 'bg-orange-50 text-[#111111] border border-orange-200',
                          )}
                        >
                          {msg.message}
                        </div>
                      </div>
                    ))}
                  </div>

                  {error && (
                    <div className="border-t border-red-200 bg-red-50 px-4 py-2 text-xs text-red-700">
                      {error}
                    </div>
                  )}

                  <form
                    onSubmit={handleReplySubmit}
                    className="flex items-center gap-2 border-t border-[#E8E8E8] bg-white p-4"
                  >
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Write a manual reply to this visitor..."
                      className="h-11 flex-1 rounded-xl border border-[#E8E8E8] px-4 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                    />
                    <Button type="submit" disabled={isSending || !replyText.trim()} size="md">
                      {isSending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                      <span>Send Reply</span>
                    </Button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
