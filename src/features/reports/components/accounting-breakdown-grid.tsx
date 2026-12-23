'use client';

import React from 'react';
import dayjs from 'dayjs';
import { AdminDataPanel, AdminEmptyState, ForkKnife } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import { useFormatCurrency } from '@/lib/hooks/use-format-currency';
import type { AnalyticsReportResponse } from '../types';
import { AccountingTripleMetrics } from './accounting-triple-metrics';

interface AccountingBreakdownGridProps {
  report: AnalyticsReportResponse;
  maxProductRevenue: number;
}

export function AccountingBreakdownGrid({
  report,
  maxProductRevenue,
}: AccountingBreakdownGridProps) {
  const { t } = useTranslation();
  const { formatCurrency } = useFormatCurrency();
  const { summary, previous } = report;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <AdminDataPanel
        className="lg:col-span-7 flex flex-col"
        toolbarClassName="flex items-center justify-between"
        toolbar={
          <>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-admin-text font-mono">
              {t('accountingPage.topProductsTitle')}
            </h3>
            <span className="text-2xs font-mono text-admin-text-dim">
              TOP {report.topProducts.length}
            </span>
          </>
        }
      >
        {report.topProducts.length === 0 ? (
          <AdminEmptyState
            icon={<ForkKnife size={20} />}
            title={t('dashboard.noDataTitle')}
            description={t('accountingPage.emptyPeriodDesc')}
          />
        ) : (
          <div className="divide-y divide-admin-border/60">
            {report.topProducts.map((prod, idx) => {
              const widthPct = Math.max(
                3,
                Math.round((prod.revenue / maxProductRevenue) * 100),
              );
              return (
                <div
                  key={prod.productId}
                  className="px-4 py-2.5 hover:bg-admin-surface/40 transition-colors"
                >
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-5 text-2xs font-mono text-admin-text-dim shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-medium text-admin-text truncate">
                        {prod.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 font-mono text-xs">
                      <span className="text-2xs text-admin-text-dim">
                        ×{prod.quantity}
                      </span>
                      <span className="font-semibold text-admin-text w-24 text-right">
                        {formatCurrency(prod.revenue)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-1.5 ml-7.5 w-[calc(100%-1.875rem)] h-1 rounded-full bg-admin-surface overflow-hidden">
                    <div
                      style={{ width: `${widthPct}%` }}
                      className="h-full bg-zinc-400"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </AdminDataPanel>

      <div className="lg:col-span-5 space-y-4">
        {report.byBranch.length > 0 && (
          <AdminDataPanel
            toolbar={
              <h3 className="text-xs font-semibold uppercase tracking-wider text-admin-text font-mono">
                {t('accountingPage.byBranchTitle')}
              </h3>
            }
          >
            <div className="divide-y divide-admin-border/60">
              {report.byBranch.map((b) => (
                  <div key={b.branchId} className="px-4 py-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-admin-text truncate">
                        {b.name}
                      </span>
                      <span className="text-2xs font-mono text-admin-text-dim">
                        {b.completedOrders} {t('dashboard.ordersCountUnit')}
                      </span>
                    </div>

                    <AccountingTripleMetrics
                      revenue={b.revenue}
                      cogs={b.cogs}
                    />
                  </div>
              ))}
            </div>
          </AdminDataPanel>
        )}

        <AdminDataPanel
          toolbar={
            <h3 className="text-xs font-semibold uppercase tracking-wider text-admin-text font-mono">
              {t('accountingPage.reconciliationSummaryTitle')}
            </h3>
          }
        >
          <div className="divide-y divide-admin-border/60 text-xs px-4">
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-admin-text-muted">
                {t('accountingPage.totalOrdersInPeriod')}
              </span>
              <span className="font-mono font-semibold text-admin-text">
                {summary.totalOrders}
              </span>
            </div>

            <div className="py-2.5 flex items-center justify-between">
              <span className="text-admin-text-muted">
                {t('ordersPage.statusCompleted')}
              </span>
              <span className="font-mono font-semibold text-emerald-400">
                {summary.completedOrders}
              </span>
            </div>

            <div className="py-2.5 flex items-center justify-between">
              <span className="text-admin-text-muted">
                {t('accountingPage.inProgressOrdersLabel')}
              </span>
              <span className="font-mono text-admin-text">
                {summary.inProgressOrders}
              </span>
            </div>

            <div className="py-2.5 flex items-center justify-between">
              <span className="text-admin-text-muted">
                {t('ordersPage.statusCancelled')}
              </span>
              <span className="font-mono text-rose-400">
                {summary.cancelledOrders}
              </span>
            </div>

            <div className="py-2.5 flex items-center justify-between">
              <span className="text-admin-text-muted">
                {t('accountingPage.cancelledWasteCostLabel')}
              </span>
              <span className="font-mono font-semibold text-rose-400">
                {formatCurrency(summary.cancelledAfterPrepCost)}
              </span>
            </div>

            {previous && (
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-admin-text-muted">
                  {t('accountingPage.previousPeriodRevenueLabel')} (
                  {dayjs(previous.startDate).format('DD/MM')}–
                  {dayjs(previous.endDate).format('DD/MM')})
                </span>
                <span className="font-mono text-admin-text-muted">
                  {formatCurrency(previous.revenue)}
                </span>
              </div>
            )}
          </div>
        </AdminDataPanel>
      </div>
    </div>
  );
}
