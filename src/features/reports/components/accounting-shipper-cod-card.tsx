'use client';

import React from 'react';
import { Truck } from '@phosphor-icons/react';
import { AdminDataPanel, AdminEmptyState } from '@/components/ui';
import { useFormatCurrency } from '@/lib/hooks/use-format-currency';
import { useTranslation } from '@/lib/i18n';
import type { AnalyticsShipperRow } from '../types';

interface AccountingShipperCodCardProps {
  byShipper: AnalyticsShipperRow[];
}

export function AccountingShipperCodCard({
  byShipper,
}: AccountingShipperCodCardProps) {
  const { t } = useTranslation();
  const { formatCurrency } = useFormatCurrency();

  const totalCod = byShipper.reduce((sum, s) => sum + s.codAmount, 0);

  return (
    <AdminDataPanel
      toolbarClassName="py-2.5 flex flex-wrap items-center justify-between gap-2"
      toolbar={
        <>
          <div className="flex items-center gap-2">
            <Truck size={16} className="text-admin-gold shrink-0" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-admin-text font-mono">
              {t('accountingFinance.shipperCodTitle')}
            </h3>
          </div>
          {byShipper.length > 0 && (
            <span className="text-xs font-mono font-semibold text-amber-400">
              {t('accountingFinance.totalCodHeld')}: {formatCurrency(totalCod)}
            </span>
          )}
        </>
      }
    >
      {byShipper.length === 0 ? (
        <AdminEmptyState
          icon={<Truck size={20} />}
          title={t('accountingFinance.emptyShipperTitle')}
          description={t('accountingFinance.emptyShipperDesc')}
        />
      ) : (
        <div className="divide-y divide-admin-border/60">
          {byShipper.map((s) => (
            <div
              key={s.shipperId}
              className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 hover:bg-admin-surface/40 transition-colors"
            >
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-semibold text-admin-text truncate">
                  {s.shipperName}
                </div>
                <div className="text-[11px] font-mono text-admin-text-dim mt-0.5">
                  {s.completedOrders} {t('accountingFinance.ordersUnit')} ·{' '}
                  {s.codOrders} {t('accountingFinance.codOrdersUnit')}
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0 font-mono text-xs">
                <div className="text-right">
                  <div className="text-[10px] text-admin-text-dim">
                    {t('accountingFinance.vietqrShort')}
                  </div>
                  <div className="font-semibold text-sky-400">
                    {formatCurrency(s.transferAmount)}
                  </div>
                </div>
                <div className="text-right min-w-[96px]">
                  <div className="text-[10px] text-admin-text-dim">
                    {t('accountingFinance.codToCollect')}
                  </div>
                  <div className="text-sm font-bold text-amber-400">
                    {formatCurrency(s.codAmount)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminDataPanel>
  );
}
