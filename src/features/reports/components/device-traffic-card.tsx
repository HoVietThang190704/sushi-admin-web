'use client';

import React, { useState } from 'react';
import {
  CursorClick,
  Desktop,
  DeviceMobile,
  DeviceTablet,
} from '@phosphor-icons/react';
import { AdminDataPanel, Spin } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { useTranslation } from '@/lib/i18n';
import { useTrafficStats } from '../hooks/use-reports';

const DAY_OPTIONS = [7, 30] as const;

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
      barClass: 'bg-emerald-500',
      pageviews: totals.mobile.pageviews,
      clicks: totals.mobile.clicks,
    },
    {
      key: 'desktop',
      label: t('trafficStats.desktopLabel'),
      icon: Desktop,
      colorClass: 'text-sky-400',
      barClass: 'bg-sky-500',
      pageviews: totals.desktop.pageviews,
      clicks: totals.desktop.clicks,
    },
    {
      key: 'tablet',
      label: t('trafficStats.tabletLabel'),
      icon: DeviceTablet,
      colorClass: 'text-amber-400',
      barClass: 'bg-amber-500',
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
        <div className="py-8 flex justify-center">
          <Spin size="small" />
        </div>
      ) : (
        <div className="p-3 sm:p-4 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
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
                  className="p-3 rounded-xl bg-admin-surface border border-admin-border/80 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-admin-text">
                      <Icon size={16} className={item.colorClass} />
                      <span>{item.label}</span>
                    </span>
                    <span className="text-2xs font-mono text-admin-text-dim">
                      {clickShare}% {t('trafficStats.clicksShort')}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <div className="text-[11px] text-admin-text-muted">
                        {t('trafficStats.clicksLabel')}
                      </div>
                      <div className="text-base font-mono font-bold text-admin-text">
                        {item.clicks.toLocaleString('vi-VN')}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-admin-text-muted">
                        {t('trafficStats.pageviewsLabel')} ({viewShare}%)
                      </div>
                      <div className="text-base font-mono font-semibold text-admin-text-muted">
                        {item.pageviews.toLocaleString('vi-VN')}
                      </div>
                    </div>
                  </div>

                  <div className="h-1.5 w-full rounded-full bg-zinc-900 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${item.barClass}`}
                      style={{ width: `${clickShare}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-admin-border/60 text-2xs text-admin-text-dim font-mono">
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
