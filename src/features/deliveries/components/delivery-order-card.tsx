'use client';

import React, { useState } from 'react';
import {
  Button,
  AdminCardItem,
  AdminStatusBadge,
  CaretDown,
  CaretUp,
  CheckCircle,
  Clock,
  Coins,
  MapPin,
  NavigationArrow,
  Package,
  Phone,
  QrCode,
  Truck,
} from '@/components/ui';
import { useFormatCurrency } from '@/lib/hooks/use-format-currency';
import { useTranslation } from '@/lib/i18n';
import { isBankTransferPayment, type Order } from '@/features/orders';

interface DeliveryOrderCardProps {
  order: Order;
  isUpdating?: boolean;
  onAcceptDelivery?: (order: Order) => void;
  onCompleteDelivery?: (order: Order) => void;
  onViewDetail?: (order: Order) => void;
}

function formatDeliveryAddress(order: Order): string {
  const base = order.address?.trim() || '';
  const lowerBase = base.toLowerCase();
  const extras = [order.ward, order.district, order.province]
    .map((part) => part?.trim())
    .filter((part): part is string => {
      if (!part) return false;
      return !lowerBase.includes(part.toLowerCase());
    });

  return [base, ...extras].filter(Boolean).join(', ');
}

function buildGoogleMapsUrl(order: Order): string {
  const destination = formatDeliveryAddress(order);
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    destination || 'TP. Hồ Chí Minh',
  )}`;
}

export function DeliveryOrderCard({
  order,
  isUpdating = false,
  onAcceptDelivery,
  onCompleteDelivery,
  onViewDetail,
}: DeliveryOrderCardProps) {
  const { t } = useTranslation();
  const { formatCurrency } = useFormatCurrency();
  const [showItems, setShowItems] = useState(false);

  const fullAddress = formatDeliveryAddress(order);
  const isPaid = order.paymentStatus === 'PAID';
  const isCompleted = order.status === 'COMPLETED';
  const isTransfer = isBankTransferPayment(order.paymentMethod);
  const itemsCount = order.items?.reduce((sum, i) => sum + i.quantity, 0) ?? 0;

  const statusBadge =
    order.status === 'READY_FOR_PICKUP' ? (
      <AdminStatusBadge size="xs" variant="warning" label={t('deliveriesPage.tabReady')} />
    ) : order.status === 'DELIVERING' ? (
      <AdminStatusBadge size="xs" variant="info" label={t('deliveriesPage.tabDelivering')} />
    ) : (
      <AdminStatusBadge size="xs" variant="success" label={t('deliveriesPage.tabCompleted')} />
    );

  return (
    <AdminCardItem className="space-y-3">
      {/* Header: Order Code + Time + Status */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-admin-border/70">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => onViewDetail?.(order)}
            className="font-mono font-bold text-sm text-admin-gold hover:underline cursor-pointer truncate"
          >
            {order.code}
          </button>
          {statusBadge}
        </div>
        <span className="inline-flex items-center gap-1 text-2xs font-mono text-admin-text-dim shrink-0">
          <Clock size={12} />
          {new Date(order.createdAt).toLocaleTimeString('vi-VN', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      </div>

      {/* Customer & Quick Call */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-admin-text truncate">
            {order.customerName}
          </div>
          <div className="text-xs font-mono text-admin-text-muted mt-0.5">
            {order.customerPhone}
          </div>
        </div>

        <a
          href={`tel:${order.customerPhone}`}
          className="h-9 px-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/25 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
        >
          <Phone size={15} weight="fill" />
          <span>{t('deliveriesPage.callCustomer')}</span>
        </a>
      </div>

      {/* Address + Free Google Maps Deep Link */}
      <div className="p-2.5 rounded-xl bg-admin-surface border border-admin-border/80 space-y-2">
        <div className="flex items-start gap-2 text-xs text-admin-text leading-relaxed">
          <MapPin size={15} weight="fill" className="text-admin-primary shrink-0 mt-0.5" />
          <span>{fullAddress || t('deliveriesPage.noAddress')}</span>
        </div>
        {fullAddress && (
          <a
            href={buildGoogleMapsUrl(order)}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-8.5 rounded-lg bg-admin-card border border-admin-border hover:border-admin-gold/50 text-xs font-medium text-admin-gold inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <NavigationArrow size={14} weight="fill" />
            <span>{t('deliveriesPage.openGoogleMaps')}</span>
          </a>
        )}
      </div>

      {/* Payment Collection Highlight Banner */}
      {isPaid || isCompleted ? (
        <div className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-400">
            {isTransfer ? <QrCode size={15} /> : <CheckCircle size={15} weight="fill" />}
            <span>
              {isPaid
                ? isCompleted && !isTransfer
                  ? t('deliveriesPage.paidCodCollected')
                  : t('deliveriesPage.paidNoCollect')
                : t('deliveriesPage.deliveredPendingCod')}
            </span>
          </span>
          <span className="font-mono font-semibold text-emerald-400">
            {formatCurrency(order.totalAmount)}
          </span>
        </div>
      ) : (
        <div className="px-3 py-2.5 rounded-xl bg-amber-500/12 border border-amber-500/35 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
            <Coins size={16} weight="fill" className="text-amber-400" />
            <span>{t('deliveriesPage.collectCodBanner')}</span>
          </span>
          <span className="font-mono font-bold text-base text-admin-gold">
            {formatCurrency(order.totalAmount)}
          </span>
        </div>
      )}

      {/* Customer Note (if any) */}
      {order.note && (
        <div className="px-2.5 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/25 text-xs text-rose-300">
          <strong>{t('deliveriesPage.noteLabel')}</strong> {order.note}
        </div>
      )}

      {/* Collapsible Items Summary */}
      {order.items && order.items.length > 0 && (
        <div className="border-t border-admin-border/60 pt-2">
          <button
            type="button"
            onClick={() => setShowItems((prev) => !prev)}
            className="w-full flex items-center justify-between text-xs text-admin-text-muted hover:text-admin-text cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5">
              <Package size={14} />
              <span>
                {t('deliveriesPage.itemsSummary')} ({order.items.length}{' '}
                {t('deliveriesPage.dishesUnit')} · {itemsCount}{' '}
                {t('deliveriesPage.portionsUnit')})
              </span>
            </span>
            {showItems ? <CaretUp size={13} /> : <CaretDown size={13} />}
          </button>

          {showItems && (
            <div className="mt-2 space-y-1 pl-5 text-xs text-admin-text-muted">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="truncate">
                    <strong className="font-mono text-admin-text">
                      {item.quantity}x
                    </strong>{' '}
                    {item.productName}
                  </span>
                  <span className="font-mono text-2xs shrink-0">
                    {formatCurrency(item.subtotal)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Primary Delivery Action */}
      {order.status === 'READY_FOR_PICKUP' && onAcceptDelivery && (
        <Button
          type="primary"
          block
          size="large"
          loading={isUpdating}
          icon={<Truck size={18} weight="fill" />}
          onClick={() => onAcceptDelivery(order)}
          className="h-11 rounded-xl font-semibold !bg-sky-600 hover:!bg-sky-500 !border-none shadow-sm"
        >
          {t('deliveriesPage.acceptOrderBtn')}
        </Button>
      )}

      {order.status === 'DELIVERING' && onCompleteDelivery && (
        <Button
          type="primary"
          block
          size="large"
          loading={isUpdating}
          icon={<CheckCircle size={18} weight="fill" />}
          onClick={() => onCompleteDelivery(order)}
          className="h-11 rounded-xl font-semibold !bg-emerald-600 hover:!bg-emerald-500 !border-none shadow-sm"
        >
          {isPaid
            ? t('deliveriesPage.confirmDeliveredBtn')
            : `${t('deliveriesPage.collectAndCompletePrefix')} ${formatCurrency(order.totalAmount)} ${t('deliveriesPage.collectAndCompleteSuffix')}`}
        </Button>
      )}
    </AdminCardItem>
  );
}
