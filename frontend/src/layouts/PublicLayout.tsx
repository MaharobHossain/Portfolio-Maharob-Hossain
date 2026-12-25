import React from 'react';
import { ChatWidget } from '../components/ChatWidget';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { useAnalyticsTracker } from '../hooks/useAnalyticsTracker';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  useAnalyticsTracker();

  return (
    <div className="flex min-h-screen flex-col bg-[#09090B] text-white">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <ChatWidget />
    </div>
  );
}
