import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Bot,
  FolderKanban,
  Mail,
  Quote,
  Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ErrorState } from '../components/ui/ErrorState';
import { LoadingSpinner } from '../components/ui/LoadingState';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { AdminLayout } from '../layouts/AdminLayout';
import { authService } from '../services/authService';
import { contactService } from '../services/contactService';
import { ContactMessage, DashboardStats } from '../types';
import { extractApiError, formatDate } from '../utils/format';

export function AdminDashboardPage() {
  useDocumentTitle('Dashboard — Portfolio CMS');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentMessages, setRecentMessages] = useState<ContactMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [statsData, messagesData] = await Promise.all([
        authService.getDashboardStats(),
        contactService.list({ page_size: 5 }),
      ]);
      setStats(statsData);
      setRecentMessages(messagesData.results);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load dashboard overview.'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadDashboard();
  }, []);

  return (
    <AdminLayout
      title="Dashboard"
      subtitle="Live overview of your portfolio content and visitor inquiries."
    >
      {isLoading ? (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-[#E8E8E8] bg-white">
          <LoadingSpinner className="h-8 w-8" />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={loadDashboard} />
      ) : (
        stats && (
          <div className="space-y-8">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <Link
                to="/admin/projects"
                className="group rounded-2xl border border-[#E8E8E8] bg-white p-6 transition-colors hover:border-[#111111]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111111] text-white">
                    <FolderKanban className="h-4 w-4" />
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[#666666] group-hover:text-[#111111]" />
                </div>
                <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-[#666666]">
                  Projects
                </p>
                <div className="mt-2 flex items-baseline gap-3">
                  <span className="font-display text-5xl text-[#111111]">
                    {stats.total_projects}
                  </span>
                  <span className="font-mono text-xs text-[#666666]">
                    {stats.published_projects} published
                  </span>
                </div>
              </Link>

              <Link
                to="/admin/services"
                className="group rounded-2xl border border-[#E8E8E8] bg-white p-6 transition-colors hover:border-[#111111]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111111] text-white">
                    <Wrench className="h-4 w-4" />
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[#666666] group-hover:text-[#111111]" />
                </div>
                <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-[#666666]">
                  Services
                </p>
                <div className="mt-2 flex items-baseline gap-3">
                  <span className="font-display text-5xl text-[#111111]">
                    {stats.total_services}
                  </span>
                  <span className="font-mono text-xs text-[#666666]">
                    {stats.published_services} published
                  </span>
                </div>
              </Link>

              <Link
                to="/admin/testimonials"
                className="group rounded-2xl border border-[#E8E8E8] bg-white p-6 transition-colors hover:border-[#111111]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111111] text-white">
                    <Quote className="h-4 w-4" />
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[#666666] group-hover:text-[#111111]" />
                </div>
                <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-[#666666]">
                  Testimonials
                </p>
                <div className="mt-2 flex items-baseline gap-3">
                  <span className="font-display text-5xl text-[#111111]">
                    {stats.total_testimonials}
                  </span>
                  <span className="font-mono text-xs text-[#666666]">
                    {stats.published_testimonials} published
                  </span>
                </div>
              </Link>

              <Link
                to="/admin/messages"
                className="group rounded-2xl border border-[#E8E8E8] bg-[#111111] p-6 text-white transition-colors hover:bg-neutral-900 sm:col-span-2 xl:col-span-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[#111111]">
                      <Mail className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                        Contact Inbox
                      </p>
                      <p className="font-display text-4xl text-white">
                        {stats.unread_messages} Unread Messages
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-700 px-4 py-2 text-xs font-medium text-neutral-200">
                    <span>Total received: {stats.total_messages}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>

              <Link
                to="/admin/chats"
                className="group rounded-2xl border border-[#E8E8E8] bg-white p-6 transition-colors hover:border-[#111111]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ff5a1f] text-white">
                    <Bot className="h-4 w-4" />
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[#666666] group-hover:text-[#111111]" />
                </div>
                <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-[#666666]">
                  AI Chat Sessions
                </p>
                <div className="mt-2 flex items-baseline gap-3">
                  <span className="font-display text-5xl text-[#111111]">
                    {stats.total_chats}
                  </span>
                  <span className="font-mono text-xs text-[#666666]">
                    {stats.unread_chats} unread
                  </span>
                </div>
              </Link>
            </div>

            <div className="rounded-2xl border border-[#E8E8E8] bg-white p-6">
              <div className="flex items-center justify-between border-b border-[#E8E8E8] pb-4">
                <h2 className="font-display text-2xl text-[#111111]">Recent Messages</h2>
                <Link
                  to="/admin/messages"
                  className="text-xs font-semibold text-[#111111] underline-offset-4 hover:underline"
                >
                  Open Inbox
                </Link>
              </div>

              {recentMessages.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#666666]">
                  No contact messages yet.
                </p>
              ) : (
                <div className="divide-y divide-[#E8E8E8]">
                  {recentMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          {!msg.is_read && (
                            <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                          )}
                          <p className="truncate text-sm font-semibold text-[#111111]">
                            {msg.subject}
                          </p>
                        </div>
                        <p className="truncate text-xs text-[#666666]">
                          {msg.name} ({msg.email})
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-xs text-[#666666]">
                        {formatDate(msg.created_at)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )
      )}
    </AdminLayout>
  );
}
