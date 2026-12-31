'use client';

import React from 'react';
import { useFormatCurrency } from '@/lib/hooks/use-format-currency';
import { useTranslation } from '@/lib/i18n';

interface DeliveryStatsBarProps {
  readyCount: number;
  deliveringCount: number;
  completedCount: number;
  codHoldingAmount: number;
}

export function DeliveryStatsBar({
  readyCount,
  deliveringCount,
  completedCount,
  codHoldingAmount,
}: DeliveryStatsBarProps) {
  const { t } = useTranslation();
  const { formatCurrency } = useFormatCurrency();

  return (
    <div className="grid grid-cols-3 gap-px bg-admin-border border border-admin-border rounded-xl overflow-hidden">
      <div className="bg-admin-card px-2.5 py-2.5 sm:px-4 sm:py-3">
        <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-admin-text-muted truncate">
          {t('deliveriesPage.statsReady')}
        </div>
        <div className="mt-1 text-lg sm:text-2xl font-semibold font-mono text-amber-400 leading-none">
          {readyCount}
        </div>
      </div>

      <div className="bg-admin-card px-2.5 py-2.5 sm:px-4 sm:py-3">
        <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-admin-text-muted truncate">
          {t('deliveriesPage.statsDelivering')}
        </div>
        <div className="mt-1 text-lg sm:text-2xl font-semibold font-mono text-sky-400 leading-none">
          {deliveringCount}
        </div>
      </div>

      <div className="bg-admin-card px-2.5 py-2.5 sm:px-4 sm:py-3">
        <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-admin-text-muted truncate">
          {t('deliveriesPage.statsCodLabel')} ({completedCount}{' '}
          {t('deliveriesPage.statsOrdersUnit')})
        </div>
        <div className="mt-1 text-sm sm:text-xl font-semibold font-mono text-admin-gold leading-none truncate">
          {formatCurrency(codHoldingAmount)}
        </div>
      </div>
    </div>
  );
}
