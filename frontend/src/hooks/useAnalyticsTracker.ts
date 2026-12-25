import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { analyticsService } from '../services/analyticsService';

/**
 * Tracks public page views, button/link clicks, and session duration while
 * automatically excluding visits when the portfolio admin is authenticated.
 */
export function useAnalyticsTracker() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  const lastTrackedPathRef = useRef<string>('');

  useEffect(() => {
    if (isLoading || isAuthenticated) return;
    const path = location.pathname || '/';
    if (lastTrackedPathRef.current === path) return;
    lastTrackedPathRef.current = path;
    analyticsService.trackPageView(path);
  }, [isAuthenticated, isLoading, location.pathname]);

  useEffect(() => {
    if (isLoading || isAuthenticated) return;

    const handleDocumentClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const clickable = target?.closest('a, button') as
        | HTMLAnchorElement
        | HTMLButtonElement
        | null;
      if (!clickable) return;

      const label =
        clickable.getAttribute('aria-label') ||
        clickable.getAttribute('title') ||
        clickable.innerText
          ?.split('\n')
          .map((line) => line.trim())
          .find(Boolean)
          ?.replace(/\s+/g, ' ') ||
        '';
      if (!label) return;

      let targetPath = location.pathname || '/';
      if (clickable instanceof HTMLAnchorElement && clickable.getAttribute('href')) {
        const href = clickable.getAttribute('href') || '/';
        targetPath = href.startsWith('http') ? href : href;
      }

      analyticsService.trackClick(label, targetPath);
    };

    const pingInterval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        analyticsService.pingSession(false);
      }
    }, 30000);

    const handleVisibilityOrHide = () => {
      if (document.visibilityState === 'hidden') {
        analyticsService.pingSession(true);
      }
    };

    document.addEventListener('click', handleDocumentClick, { capture: true });
    document.addEventListener('visibilitychange', handleVisibilityOrHide);
    window.addEventListener('pagehide', handleVisibilityOrHide);

    return () => {
      window.clearInterval(pingInterval);
      document.removeEventListener('click', handleDocumentClick, { capture: true });
      document.removeEventListener('visibilitychange', handleVisibilityOrHide);
      window.removeEventListener('pagehide', handleVisibilityOrHide);
    };
  }, [isAuthenticated, isLoading, location.pathname]);
}
