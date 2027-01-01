'use client';

import React from 'react';
import {
  CheckCircle,
  Clock,
  CookingPot,
  Fire,
  WarningCircle,
} from '@phosphor-icons/react';
import { AdminCardItem, Button } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import type { Order } from '@/features/orders';

interface KitchenTicketCardProps {
  order: Order;
  nowMs: number;
  isUpdating?: boolean;
  onStartPrep?: (order: Order) => void;
  onMarkReady?: (order: Order) => void;
}

/**
 * Resolves the timestamp when the order entered the kitchen queue (`CONFIRMED`),
 * avoiding false overdue alerts when a customer took a long time to pay via VietQR.
 */
export function resolveKitchenQueueTimestamp(order: Order): number {
  const histories = order.statusHistories;
  if (Array.isArray(histories) && histories.length > 0) {
    for (let i = histories.length - 1; i >= 0; i -= 1) {
      if (histories[i].toStatus === 'CONFIRMED') {
        const ts = new Date(histories[i].createdAt).getTime();
        if (Number.isFinite(ts)) return ts;
      }
    }
  }
  if (order.status === 'CONFIRMED') {
    const updatedTs = new Date(order.updatedAt).getTime();
    if (Number.isFinite(updatedTs)) return updatedTs;
  }
  const createdTs = new Date(order.createdAt).getTime();
  return Number.isFinite(createdTs) ? createdTs : Date.now();
}

function getElapsedMinutes(order: Order, nowMs: number): number {
  const baseMs = resolveKitchenQueueTimestamp(order);
  return Math.max(0, Math.floor((nowMs - baseMs) / 60000));
}

export function KitchenTicketCard({
  order,
  nowMs,
  isUpdating = false,
  onStartPrep,
  onMarkReady,
}: KitchenTicketCardProps) {
  const { t } = useTranslation();
  const queueEnteredMs = resolveKitchenQueueTimestamp(order);
  const elapsedMin = getElapsedMinutes(order, nowMs);
  const isCritical = elapsedMin >= 15;
  const isWarning = elapsedMin >= 10 && elapsedMin < 15;

  const timerBadgeClass = isCritical
    ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse'
    : isWarning
      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
      : 'bg-zinc-800 text-admin-text-muted border-zinc-700';

  const totalPortions =
    order.items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  return (
    <AdminCardItem className="flex flex-col justify-between h-full gap-3 border-admin-border/90 bg-admin-bg/60">
      <div className="space-y-3">
        {/* Header: Order code + Portions + Kitchen Wait Timer */}
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-admin-border/70">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono font-bold text-sm sm:text-base text-admin-gold truncate select-all">
              {order.code}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-admin-surface border border-admin-border text-2xs font-mono text-admin-text-muted shrink-0">
              {totalPortions} {t('kitchenPage.portionsUnit')}
            </span>
          </div>

          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-xs font-mono font-semibold shrink-0 ${timerBadgeClass}`}
          >
            <Clock size={13} weight="bold" />
            <span>
              {elapsedMin} {t('kitchenPage.minutesAgo')}
            </span>
          </span>
        </div>

        {/* Special Order Note (highlighted for kitchen safety) */}
        {order.note && (
          <div className="px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-500/35 flex items-start gap-2 text-xs text-rose-200 leading-snug">
            <WarningCircle
              size={16}
              weight="fill"
              className="text-rose-400 shrink-0 mt-0.5"
            />
            <div>
              <strong className="uppercase tracking-wide text-rose-300 mr-1">
                {t('kitchenPage.noteLabel')}:
              </strong>
              <span className="font-medium">{order.note}</span>
            </div>
          </div>
        )}

        {/* Dish List — Large, high-contrast, price-free for kitchen focus */}
        <div className="space-y-1.5">
          {(order.items ?? []).map((item) => (
            <div
              key={item.id}
              className="px-3 py-2 rounded-lg bg-admin-surface border border-admin-border/80 space-y-1"
            >
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono font-extrabold text-sm sm:text-base text-amber-400 shrink-0 min-w-[2.25rem]">
                  {item.quantity}x
                </span>
                <span className="text-sm sm:text-[15px] font-semibold text-white leading-snug">
                  {item.productName}
                </span>
              </div>
              {item.note && (
                <div className="pl-9 text-xs text-amber-300/90 italic">
                  • {item.note}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Footer Meta + Primary Kitchen Action */}
      <div className="pt-2 border-t border-admin-border/50 space-y-2.5">
        <div className="flex items-center justify-between text-2xs font-mono text-admin-text-dim">
          <span>
            {t('kitchenPage.orderedAt')}{' '}
            {new Date(queueEnteredMs).toLocaleTimeString('vi-VN', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
          <span className="truncate max-w-[160px]">{order.customerName}</span>
        </div>

        {order.status === 'CONFIRMED' && onStartPrep && (
          <Button
            type="primary"
            block
            size="large"
            loading={isUpdating}
            icon={<Fire size={18} weight="fill" />}
            onClick={() => onStartPrep(order)}
            className="h-10 rounded-xl font-semibold !bg-amber-600 hover:!bg-amber-500 !border-none shadow-sm"
          >
            {t('kitchenPage.startPrepBtn')}
          </Button>
        )}

        {order.status === 'PREPARING' && onMarkReady && (
          <Button
            type="primary"
            block
            size="large"
            loading={isUpdating}
            icon={<CheckCircle size={18} weight="fill" />}
            onClick={() => onMarkReady(order)}
            className="h-10 rounded-xl font-semibold !bg-emerald-600 hover:!bg-emerald-500 !border-none shadow-sm"
          >
            {t('kitchenPage.markReadyBtn')}
          </Button>
        )}

        {order.status !== 'CONFIRMED' && order.status !== 'PREPARING' && (
          <div className="flex items-center justify-center gap-1.5 py-2 text-xs text-admin-text-muted">
            <CookingPot size={15} />
            <span>{order.status}</span>
          </div>
        )}
      </div>
    </AdminCardItem>
  );
}
