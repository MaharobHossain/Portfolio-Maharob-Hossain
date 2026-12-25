import React, { useState } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  Bot,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Quote,
  X,
} from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { cn } from '../utils/cn';

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { to: '/admin/testimonials', label: 'Testimonials', icon: Quote },
  { to: '/admin/messages', label: 'Messages', icon: MessageSquare },
  { to: '/admin/chats', label: 'AI Chats', icon: Bot },
  { to: '/admin/cv', label: 'CV / Resume', icon: FileText },
];

export function AdminLayout({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/access-login2727');
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-[#111111] p-5 text-white">
      <div>
        <div className="flex items-center justify-between border-b border-neutral-800 pb-5">
          <Link to="/admin/dashboard" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white font-display text-2xl text-[#111111]">
              M
            </span>
            <div>
              <p className="text-sm font-semibold text-white">Portfolio CMS</p>
              <p className="font-mono text-[11px] text-neutral-400">Maharob Hossain</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-6 space-y-1.5" aria-label="Admin navigation">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-white text-[#111111]'
                      : 'text-neutral-300 hover:bg-neutral-900 hover:text-white',
                  )
                }
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-neutral-800 pt-5">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between rounded-xl border border-neutral-800 px-3.5 py-2.5 text-xs font-medium text-neutral-300 transition-colors hover:border-neutral-600 hover:text-white"
        >
          <span>View Public Site</span>
          <ArrowUpRight className="h-4 w-4" />
        </a>

        <div className="rounded-xl bg-neutral-900 px-3.5 py-3">
          <p className="truncate text-xs font-semibold text-white">{user?.full_name}</p>
          <p className="truncate text-[11px] text-neutral-400">{user?.email}</p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-400 transition-colors hover:bg-red-950/50 hover:text-red-300"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#111111] lg:flex">
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw]">{navContent}</div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[#E8E8E8] bg-white/95 backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open admin menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8E8E8] bg-white text-[#111111] lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="font-display text-3xl leading-none text-[#111111] sm:text-4xl">
                  {title}
                </h1>
                {subtitle && <p className="mt-1 text-xs text-[#666666] sm:text-sm">{subtitle}</p>}
              </div>
            </div>

            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
