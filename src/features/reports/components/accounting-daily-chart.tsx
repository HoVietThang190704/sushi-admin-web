'use client';

import React from 'react';
import dayjs from 'dayjs';
import { AdminDataPanel, Tooltip } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import { useFormatCurrency } from '@/lib/hooks/use-format-currency';
import type { AnalyticsDailyPoint } from '../types';

interface AccountingDailyChartProps {
  daily: AnalyticsDailyPoint[];
  maxDailyRevenue: number;
}

export function AccountingDailyChart({
  daily,
  maxDailyRevenue,
}: AccountingDailyChartProps) {
  const { t } = useTranslation();
  const { formatCurrency } = useFormatCurrency();

  if (daily.length === 0) return null;

  return (
    <AdminDataPanel
      toolbarClassName="flex flex-col sm:flex-row sm:items-center justify-between gap-2"
      toolbar={
        <>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-admin-text font-mono">
              {t('accountingPage.dailyChartTitle')}
            </h3>
          </div>

          <div className="flex items-center gap-4 text-2xs font-mono text-admin-text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-xs bg-admin-text inline-block" />
              <span>{t('accountingPage.colNetRevenue')}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-xs bg-zinc-600 inline-block" />
              <span>{t('accountingPage.colCogs')}</span>
            </span>
          </div>
        </>
      }
    >
      <div className="p-4 overflow-x-auto">
        <div
          className="flex items-end gap-2 sm:gap-3 h-40 pt-4 px-1"
          style={{ minWidth: Math.max(daily.length * 46, 280) }}
        >
          {daily.map((d) => {
            const revHeight = Math.max(
              d.revenue > 0 ? 6 : 2,
              Math.round((d.revenue / maxDailyRevenue) * 116),
            );
            const cogsHeight = Math.max(
              d.cogs > 0 ? 4 : 2,
              Math.round((d.cogs / maxDailyRevenue) * 116),
            );
            const gp = d.revenue - d.cogs;

            return (
              <Tooltip
                key={d.date}
                title={
                  <div className="text-2xs font-mono space-y-1 p-0.5">
                    <div className="font-semibold text-white border-b border-zinc-700 pb-1">
                      {dayjs(d.date).format('DD/MM/YYYY')} ({d.completedOrders} đơn)
                    </div>
                    <div className="text-zinc-200">
                      {t('accountingPage.colNetRevenue')}: {formatCurrency(d.revenue)}
                    </div>
                    <div className="text-zinc-400">
                      {t('accountingPage.colCogs')}: {formatCurrency(d.cogs)}
                    </div>
                    <div className="text-emerald-400 font-semibold">
                      {t('accountingPage.colGrossProfit')}: {formatCurrency(gp)}
                    </div>
                  </div>
                }
              >
                <div className="flex-1 min-w-[34px] flex flex-col items-center group cursor-pointer">
                  <div className="w-full flex items-end justify-center gap-1 h-29 border-b border-admin-border px-1 group-hover:bg-admin-surface/60 transition-colors">
                    <div
                      style={{ height: `${revHeight}px` }}
                      className="w-2.5 sm:w-3 rounded-t-xs bg-admin-text group-hover:bg-white transition-all"
                    />
                    <div
                      style={{ height: `${cogsHeight}px` }}
                      className="w-2.5 sm:w-3 rounded-t-xs bg-zinc-600 group-hover:bg-zinc-500 transition-all"
                    />
                  </div>
                  <span className="mt-2 text-3xs font-mono text-admin-text-dim group-hover:text-admin-text">
                    {dayjs(d.date).format('DD/MM')}
                  </span>
                </div>
              </Tooltip>
            );
          })}
        </div>
      </div>
    </AdminDataPanel>
  );
}
