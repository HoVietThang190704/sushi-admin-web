'use client';

import React from 'react';
import { ResponsiveModalDrawer, SushiModalFooter } from '@/components/ui';
import { CheckCircle, QrCode } from '@phosphor-icons/react';
import { useFormatCurrency } from '@/lib/hooks/use-format-currency';
import { useTranslation } from '@/lib/i18n';
import type { Order } from '../types';
import { isBankTransferPayment } from '../utils/payment-method';

function OrderConfirmSummaryHeader({ order }: { order: Order }) {
  return (
    <>
      <div className="flex items-center justify-between pb-2.5 border-b border-sushi-border/60">
        <span className="text-2xs uppercase tracking-wider font-semibold text-sushi-text-muted">
          Mã đơn hàng:
        </span>
        <span className="font-mono font-bold text-sushi-gold text-sm">
          {order.code}
        </span>
      </div>

      <div className="flex items-center justify-between text-xs">
        <span className="text-sushi-text-muted">Khách hàng:</span>
        <span className="font-semibold text-sushi-text">
          {order.customerName} ({order.customerPhone})
        </span>
      </div>
    </>
  );
}

interface OrderPaymentConfirmModalProps {
  order: Order | null;
  loading: boolean;
  onClose: () => void;
  onConfirm: (order: Order) => Promise<void>;
}

export function OrderPaymentConfirmModal({
  order,
  loading,
  onClose,
  onConfirm,
}: OrderPaymentConfirmModalProps) {
  const { t } = useTranslation();
  const { formatCurrency } = useFormatCurrency();

  return (
    <ResponsiveModalDrawer
      open={Boolean(order)}
      onClose={onClose}
      destroyOnHidden
      title="Xác Nhận Đã Nhận Tiền"
      width={460}
      footer={
        <SushiModalFooter
          onCancel={onClose}
          cancelText={t('common.cancel')}
          submitText="Đã nhận tiền"
          submitIcon={<CheckCircle size={16} weight="bold" />}
          loading={loading}
          onSubmit={async () => {
            if (order) {
              await onConfirm(order);
              onClose();
            }
          }}
        />
      }
    >
      {order && (
        <div className="py-1 space-y-4">
          <div className="p-4 rounded-xl bg-sushi-surface/60 border border-sushi-border/80 space-y-2.5">
            <OrderConfirmSummaryHeader order={order} />

            <div className="flex items-center justify-between text-xs">
              <span className="text-sushi-text-muted">Phương thức:</span>
              <span className="font-semibold text-sushi-gold flex items-center gap-1">
                <QrCode size={13} />
                <span>Chuyển khoản QR</span>
              </span>
            </div>

            <div className="pt-2 border-t border-sushi-border/60 flex items-center justify-between">
              <span className="text-xs font-medium text-sushi-text-muted">
                Số tiền cần đối soát:
              </span>
              <span className="text-lg font-bold font-mono text-sushi-gold">
                {formatCurrency(order.totalAmount)}
              </span>
            </div>
          </div>
        </div>
      )}
    </ResponsiveModalDrawer>
  );
}

interface OrderCompleteConfirmModalProps {
  order: Order | null;
  loading: boolean;
  onClose: () => void;
  onConfirm: (order: Order) => Promise<void>;
}

export function OrderCompleteConfirmModal({
  order,
  loading,
  onClose,
  onConfirm,
}: OrderCompleteConfirmModalProps) {
  const { t } = useTranslation();
  const { formatCurrency } = useFormatCurrency();

  return (
    <ResponsiveModalDrawer
      open={Boolean(order)}
      onClose={onClose}
      destroyOnHidden
      title="Xác Nhận Hoàn Tất Đơn Hàng"
      width={460}
      footer={
        <SushiModalFooter
          onCancel={onClose}
          cancelText={t('common.cancel')}
          submitText="Xác nhận đã giao"
          submitIcon={<CheckCircle size={16} weight="bold" />}
          loading={loading}
          onSubmit={async () => {
            if (order) {
              await onConfirm(order);
              onClose();
            }
          }}
        />
      }
    >
      {order && (
        <div className="py-1 space-y-4">
          <div className="p-4 rounded-xl bg-sushi-surface/60 border border-sushi-border/80 space-y-2.5">
            <OrderConfirmSummaryHeader order={order} />

            {order.address && (
              <div className="flex items-start justify-between text-xs gap-3">
                <span className="text-sushi-text-muted shrink-0">Địa chỉ:</span>
                <span className="font-medium text-sushi-text text-right leading-relaxed">
                  {order.address}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between text-xs">
              <span className="text-sushi-text-muted">Hình thức:</span>
              <span className="font-semibold text-sushi-text">
                {isBankTransferPayment(order.paymentMethod)
                  ? 'Chuyển khoản QR'
                  : 'Tiền mặt khi nhận hàng (COD)'}
              </span>
            </div>

            <div className="pt-2 border-t border-sushi-border/60 flex items-center justify-between">
              <span className="text-xs font-medium text-sushi-text-muted">
                Trạng thái thanh toán:
              </span>
              {order.paymentStatus === 'PAID' ? (
                <span className="px-2 py-0.5 rounded text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  Đã thanh toán ({formatCurrency(order.totalAmount)})
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                  Thu tiền mặt COD: {formatCurrency(order.totalAmount)}
                </span>
              )}
            </div>
          </div>

          <p className="text-xs text-sushi-text-muted leading-relaxed px-1">
            Bạn có chắc chắn muốn xác nhận đã bàn giao thành công toàn bộ món ăn
            của đơn hàng này cho khách không?
          </p>
        </div>
      )}
    </ResponsiveModalDrawer>
  );
}
