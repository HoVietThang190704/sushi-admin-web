'use client';

import React from 'react';
import { Coins, QrCode } from '@phosphor-icons/react';
import { AdminDataPanel, AdminDonutChart } from '@/components/ui';
import { useFormatCurrency } from '@/lib/hooks/use-format-currency';
import { useTranslation } from '@/lib/i18n';
import type { AnalyticsReportResponse } from '../types';

interface AccountingFinanceChartsProps {
  report: AnalyticsReportResponse;
}

export function AccountingFinanceCharts({
  report,
}: AccountingFinanceChartsProps) {
  const { t } = useTranslation();
  const { formatCurrency } = useFormatCurrency();
  const { summary, paymentBreakdown } = report;

  const grossProfitPositive = Math.max(0, summary.grossProfit);
  const costStructureTotal =
    grossProfitPositive + summary.cogs + summary.cancelledAfterPrepCost;

  const costRows = [
    {
      key: 'profit',
      label: t('accountingFinance.grossProfit'),
      value: grossProfitPositive,
      dotClass: 'bg-emerald-500',
      stroke: '#10b981',
    },
    {
      key: 'cogs',
      label: t('accountingFinance.cogsBom'),
      value: summary.cogs,
      dotClass: 'bg-sky-500',
      stroke: '#0ea5e9',
    },
    {
      key: 'waste',
      label: t('accountingFinance.cancelledWaste'),
      value: summary.cancelledAfterPrepCost,
      dotClass: 'bg-rose-500',
      stroke: '#f43f5e',
    },
  ];

  const cod = paymentBreakdown?.cod ?? { orders: 0, amount: 0 };
  const vietqr = paymentBreakdown?.vietqr ?? { orders: 0, amount: 0 };
  const other = paymentBreakdown?.other ?? { orders: 0, amount: 0 };
  const paymentTotal = cod.amount + vietqr.amount + other.amount;

  const paymentRows = [
    {
      key: 'vietqr',
      label: t('accountingFinance.vietqrTransfer'),
      orders: vietqr.orders,
      value: vietqr.amount,
      dotClass: 'bg-sky-500',
      stroke: '#0ea5e9',
      icon: QrCode,
    },
    {
      key: 'cod',
      label: t('accountingFinance.codCash'),
      orders: cod.orders,
      value: cod.amount,
      dotClass: 'bg-amber-500',
      stroke: '#f59e0b',
      icon: Coins,
    },
    ...(other.amount > 0 || other.orders > 0
      ? [
          {
            key: 'other',
            label: t('accountingFinance.otherPayment'),
            orders: other.orders,
            value: other.amount,
            dotClass: 'bg-zinc-400',
            stroke: '#a1a1aa',
            icon: Coins,
          },
        ]
      : []),
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Donut 1: Revenue / Cost Structure */}
      <AdminDataPanel
        toolbarClassName="py-2.5 flex items-center justify-between"
        toolbar={
          <h3 className="text-xs font-semibold uppercase tracking-wider text-admin-text font-mono">
            {t('accountingFinance.costStructureTitle')}
          </h3>
        }
      >
        <div className="p-4 flex flex-col sm:flex-row items-center gap-5">
          <AdminDonutChart
            size={140}
            strokeWidth={18}
            segments={costRows.map((r) => ({
              key: r.key,
              value: r.value,
              stroke: r.stroke,
            }))}
            total={costStructureTotal}
            centerValue={
              summary.marginPct !== null ? `${summary.marginPct}%` : '—'
            }
            centerSubLabel={t('accountingFinance.marginLabel')}
          />

          <div className="w-full flex-1 space-y-2">
            {costRows.map((item) => {
              const pct =
                costStructureTotal > 0
                  ? Math.round((item.value / costStructureTotal) * 100)
                  : 0;
              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-admin-surface border border-admin-border/80"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${item.dotClass}`}
                    />
                    <span className="text-xs text-admin-text truncate">
                      {item.label}
                    </span>
                  </div>
                  <div className="text-right shrink-0 font-mono">
                    <div className="text-xs font-bold text-admin-text">
                      {formatCurrency(item.value)}
                    </div>
                    <div className="text-[10px] text-admin-text-dim">{pct}%</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </AdminDataPanel>

      {/* Donut 2: Cashflow Reconciliation (COD vs VietQR) */}
      <AdminDataPanel
        toolbarClassName="py-2.5 flex items-center justify-between"
        toolbar={
          <h3 className="text-xs font-semibold uppercase tracking-wider text-admin-text font-mono">
            {t('accountingFinance.paymentSplitTitle')}
          </h3>
        }
      >
        <div className="p-4 flex flex-col sm:flex-row items-center gap-5">
          <AdminDonutChart
            size={140}
            strokeWidth={18}
            segments={paymentRows.map((r) => ({
              key: r.key,
              value: r.value,
              stroke: r.stroke,
            }))}
            total={paymentTotal}
            centerValue={summary.completedOrders}
            centerSubLabel={t('accountingFinance.ordersUnit')}
          />

          <div className="w-full flex-1 space-y-2">
            {paymentRows.map((item) => {
              const Icon = item.icon;
              const pct =
                paymentTotal > 0
                  ? Math.round((item.value / paymentTotal) * 100)
                  : 0;
              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-admin-surface border border-admin-border/80"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${item.dotClass}`}
                    />
                    <Icon size={14} className="text-admin-text-muted shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-admin-text truncate">
                        {item.label}
                      </div>
                      <div className="text-[10px] font-mono text-admin-text-dim">
                        {item.orders} {t('accountingFinance.ordersUnit')} ({pct}%)
                      </div>
                    </div>
                  </div>
                  <div className="text-xs font-mono font-bold text-admin-text shrink-0">
                    {formatCurrency(item.value)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </AdminDataPanel>
    </div>
  );
}
