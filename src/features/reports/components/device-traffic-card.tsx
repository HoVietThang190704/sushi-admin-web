'use client';

import React, { useMemo, useState } from 'react';
import {
  CursorClick,
  Desktop,
  DeviceMobile,
  DeviceTablet,
} from '@phosphor-icons/react';
import { AdminDataPanel, AdminDonutChart, Spin } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { useTranslation } from '@/lib/i18n';
import { useTrafficStats } from '../hooks/use-reports';
import type { TrafficDailyPoint } from '../types';

const DAY_OPTIONS = [7, 30] as const;

function DailyTrendBars({
  daily,
  labelTitle,
  clicksLabel,
  noDataLabel,
}: {
  daily: TrafficDailyPoint[];
  labelTitle: string;
  clicksLabel: string;
  noDataLabel: string;
}) {
  const maxDayTotal = useMemo(() => {
    let max = 0;
    for (const d of daily) {
      const sum = d.mobileClicks + d.desktopClicks + d.tabletClicks;
      if (sum > max) max = sum;
    }
    return max;
  }, [daily]);

  if (daily.length === 0) return null;

  const showEveryLabel = daily.length <= 10 ? 1 : 5;

  return (
    <div className="pt-3 border-t border-admin-border/60 space-y-2">
      <div className="flex items-center justify-between text-2xs font-mono text-admin-text-muted">
        <span className="uppercase tracking-wider">{labelTitle}</span>
        {maxDayTotal === 0 && (
          <span className="text-admin-text-dim italic">{noDataLabel}</span>
        )}
      </div>

      <div className="grid gap-1 items-end h-20 px-1" style={{ gridTemplateColumns: `repeat(${daily.length}, minmax(0, 1fr))` }}>
        {daily.map((d, idx) => {
          const total = d.mobileClicks + d.desktopClicks + d.tabletClicks;
          const heightPct =
            maxDayTotal > 0 ? Math.max(total > 0 ? 10 : 0, (total / maxDayTotal) * 100) : 0;
          const dateLabel = d.date.slice(5).split('-').reverse().join('/');
          const tooltip = `${dateLabel}: ${total} ${clicksLabel} (Mobile: ${d.mobileClicks}, Desktop: ${d.desktopClicks}, Tablet: ${d.tabletClicks})`;

          return (
            <div
              key={d.date}
              title={tooltip}
              className="flex flex-col items-center justify-end h-full gap-1 group"
            >
              <div className="w-full max-w-[22px] flex-1 flex items-end justify-center">
                {total > 0 ? (
                  <div
                    className="w-full rounded-t-sm overflow-hidden flex flex-col-reverse bg-zinc-800/80 transition-all duration-300 group-hover:opacity-85"
                    style={{ height: `${heightPct}%` }}
                  >
                    {d.mobileClicks > 0 && (
                      <div
                        className="w-full bg-emerald-500"
                        style={{ flexGrow: d.mobileClicks }}
                      />
                    )}
                    {d.desktopClicks > 0 && (
                      <div
                        className="w-full bg-sky-500"
                        style={{ flexGrow: d.desktopClicks }}
                      />
                    )}
                    {d.tabletClicks > 0 && (
                      <div
                        className="w-full bg-amber-500"
                        style={{ flexGrow: d.tabletClicks }}
                      />
                    )}
                  </div>
                ) : (
                  <div className="w-full h-[2px] rounded-full bg-zinc-800/80" />
                )}
              </div>
              <span className="text-[9px] font-mono text-admin-text-dim leading-none h-3">
                {idx % showEveryLabel === 0 || idx === daily.length - 1
                  ? dateLabel
                  : ''}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function DeviceTrafficCard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const canViewTraffic =
    user?.role === 'SUPER_ADMIN' || user?.role === 'BRANCH_MANAGER';
  const [days, setDays] = useState<number>(7);
  const { data, isLoading } = useTrafficStats(days, canViewTraffic);

  if (!canViewTraffic) {
    return null;
  }

  const totals = data?.totals ?? {
    mobile: { pageviews: 0, clicks: 0 },
    desktop: { pageviews: 0, clicks: 0 },
    tablet: { pageviews: 0, clicks: 0 },
    allPageviews: 0,
    allClicks: 0,
  };

  const rows = [
    {
      key: 'mobile',
      label: t('trafficStats.mobileLabel'),
      icon: DeviceMobile,
      colorClass: 'text-emerald-400',
      dotClass: 'bg-emerald-500',
      stroke: '#10b981',
      pageviews: totals.mobile.pageviews,
      clicks: totals.mobile.clicks,
    },
    {
      key: 'desktop',
      label: t('trafficStats.desktopLabel'),
      icon: Desktop,
      colorClass: 'text-sky-400',
      dotClass: 'bg-sky-500',
      stroke: '#0ea5e9',
      pageviews: totals.desktop.pageviews,
      clicks: totals.desktop.clicks,
    },
    {
      key: 'tablet',
      label: t('trafficStats.tabletLabel'),
      icon: DeviceTablet,
      colorClass: 'text-amber-400',
      dotClass: 'bg-amber-500',
      stroke: '#f59e0b',
      pageviews: totals.tablet.pageviews,
      clicks: totals.tablet.clicks,
    },
  ];

  return (
    <AdminDataPanel
      toolbarClassName="py-2.5 flex flex-wrap items-center justify-between gap-2"
      toolbar={
        <>
          <div className="flex items-center gap-2">
            <CursorClick size={15} className="text-admin-gold shrink-0" />
            <h2 className="text-2xs font-mono font-semibold uppercase tracking-wider text-admin-text-muted">
              {t('trafficStats.title')}
            </h2>
          </div>
          <div className="flex items-center gap-1">
            {DAY_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setDays(opt)}
                className={`px-2.5 py-1 rounded-md text-2xs font-mono border transition-colors cursor-pointer ${
                  days === opt
                    ? 'bg-admin-primary/15 border-admin-primary text-white font-semibold'
                    : 'bg-admin-surface border-admin-border text-admin-text-muted hover:text-white'
                }`}
              >
                {opt} {t('trafficStats.daysUnit')}
              </button>
            ))}
          </div>
        </>
      }
    >
      {isLoading ? (
        <div className="py-10 flex justify-center">
          <Spin size="small" />
        </div>
      ) : (
        <div className="p-3 sm:p-4 space-y-4">
          {/* Top Split: Donut Chart (left) + 3-Device Breakdown Rows (right) */}
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <AdminDonutChart
              segments={rows.map((r) => ({
                key: r.key,
                value: r.clicks,
                stroke: r.stroke,
              }))}
              total={totals.allClicks}
              centerSubLabel={t('trafficStats.clicksShort')}
            />

            <div className="w-full flex-1 space-y-2">
              {rows.map((item) => {
                const Icon = item.icon;
                const clickShare =
                  totals.allClicks > 0
                    ? Math.round((item.clicks / totals.allClicks) * 100)
                    : 0;
                const viewShare =
                  totals.allPageviews > 0
                    ? Math.round((item.pageviews / totals.allPageviews) * 100)
                    : 0;

                return (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl bg-admin-surface border border-admin-border/80"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-2.5 h-2.5 rounded-full shrink-0 ${item.dotClass}`}
                      />
                      <Icon size={16} className={`${item.colorClass} shrink-0`} />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-admin-text truncate">
                          {item.label}
                        </div>
                        <div className="text-[11px] font-mono text-admin-text-dim">
                          {item.pageviews.toLocaleString('vi-VN')}{' '}
                          {t('trafficStats.pageviewsShort')} ({viewShare}%)
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-sm font-mono font-bold text-admin-text leading-tight">
                        {item.clicks.toLocaleString('vi-VN')}
                      </div>
                      <div className="text-[11px] font-mono text-admin-text-dim">
                        {clickShare}% {t('trafficStats.clicksShort')}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Daily Stacked Click Trend */}
          <DailyTrendBars
            daily={data?.daily ?? []}
            labelTitle={t('trafficStats.dailyTrendTitle')}
            clicksLabel={t('trafficStats.clicksShort')}
            noDataLabel={t('trafficStats.noDataYet')}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-admin-border/60 text-2xs text-admin-text-dim font-mono">
            <span>
              {t('trafficStats.totalSummary')}:{' '}
              <strong className="text-admin-text">
                {totals.allClicks.toLocaleString('vi-VN')}
              </strong>{' '}
              {t('trafficStats.clicksShort')} ·{' '}
              <strong className="text-admin-text">
                {totals.allPageviews.toLocaleString('vi-VN')}
              </strong>{' '}
              {t('trafficStats.pageviewsShort')}
            </span>
            <span>{t('trafficStats.privacyNote')}</span>
          </div>
        </div>
      )}
    </AdminDataPanel>
  );
}
