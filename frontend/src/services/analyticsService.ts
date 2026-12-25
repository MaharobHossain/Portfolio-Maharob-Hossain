import { AnalyticsRange, AnalyticsReport } from '../types';
import { api } from './api';

const SESSION_KEY = 'mh_analytics_sid';
const START_KEY = 'mh_analytics_start';

function getOrCreateSessionId(): string {
  try {
    let existing = sessionStorage.getItem(SESSION_KEY);
    if (!existing) {
      existing =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem(SESSION_KEY, existing);
      sessionStorage.setItem(START_KEY, String(Date.now()));
    }
    return existing;
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function getSessionElapsedSeconds(): number {
  try {
    const startRaw = sessionStorage.getItem(START_KEY);
    if (!startRaw) return 0;
    const diff = Math.floor((Date.now() - Number(startRaw)) / 1000);
    return Number.isFinite(diff) && diff > 0 ? diff : 0;
  } catch {
    return 0;
  }
}

function sendBeaconOrPost(endpoint: string, payload: Record<string, unknown>, useBeacon = false) {
  const baseUrl = (api.defaults.baseURL || '').replace(/\/$/, '');
  const fullUrl = `${baseUrl}${endpoint}`;

  if (useBeacon && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
    const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
    if (navigator.sendBeacon(fullUrl, blob)) return;
  }

  void api.post(endpoint, payload).catch(() => {
    // Analytics should never interrupt visitor navigation
  });
}

export const analyticsService = {
  trackPageView(path: string): void {
    const session_id = getOrCreateSessionId();
    const referrer = typeof document !== 'undefined' ? document.referrer || '' : '';
    sendBeaconOrPost('/analytics/track/pageview/', { session_id, path, referrer });
  },

  trackClick(label: string, target_path: string): void {
    const cleanLabel = label.trim();
    if (!cleanLabel) return;
    const session_id = getOrCreateSessionId();
    sendBeaconOrPost('/analytics/track/click/', {
      session_id,
      label: cleanLabel.slice(0, 160),
      target_path: target_path.slice(0, 300),
    });
  },

  pingSession(useBeacon = false): void {
    const session_id = getOrCreateSessionId();
    const elapsed_seconds = getSessionElapsedSeconds();
    sendBeaconOrPost('/analytics/track/ping/', { session_id, elapsed_seconds }, useBeacon);
  },

  async getReport(range: AnalyticsRange): Promise<AnalyticsReport> {
    const response = await api.get<AnalyticsReport>('/analytics/report/', {
      params: { range },
    });
    return response.data;
  },
};
