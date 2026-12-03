import { useCallback, useEffect, useState } from 'react';
import { Mail, MailOpen, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { ErrorState } from '../components/ui/ErrorState';
import { LoadingSpinner } from '../components/ui/LoadingState';
import { Modal } from '../components/ui/Modal';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { AdminLayout } from '../layouts/AdminLayout';
import { contactService } from '../services/contactService';
import { ContactMessage } from '../types';
import { extractApiError, formatDate } from '../utils/format';

export function AdminMessagesPage() {
  useDocumentTitle('Messages — Portfolio CMS');
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMessages = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await contactService.list({ page_size: 100 });
      setMessages(response.results);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load messages.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchMessages();
  }, [fetchMessages]);

  const handleOpenMessage = async (msg: ContactMessage) => {
    setSelectedMessage(msg);
    if (!msg.is_read) {
      try {
        const updated = await contactService.markRead(msg.id, true);
        setMessages((prev) => prev.map((m) => (m.id === msg.id ? updated : m)));
        setSelectedMessage(updated);
      } catch {
        // Keep modal open even if background read update fails
      }
    }
  };

  const handleToggleRead = async (msg: ContactMessage) => {
    try {
      const updated = await contactService.markRead(msg.id, !msg.is_read);
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? updated : m)));
      if (selectedMessage?.id === msg.id) {
        setSelectedMessage(updated);
      }
    } catch (err) {
      setError(extractApiError(err, 'Failed to update read status.'));
    }
  };

  const handleDelete = async (msg: ContactMessage) => {
    if (!window.confirm(`Delete message from "${msg.name}"?`)) return;
    try {
      await contactService.remove(msg.id);
      if (selectedMessage?.id === msg.id) {
        setSelectedMessage(null);
      }
      await fetchMessages();
    } catch (err) {
      setError(extractApiError(err, 'Failed to delete message.'));
    }
  };

  return (
    <AdminLayout
      title="Messages"
      subtitle="Review contact form inquiries submitted from your public portfolio."
    >
      {isLoading ? (
        <div className="flex h-56 items-center justify-center rounded-2xl border border-[#E8E8E8] bg-white">
          <LoadingSpinner className="h-7 w-7" />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={fetchMessages} />
      ) : messages.length === 0 ? (
        <div className="rounded-2xl border border-[#E8E8E8] bg-white p-10 text-center text-sm text-[#666666]">
          No contact messages received yet.
        </div>
      ) : (
        <div className="divide-y divide-[#E8E8E8] overflow-hidden rounded-2xl border border-[#E8E8E8] bg-white">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col justify-between gap-4 p-5 transition-colors hover:bg-[#FAFAFA] sm:flex-row sm:items-center ${
                !msg.is_read ? 'bg-neutral-50/70' : ''
              }`}
            >
              <button
                type="button"
                onClick={() => handleOpenMessage(msg)}
                className="min-w-0 flex-1 text-left"
              >
                <div className="flex flex-wrap items-center gap-2">
                  {!msg.is_read && (
                    <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                  )}
                  <h2 className="truncate text-base font-semibold text-[#111111]">
                    {msg.subject}
                  </h2>
                  <span className="font-mono text-xs text-[#666666]">
                    {formatDate(msg.created_at)}
                  </span>
                  {msg.email_sent && (
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-mono text-[10px] text-emerald-700">
                      Email Sent
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs font-medium text-[#666666]">
                  From: {msg.name} &lt;{msg.email}&gt;
                </p>
                <p className="mt-2 line-clamp-1 text-sm text-[#666666]">{msg.message}</p>
              </button>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => handleToggleRead(msg)}
                  title={msg.is_read ? 'Mark as unread' : 'Mark as read'}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E8E8E8] text-[#111111] hover:border-[#111111]"
                >
                  {msg.is_read ? (
                    <MailOpen className="h-4 w-4 text-[#666666]" />
                  ) : (
                    <Mail className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(msg)}
                  title="Delete message"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedMessage)}
        onClose={() => setSelectedMessage(null)}
        title={selectedMessage?.subject}
      >
        {selectedMessage && (
          <div className="space-y-5">
            <div className="rounded-xl border border-[#E8E8E8] bg-[#F5F5F5] p-4 text-sm">
              <p className="font-semibold text-[#111111]">{selectedMessage.name}</p>
              <a
                href={`mailto:${selectedMessage.email}`}
                className="text-xs text-[#666666] underline-offset-4 hover:underline"
              >
                {selectedMessage.email}
              </a>
              <p className="mt-1 font-mono text-[11px] text-[#666666]">
                Received {formatDate(selectedMessage.created_at)}
              </p>
            </div>

            <div className="whitespace-pre-line text-sm leading-relaxed text-[#111111] sm:text-base">
              {selectedMessage.message}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E8E8E8] pt-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleToggleRead(selectedMessage)}
              >
                {selectedMessage.is_read ? 'Mark as Unread' : 'Mark as Read'}
              </Button>
              <div className="flex gap-2">
                <a
                  href={`mailto:${selectedMessage.email}?subject=Re: ${encodeURIComponent(selectedMessage.subject)}`}
                  className="inline-flex h-9 items-center rounded-full bg-[#111111] px-4 text-xs font-medium text-white hover:bg-[#2a2a2a]"
                >
                  Reply via Email
                </a>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() => handleDelete(selectedMessage)}
                >
                  Delete
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </AdminLayout>
  );
}
