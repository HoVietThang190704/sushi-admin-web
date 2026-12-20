'use client';

import React from 'react';
import { TrendUp, TrendDown } from '@phosphor-icons/react';
import { AdminMetricGrid, Tooltip } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import { useFormatCurrency } from '@/lib/hooks/use-format-currency';
import type { AnalyticsReportResponse } from '../types';

interface AccountingKpiGridProps {
  summary: AnalyticsReportResponse['summary'];
  previous?: AnalyticsReportResponse['previous'];
  foodCostPct: number | null;
}

export function AccountingKpiGrid({
  summary,
  previous,
  foodCostPct,
}: AccountingKpiGridProps) {
  const { t } = useTranslation();
  const { formatCurrency } = useFormatCurrency();

  return (
    <AdminMetricGrid
      items={[
        {
          key: 'revenue',
          label: t('accountingPage.colNetRevenue'),
          value: formatCurrency(summary.revenue),
          topRight:
            previous?.revenueChangePct !== null &&
            previous?.revenueChangePct !== undefined ? (
              <span
                className={`inline-flex items-center gap-0.5 text-3xs font-mono font-semibold px-1.5 py-0.5 rounded ${
                  previous.revenueChangePct >= 0
                    ? 'bg-emerald-500/10 text-emerald-400'
                    : 'bg-rose-500/10 text-rose-400'
                }`}
              >
                {previous.revenueChangePct >= 0 ? (
                  <TrendUp size={10} weight="bold" />
                ) : (
                  <TrendDown size={10} weight="bold" />
                )}
                <span>
                  {previous.revenueChangePct > 0 ? '+' : ''}
                  {previous.revenueChangePct}%
                </span>
              </span>
            ) : undefined,
          subLeft: `${summary.completedOrders} ${t('accountingPage.completedOrdersUnit')}`,
        },
        {
          key: 'cogs',
          label: t('accountingPage.colCogs'),
          value: formatCurrency(summary.cogs),
          topRight: (
            <span className="text-3xs font-mono text-admin-text-dim">BOM</span>
          ),
          subLeft: 'Food Cost',
          subRight: (
            <span className="text-admin-text-muted font-medium">
              {foodCostPct !== null ? `${foodCostPct}%` : '0%'}
            </span>
          ),
        },
        {
          key: 'gross-profit',
          label: t('accountingPage.kpiGrossProfit'),
          value: formatCurrency(summary.grossProfit),
          valueClassName:
            summary.grossProfit >= 0 ? 'text-emerald-400' : 'text-rose-400',
          topRight:
            summary.marginPct !== null ? (
              <span className="text-3xs font-mono font-medium px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400">
                {summary.marginPct}%
              </span>
            ) : undefined,
          subLeft: t('accountingPage.grossMarginLabel'),
          subRight: (
            <span className="text-admin-text-muted">
              {summary.marginPct !== null ? `${summary.marginPct}%` : '—'}
            </span>
          ),
        },
        {
          key: 'shipping-aov',
          label: 'PHÍ SHIP & AOV',
          value: formatCurrency(summary.shippingRevenue),
          subLeft: `AOV: ${formatCurrency(summary.avgOrderValue)}`,
          subRight:
            summary.cancelledAfterPrepCost > 0 ? (
              <Tooltip title={t('accountingPage.cancelledWasteTooltip')}>
                <span className="text-rose-400">
                  -{formatCurrency(summary.cancelledAfterPrepCost)}
                </span>
              </Tooltip>
            ) : undefined,
        },
      ]}
    />
  );
}
