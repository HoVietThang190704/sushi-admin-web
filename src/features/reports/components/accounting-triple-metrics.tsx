'use client';

import React from 'react';
import { useTranslation } from '@/lib/i18n';
import { useFormatCurrency } from '@/lib/hooks/use-format-currency';

interface AccountingTripleMetricsProps {
  revenue: number;
  cogs: number;
  showMarginWhenZeroRevenue?: boolean;
  className?: string;
}

export function AccountingTripleMetrics({
  revenue,
  cogs,
  showMarginWhenZeroRevenue = true,
  className = '',
}: AccountingTripleMetricsProps) {
  const { t } = useTranslation();
  const { formatCurrency } = useFormatCurrency();

  const gp = revenue - cogs;
  const pct = revenue > 0 ? Math.round((gp / revenue) * 1000) / 10 : null;

  return (
    <div className={`grid grid-cols-3 gap-2 text-2xs font-mono ${className}`}>
      <div>
        <span className="text-3xs text-admin-text-dim block uppercase">
          {t('accountingPage.colNetRevenue')}
        </span>
        <span className="font-semibold text-admin-text">
          {formatCurrency(revenue)}
        </span>
      </div>
      <div>
        <span className="text-3xs text-admin-text-dim block uppercase">
          {t('accountingPage.colCogs')}
        </span>
        <span className="text-admin-text-muted">{formatCurrency(cogs)}</span>
      </div>
      <div className="text-right">
        <span className="text-3xs text-admin-text-dim block uppercase">
          {t('accountingPage.colGrossProfit')}
        </span>
        <span className="font-semibold text-emerald-400">
          {formatCurrency(gp)}{' '}
          {pct !== null
            ? `(${pct}%)`
            : showMarginWhenZeroRevenue
              ? '(0%)'
              : ''}
        </span>
      </div>
    </div>
  );
}
