import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  Clock,
  Download,
  Eye,
  FileText,
  Globe,
  Layers,
  Monitor,
  MousePointerClick,
  RefreshCw,
  Share2,
  Smartphone,
  Tablet,
  Users,
} from 'lucide-react';
import { ErrorState } from '../components/ui/ErrorState';
import { LoadingSpinner } from '../components/ui/LoadingState';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { AdminLayout } from '../layouts/AdminLayout';
import { analyticsService } from '../services/analyticsService';
import { AnalyticsRange, AnalyticsReport } from '../types';

const RANGE_TABS: Array<{ key: AnalyticsRange; label: string }> = [
  { key: 'today', label: 'Today' },
  { key: '7d', label: '7 Days' },
  { key: 'month', label: 'This Month' },
  { key: 'year', label: 'This Year' },
];

function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return '0s';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs}s`;
  return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
}

function getDeviceIcon(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes('mobile')) return Smartphone;
  if (lower.includes('tablet')) return Tablet;
  return Monitor;
}

interface BreakdownRowItem {
  key: string;
  primary: string;
  secondary?: string;
  value: number;
  icon?: React.ComponentType<{ className?: string }>;
}

function BreakdownCard({
  title,
  columnLabel,
  icon: Icon,
  rows,
  emptyMessage,
}: {
  title: string;
  columnLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  rows: BreakdownRowItem[];
  emptyMessage: string;
}) {
  const maxValue = rows.reduce((max, item) => (item.value > max ? item.value : max), 0) || 1;

  return (
    <div className="rounded-2xl border border-[#E8E8E8] bg-white p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2 pb-4">
        <div className="flex items-center gap-2.5">
          <Icon className="h-4 w-4 text-[#ff5a1f]" />
          <h3 className="text-sm font-semibold text-[#111111] sm:text-base">{title}</h3>
        </div>
        <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#666666]">
          {columnLabel}
        </span>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#E8E8E8] bg-[#FAFAFA] px-4 py-8 text-center text-xs text-[#666666]">
          {emptyMessage}
        </div>
      ) : (
        <div className="space-y-2">
          {rows.map((row) => {
            const widthPct = Math.max(8, Math.round((row.value / maxValue) * 100));
            const RowIcon = row.icon;
            return (
              <div
                key={row.key}
                className="relative flex min-h-[44px] items-center justify-between gap-3 overflow-hidden rounded-xl px-3.5 py-2"
              >
                <div
                  className="pointer-events-none absolute inset-y-0 left-0 rounded-xl bg-[#ff5a1f]/15 transition-all duration-500"
                  style={{ width: `${widthPct}%` }}
                />

                <div className="relative z-10 flex min-w-0 items-center gap-2.5">
                  {RowIcon && <RowIcon className="h-4 w-4 shrink-0 text-[#ff5a1f]" />}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#111111]">{row.primary}</p>
                    {row.secondary && (
                      <p className="truncate text-[11px] text-[#666666]">{row.secondary}</p>
                    )}
                  </div>
                </div>

                <span className="relative z-10 shrink-0 font-mono text-sm font-semibold text-[#111111]">
                  {row.value}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function AdminAnalyticsPage() {
  useDocumentTitle('Analytics — Portfolio CMS');
  const [range, setRange] = useState<AnalyticsRange>('today');
  const [report, setReport] = useState<AnalyticsReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chartMetric, setChartMetric] = useState<'visitors' | 'page_views'>('visitors');
  const [activeBarIndex, setActiveBarIndex] = useState<number | null>(null);

  const loadReport = useCallback(
    async (selectedRange: AnalyticsRange, silent = false) => {
      if (silent) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);
      try {
        const data = await analyticsService.getReport(selectedRange);
        setReport(data);
        setActiveBarIndex(null);
      } catch {
        setError('Unable to load website analytics. Check backend connection.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [],
  );

  useEffect(() => {
    void loadReport(range);
  }, [loadReport, range]);

  const handleExportCsv = () => {
    if (!report) return;
    const lines = [
      ['Metric', 'Value'],
      ['Range', report.range],
      ['Online now', String(report.summary.online_now)],
      ['Visitors', String(report.summary.visitors)],
      ['New visitors', String(report.summary.new_visitors)],
      ['Page views', String(report.summary.page_views)],
      ['Visits', String(report.summary.visits)],
      ['Clicks', String(report.summary.clicks)],
      ['Avg visit seconds', String(report.summary.avg_visit_seconds)],
      ['Bounce rate (%)', String(report.summary.bounce_rate)],
      [],
      ['Time Period', 'Visitors', 'Page Views'],
      ...report.visitors_over_time.map((p) => [p.full_label, String(p.visitors), String(p.page_views)]),
      [],
      ['Page', 'Views', 'Visitors'],
      ...report.most_viewed_pages.map((p) => [p.path, String(p.views), String(p.visitors)]),
      [],
      ['Location', 'Visitors'],
      ...report.locations.map((l) => [l.name, String(l.visitors)]),
      [],
      ['Device', 'Visitors'],
      ...report.devices.map((d) => [d.name, String(d.visitors)]),
    ];

    const csv = lines
      .map((cols) => cols.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `portfolio-analytics-${report.range}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const series = report?.visitors_over_time || [];
  const maxChartVal = Math.max(
    1,
    ...series.map((point) => (chartMetric === 'visitors' ? point.visitors : point.page_views)),
  );
  const midChartVal = Math.max(1, Math.round(maxChartVal / 2));

  const labelStep =
    series.length > 18 ? 4 : series.length > 10 ? 2 : 1;

  const activePoint =
    activeBarIndex !== null && series[activeBarIndex] ? series[activeBarIndex] : null;

  return (
    <AdminLayout
      title="Website Analytics"
      subtitle="Who visits your portfolio, where they come from, which devices they use, and what they click. Logged-in admin visits are excluded."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={!report}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#ff5a1f] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#e14a12] disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => void loadReport(range, true)}
            disabled={isRefreshing || isLoading}
            aria-label="Refresh analytics"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E8E8E8] bg-white text-[#111111] transition-colors hover:border-[#ff5a1f] hover:text-[#ff5a1f] disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      }
    >
      {/* Range Filter Tabs (Today selected by default) */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex w-full flex-wrap items-center gap-1 rounded-2xl border border-[#E8E8E8] bg-white p-1 sm:w-auto"
          role="tablist"
          aria-label="Analytics time range"
        >
          {RANGE_TABS.map((tab) => {
            const active = range === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setRange(tab.key)}
                className={`flex-1 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors sm:flex-none sm:px-4 ${
                  active
                    ? 'bg-[#ff5a1f] text-white shadow-sm'
                    : 'text-[#666666] hover:bg-[#F5F5F5] hover:text-[#111111]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <span className="inline-flex items-center gap-2 font-mono text-xs text-[#666666]">
          <BarChart3 className="h-3.5 w-3.5 text-[#ff5a1f]" />
          <span>Live PostgreSQL visitor telemetry</span>
        </span>
      </div>

      {isLoading ? (
        <div className="flex h-72 items-center justify-center rounded-2xl border border-[#E8E8E8] bg-white">
          <LoadingSpinner className="h-8 w-8" />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={() => void loadReport(range)} />
      ) : (
        report && (
          <div className="space-y-6">
            {/* 6 KPI Summary Cards */}
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 xl:grid-cols-6">
              <div className="rounded-2xl border border-[#E8E8E8] bg-white p-4 sm:p-5">
                <div className="flex items-center gap-2 text-xs font-medium text-[#666666]">
                  <Activity className="h-3.5 w-3.5 text-[#ff5a1f]" />
                  <span>Online now</span>
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                </div>
                <p className="mt-2 font-display text-3xl text-[#111111] sm:text-4xl">
                  {report.summary.online_now}
                </p>
                <p className="mt-1 text-[11px] text-[#666666]">Active in last 5 min</p>
              </div>

              <div className="rounded-2xl border border-[#E8E8E8] bg-white p-4 sm:p-5">
                <div className="flex items-center gap-2 text-xs font-medium text-[#666666]">
                  <Users className="h-3.5 w-3.5 text-[#ff5a1f]" />
                  <span>Visitors</span>
                </div>
                <p className="mt-2 font-display text-3xl text-[#111111] sm:text-4xl">
                  {report.summary.visitors}
                </p>
                <p className="mt-1 text-[11px] text-[#666666]">{report.summary.new_visitors} new</p>
              </div>

              <div className="rounded-2xl border border-[#E8E8E8] bg-white p-4 sm:p-5">
                <div className="flex items-center gap-2 text-xs font-medium text-[#666666]">
                  <Eye className="h-3.5 w-3.5 text-[#ff5a1f]" />
                  <span>Page views</span>
                </div>
                <p className="mt-2 font-display text-3xl text-[#111111] sm:text-4xl">
                  {report.summary.page_views}
                </p>
                <p className="mt-1 text-[11px] text-[#666666]">{report.summary.visits} visits</p>
              </div>

              <div className="rounded-2xl border border-[#E8E8E8] bg-white p-4 sm:p-5">
                <div className="flex items-center gap-2 text-xs font-medium text-[#666666]">
                  <MousePointerClick className="h-3.5 w-3.5 text-[#ff5a1f]" />
                  <span>Clicks</span>
                </div>
                <p className="mt-2 font-display text-3xl text-[#111111] sm:text-4xl">
                  {report.summary.clicks}
                </p>
                <p className="mt-1 text-[11px] text-[#666666]">Links &amp; buttons</p>
              </div>

              <div className="rounded-2xl border border-[#E8E8E8] bg-white p-4 sm:p-5">
                <div className="flex items-center gap-2 text-xs font-medium text-[#666666]">
                  <Clock className="h-3.5 w-3.5 text-[#ff5a1f]" />
                  <span>Avg. visit</span>
                </div>
                <p className="mt-2 font-display text-3xl text-[#111111] sm:text-4xl">
                  {formatDuration(report.summary.avg_visit_seconds)}
                </p>
                <p className="mt-1 text-[11px] text-[#666666]">Time on site</p>
              </div>

              <div className="rounded-2xl border border-[#E8E8E8] bg-white p-4 sm:p-5">
                <div className="flex items-center gap-2 text-xs font-medium text-[#666666]">
                  <BarChart3 className="h-3.5 w-3.5 text-[#ff5a1f]" />
                  <span>Bounce rate</span>
                </div>
                <p className="mt-2 font-display text-3xl text-[#111111] sm:text-4xl">
                  {report.summary.bounce_rate}%
                </p>
                <p className="mt-1 text-[11px] text-[#666666]">Left after 1 page</p>
              </div>
            </div>

            {/* Visitors Over Time Chart Card */}
            <div className="rounded-2xl border border-[#E8E8E8] bg-white p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-base font-semibold text-[#111111] sm:text-lg">
                    Visitors over time
                  </h2>
                  <p className="mt-0.5 text-xs text-[#666666]">
                    {activePoint
                      ? `${activePoint.full_label}: ${activePoint.visitors} visitors · ${activePoint.page_views} page views`
                      : 'Hover or tap a bar for exact numbers.'}
                  </p>
                </div>

                <div className="inline-flex self-start rounded-xl border border-[#E8E8E8] bg-[#F7F7F8] p-1 text-xs font-medium sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setChartMetric('visitors')}
                    className={`rounded-lg px-3 py-1.5 transition-colors ${
                      chartMetric === 'visitors'
                        ? 'bg-[#ff5a1f] text-white'
                        : 'text-[#666666] hover:text-[#111111]'
                    }`}
                  >
                    Visitors
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartMetric('page_views')}
                    className={`rounded-lg px-3 py-1.5 transition-colors ${
                      chartMetric === 'page_views'
                        ? 'bg-[#ff5a1f] text-white'
                        : 'text-[#666666] hover:text-[#111111]'
                    }`}
                  >
                    Page Views
                  </button>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                {/* Y-axis ticks */}
                <div className="flex h-48 flex-col justify-between pb-6 text-right font-mono text-[11px] text-[#666666] sm:h-56">
                  <span>{maxChartVal}</span>
                  <span>{midChartVal}</span>
                  <span>0</span>
                </div>

                {/* Bars & gridlines */}
                <div className="relative flex-1 overflow-hidden">
                  <div className="pointer-events-none absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between">
                    <div className="border-t border-dashed border-[#E8E8E8]" />
                    <div className="border-t border-dashed border-[#EFEFEF]" />
                    <div className="border-b border-[#E5E5E5]" />
                  </div>

                  <div className="relative z-10 flex h-48 items-end gap-1 pb-6 sm:h-56 sm:gap-1.5">
                    {series.map((point, idx) => {
                      const val =
                        chartMetric === 'visitors' ? point.visitors : point.page_views;
                      const heightPct = val > 0 ? Math.max(6, Math.round((val / maxChartVal) * 100)) : 0;
                      const isSelected = activeBarIndex === idx;

                      return (
                        <button
                          key={point.key}
                          type="button"
                          onMouseEnter={() => setActiveBarIndex(idx)}
                          onMouseLeave={() => setActiveBarIndex(null)}
                          onClick={() => setActiveBarIndex(idx)}
                          aria-label={`${point.full_label}: ${point.visitors} visitors, ${point.page_views} views`}
                          className="group flex h-full min-w-0 flex-1 flex-col justify-end focus:outline-none"
                        >
                          <div
                            className={`w-full rounded-t-md transition-all duration-300 ${
                              val === 0
                                ? 'h-[2px] bg-transparent group-hover:bg-[#ff5a1f]/25'
                                : isSelected
                                  ? 'bg-[#e14a12]'
                                  : 'bg-[#ff5a1f] group-hover:bg-[#e14a12]'
                            }`}
                            style={val > 0 ? { height: `${heightPct}%` } : undefined}
                          />
                        </button>
                      );
                    })}
                  </div>

                  {/* X-axis labels */}
                  <div className="absolute inset-x-0 bottom-0 flex items-center gap-1 sm:gap-1.5">
                    {series.map((point, idx) => {
                      const showLabel =
                        idx === 0 || idx === series.length - 1 || idx % labelStep === 0;
                      return (
                        <span
                          key={point.key}
                          className="min-w-0 flex-1 truncate text-center font-mono text-[10px] text-[#666666]"
                        >
                          {showLabel ? point.label : ''}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Most Viewed Pages + Most Clicked Links */}
            <div className="grid gap-5 lg:grid-cols-2">
              <BreakdownCard
                title="Most viewed pages"
                columnLabel="Views"
                icon={FileText}
                emptyMessage="No page views recorded in this time period yet."
                rows={report.most_viewed_pages.map((item) => ({
                  key: item.path,
                  primary: item.path,
                  secondary: `${item.visitors} ${item.visitors === 1 ? 'visitor' : 'visitors'}`,
                  value: item.views,
                }))}
              />

              <BreakdownCard
                title="Most clicked links & buttons"
                columnLabel="Clicks"
                icon={MousePointerClick}
                emptyMessage="No link or button clicks recorded in this time period yet."
                rows={report.most_clicked.map((item, idx) => ({
                  key: `${item.label}-${item.target_path}-${idx}`,
                  primary: item.label,
                  secondary: item.target_path || '/',
                  value: item.clicks,
                }))}
              />
            </div>

            {/* Traffic Sources, Locations, Devices, Browsers & Systems */}
            <div className="grid gap-5 md:grid-cols-2">
              <BreakdownCard
                title="Traffic sources"
                columnLabel="Visitors"
                icon={Share2}
                emptyMessage="No referrer sources recorded yet."
                rows={report.traffic_sources.map((item) => ({
                  key: item.name,
                  primary: item.name,
                  value: item.visitors,
                }))}
              />

              <BreakdownCard
                title="Locations"
                columnLabel="Visitors"
                icon={Globe}
                emptyMessage="No visitor locations recorded yet."
                rows={report.locations.map((item) => ({
                  key: item.name,
                  primary: item.name,
                  value: item.visitors,
                }))}
              />

              <BreakdownCard
                title="Devices"
                columnLabel="Visitors"
                icon={Monitor}
                emptyMessage="No visitor devices recorded yet."
                rows={report.devices.map((item) => ({
                  key: item.name,
                  primary: item.name,
                  value: item.visitors,
                  icon: getDeviceIcon(item.name),
                }))}
              />

              <BreakdownCard
                title="Browsers & systems"
                columnLabel="Visitors"
                icon={Layers}
                emptyMessage="No browser or OS data recorded yet."
                rows={report.browsers_and_systems.map((item) => ({
                  key: `${item.kind}-${item.name}`,
                  primary: item.name,
                  secondary: item.kind,
                  value: item.visitors,
                }))}
              />
            </div>
          </div>
        )
      )}
    </AdminLayout>
  );
}
