'use client';

import React from 'react';
import { Button, Tooltip } from '@/components/ui';
import {
  CheckCircle,
  CookingPot,
  CreditCard,
  Package,
} from '@phosphor-icons/react';
import { useTranslation } from '@/lib/i18n';
import type { Order, OrderStatus } from '../types';
import { isBankTransferPayment } from '../utils/payment-method';

function isTransferUnpaidOrder(order: Order): boolean {
  return isBankTransferPayment(order.paymentMethod) && order.paymentStatus !== 'PAID';
}

interface OrderQuickActionButtonsProps {
  order: Order;
  isUpdating: boolean;
  withTooltip?: boolean;
  onConfirmPaymentPrompt: (order: Order) => void;
  onQuickStatusChange: (
    order: Order,
    toStatus: OrderStatus,
    e?: React.MouseEvent,
  ) => void;
  onCompletePrompt: (order: Order) => void;
}

export function OrderQuickActionButtons({
  order,
  isUpdating,
  withTooltip = false,
  onConfirmPaymentPrompt,
  onQuickStatusChange,
  onCompletePrompt,
}: OrderQuickActionButtonsProps) {
  const { t } = useTranslation();
  const unpaidTransfer = isTransferUnpaidOrder(order);

  const maybeTooltip = (label: string, node: React.ReactElement) =>
    withTooltip ? <Tooltip title={label}>{node}</Tooltip> : node;

  if (order.status === 'PENDING' || order.status === 'CONFIRMED') {
    if (unpaidTransfer) {
      return (
        <Button
          size="small"
          type="primary"
          className="!bg-amber-600 hover:!bg-amber-500 !border-none text-white text-xs px-2.5 font-semibold shadow-sm inline-flex items-center gap-1"
          icon={<CreditCard size={15} />}
          onClick={(e) => {
            e.stopPropagation();
            onConfirmPaymentPrompt(order);
          }}
        >
          {t('ordersPage.actionConfirmPayment')}
        </Button>
      );
    }

    if (order.status === 'PENDING') {
      const label = t('ordersPage.actionAcceptOrder');
      return maybeTooltip(
        label,
        <Button
          size="small"
          type="primary"
          className="!bg-blue-600 hover:!bg-blue-500 !border-none text-xs px-2.5 font-medium"
          icon={<CheckCircle size={15} />}
          loading={isUpdating}
          onClick={(e) => onQuickStatusChange(order, 'CONFIRMED', e)}
        >
          {label}
        </Button>,
      );
    }

    const prepLabel = t('ordersPage.actionPrepareOrder');
    return maybeTooltip(
      prepLabel,
      <Button
        size="small"
        type="primary"
        className="!bg-amber-600 hover:!bg-amber-500 !border-none text-xs px-2.5 font-medium"
        icon={<CookingPot size={15} />}
        loading={isUpdating}
        onClick={(e) => onQuickStatusChange(order, 'PREPARING', e)}
      >
        {prepLabel}
      </Button>,
    );
  }

  if (order.status === 'PREPARING') {
    const label = t('ordersPage.actionReadyOrder');
    return maybeTooltip(
      label,
      <Button
        size="small"
        type="primary"
        className="!bg-purple-600 hover:!bg-purple-500 !border-none text-xs px-2.5 font-medium"
        icon={<Package size={15} />}
        loading={isUpdating}
        onClick={(e) => onQuickStatusChange(order, 'READY_FOR_PICKUP', e)}
      >
        {label}
      </Button>,
    );
  }

  if (order.status === 'READY_FOR_PICKUP') {
    const label = t('ordersPage.actionDeliverOrder');
    return maybeTooltip(
      label,
      <Button
        size="small"
        type="primary"
        className="!bg-emerald-600 hover:!bg-emerald-500 !border-none text-white text-xs px-2.5 font-semibold shadow-sm inline-flex items-center gap-1"
        icon={<CheckCircle size={15} />}
        onClick={(e) => {
          e.stopPropagation();
          onCompletePrompt(order);
        }}
      >
        {label}
      </Button>,
    );
  }

  return null;
}
