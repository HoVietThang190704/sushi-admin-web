'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  ResponsiveModalDrawer,
  Table,
  Button,
  App,
} from '@/components/ui';
import {
  CookingPot,
  CheckCircle,
  Package,
  Receipt,
  User,
  Phone,
  FileText,
  XCircle,
  CreditCard,
  Truck,
  MapPin,
  WarningCircle,
  CircleNotch,
} from '@phosphor-icons/react';
import { Order, OrderItem, OrderStatus } from '../types';
import { OrderStatusBadge } from './order-status-badge';
import { OrderPaymentBadge } from './order-payment-badge';
import { OrderLifecycleTimeline } from './order-lifecycle-timeline';
import { OrderCancelForm } from './order-cancel-form';
import { getOrderStatusLabel } from '../utils';
import {
  useUpdateOrderStatus,
  useUpdatePaymentStatus,
} from '../hooks/use-orders';
import { useFormatCurrency } from '@/lib/hooks/use-format-currency';
import { useIsMobile } from '@/lib/hooks/use-is-mobile';
import { useTranslation } from '@/lib/i18n';

interface OrderDetailModalProps {
  order: Order | null;
  open: boolean;
  onClose: () => void;
}

export function OrderDetailModal({
  order,
  open,
  onClose,
}: OrderDetailModalProps) {
  const { message } = App.useApp();
  const { formatCurrency } = useFormatCurrency();
  const isMobile = useIsMobile();
  const { t } = useTranslation();

  const [cancelReason, setCancelReason] = useState('');
  const [showCancelInput, setShowCancelInput] = useState(false);

  const updateStatusMutation = useUpdateOrderStatus();
  const updatePaymentMutation = useUpdatePaymentStatus();

  if (!order) return null;

  const totalItemsCount =
    order.items?.reduce((sum, item) => sum + item.quantity, 0) ||
    order.items?.length ||
    0;

  const isTransferMethod =
    order.paymentMethod?.toUpperCase() === 'VIETQR' ||
    order.paymentMethod?.toUpperCase() === 'BANK_TRANSFER';
  const isTransferUnpaid = isTransferMethod && order.paymentStatus !== 'PAID';

  const hasActiveWorkflow =
    order.status === 'PENDING' ||
    order.status === 'CONFIRMED' ||
    order.status === 'PREPARING' ||
    order.status === 'READY_FOR_PICKUP' ||
    order.status === 'DELIVERING';

  const handleUpdateStatus = async (toStatus: OrderStatus, reason?: string) => {
    try {
      await updateStatusMutation.mutateAsync({
        orderId: order.id,
        input: { status: toStatus, reason },
      });
      message.success(
        `Đã cập nhật trạng thái đơn sang "${getOrderStatusLabel(toStatus)}"`,
      );
      setShowCancelInput(false);
      setCancelReason('');
      onClose();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Cập nhật trạng thái thất bại';
      message.error(msg, 7);
    }
  };

  const handleTogglePayment = async () => {
    const nextStatus = order.paymentStatus === 'PAID' ? 'UNPAID' : 'PAID';
    try {
      await updatePaymentMutation.mutateAsync({
        orderId: order.id,
        input: { paymentStatus: nextStatus },
      });
      message.success(
        `Đã cập nhật thanh toán sang "${
          nextStatus === 'PAID' ? 'Đã thanh toán' : 'Chưa thanh toán'
        }"`,
      );
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Cập nhật thanh toán thất bại';
      message.error(msg);
    }
  };

  const itemColumns = [
    {
      title: t('ordersPage.modalItemsList'),
      dataIndex: 'productName',
      key: 'productName',
      render: (name: string, item: OrderItem) => (
        <div>
          <div className="font-semibold text-sushi-text">{name}</div>
          {item.note && (
            <div className="text-xs text-sushi-text-muted italic mt-0.5">
              Ghi chú: {item.note}
            </div>
          )}
        </div>
      ),
    },
    {
      title: t('dashboard.unitPrice'),
      dataIndex: 'unitPrice',
      key: 'unitPrice',
      align: 'right' as const,
      width: 135,
      render: (price: number) => (
        <span className="font-mono text-sushi-text-muted">
          {formatCurrency(price)}
        </span>
      ),
    },
    {
      title: t('dashboard.quantity'),
      dataIndex: 'quantity',
      key: 'quantity',
      align: 'center' as const,
      width: 95,
      render: (qty: number) => (
        <span className="inline-block px-2.5 py-0.5 rounded-md bg-sushi-gold/15 text-sushi-gold font-bold font-mono text-xs">
          x{qty}
        </span>
      ),
    },
    {
      title: t('dashboard.totalAmount'),
      dataIndex: 'subtotal',
      key: 'subtotal',
      align: 'right' as const,
      width: 145,
      render: (subtotal: number) => (
        <span className="font-semibold font-mono text-sushi-text">
          {formatCurrency(subtotal)}
        </span>
      ),
    },
  ];

  const renderWorkflowActionFooter = () => {
    if (!hasActiveWorkflow) {
      return (
        <div className="flex justify-end">
          <Button
            onClick={onClose}
            className="w-full sm:w-auto h-10 rounded-xl font-semibold"
          >
            {t('dashboard.closeBtn')}
          </Button>
        </div>
      );
    }

    return (
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        <Button
          onClick={onClose}
          className="hidden sm:inline-flex h-10 px-4 rounded-xl font-semibold"
        >
          {t('dashboard.closeBtn')}
        </Button>

        <div className="flex items-center gap-2.5 w-full sm:w-auto sm:justify-end">
          {(order.status === 'PENDING' || order.status === 'CONFIRMED') && (
            <button
              type="button"
              onClick={() => setShowCancelInput(!showCancelInput)}
              className="h-10 px-3.5 rounded-xl border border-rose-500/35 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0"
            >
              <XCircle size={16} weight="bold" />
              <span>{t('ordersPage.modalCancelOrderBtn')}</span>
            </button>
          )}

          {order.status === 'PENDING' && (
            <button
              type="button"
              onClick={() =>
                handleUpdateStatus(
                  'CONFIRMED',
                  t('ordersPage.modalConfirmOrderBtn'),
                )
              }
              disabled={isTransferUnpaid || updateStatusMutation.isPending}
              className={`flex-1 sm:flex-none h-10 px-4 sm:px-5 rounded-xl font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-all ${
                isTransferUnpaid
                  ? 'bg-zinc-800 text-zinc-500 border border-zinc-700 cursor-not-allowed'
                  : 'bg-sushi-primary hover:bg-sushi-primary-hover text-white cursor-pointer disabled:opacity-60'
              }`}
              title={
                isTransferUnpaid
                  ? 'Cần xác nhận thanh toán trước khi duyệt đơn'
                  : undefined
              }
            >
              {updateStatusMutation.isPending ? (
                <CircleNotch size={16} className="animate-spin" />
              ) : (
                <CheckCircle size={16} weight="bold" />
              )}
              <span>
                {isTransferUnpaid
                  ? t('ordersPage.modalWaitingPayment')
                  : t('ordersPage.modalConfirmOrderBtn')}
              </span>
            </button>
          )}

          {order.status === 'CONFIRMED' && (
            <button
              type="button"
              onClick={() =>
                handleUpdateStatus(
                  'PREPARING',
                  t('ordersPage.modalStartCookingBtn'),
                )
              }
              disabled={isTransferUnpaid || updateStatusMutation.isPending}
              className={`flex-1 sm:flex-none h-10 px-4 sm:px-5 rounded-xl font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-all ${
                isTransferUnpaid
                  ? 'bg-zinc-800 text-zinc-500 border border-zinc-700 cursor-not-allowed'
                  : 'bg-amber-600 hover:bg-amber-500 text-white cursor-pointer disabled:opacity-60'
              }`}
              title={
                isTransferUnpaid
                  ? 'Cần xác nhận thanh toán trước khi chế biến'
                  : undefined
              }
            >
              {updateStatusMutation.isPending ? (
                <CircleNotch size={16} className="animate-spin" />
              ) : (
                <CookingPot size={16} weight="bold" />
              )}
              <span>
                {isTransferUnpaid
                  ? t('ordersPage.modalWaitingPayment')
                  : t('ordersPage.modalStartCookingBtn')}
              </span>
            </button>
          )}

          {order.status === 'PREPARING' && (
            <button
              type="button"
              onClick={() => handleUpdateStatus('READY_FOR_PICKUP')}
              disabled={updateStatusMutation.isPending}
              className="w-full sm:w-auto h-10 px-5 rounded-xl font-semibold text-xs sm:text-sm bg-purple-600 hover:bg-purple-500 text-white inline-flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
            >
              {updateStatusMutation.isPending ? (
                <CircleNotch size={16} className="animate-spin" />
              ) : (
                <Package size={16} weight="bold" />
              )}
              <span>{t('ordersPage.modalReadyPickupBtn')}</span>
            </button>
          )}

          {order.status === 'READY_FOR_PICKUP' && (
            <button
              type="button"
              onClick={() => handleUpdateStatus('DELIVERING')}
              disabled={updateStatusMutation.isPending}
              className="w-full sm:w-auto h-10 px-5 rounded-xl font-semibold text-xs sm:text-sm bg-cyan-600 hover:bg-cyan-500 text-white inline-flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
            >
              {updateStatusMutation.isPending ? (
                <CircleNotch size={16} className="animate-spin" />
              ) : (
                <Truck size={16} weight="bold" />
              )}
              <span>{t('ordersPage.modalDeliveringBtn')}</span>
            </button>
          )}

          {order.status === 'DELIVERING' && (
            <button
              type="button"
              onClick={() => handleUpdateStatus('COMPLETED')}
              disabled={updateStatusMutation.isPending}
              className="w-full sm:w-auto h-10 px-5 rounded-xl font-semibold text-xs sm:text-sm bg-emerald-600 hover:bg-emerald-500 text-white inline-flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
            >
              {updateStatusMutation.isPending ? (
                <CircleNotch size={16} className="animate-spin" />
              ) : (
                <CheckCircle size={16} weight="bold" />
              )}
              <span>{t('ordersPage.modalCompletedBtn')}</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <ResponsiveModalDrawer
      open={open}
      onClose={onClose}
      width={780}
      maxHeight="92vh"
      centered
      destroyOnHidden
      title={
        <div className="flex items-start sm:items-center gap-2.5 sm:pr-6">
          <div className="hidden sm:flex w-9 h-9 rounded-xl bg-sushi-gold/15 text-sushi-gold items-center justify-center border border-sushi-gold/30 shrink-0">
            <Receipt size={20} weight="fill" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <Receipt
                size={18}
                className="text-sushi-gold shrink-0 sm:hidden"
                weight="fill"
              />
              <span className="font-mono font-bold text-base sm:text-lg text-sushi-text tracking-wide">
                {order.code}
              </span>
              <OrderStatusBadge status={order.status} />
              {order.source === 'STAFF' ? (
                <span className="px-2 py-0.5 rounded-full text-2xs font-semibold bg-purple-500/15 text-purple-400 border border-purple-500/30">
                  {t('ordersPage.sourceStaff')}
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full text-2xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  {t('ordersPage.sourceWebsite')}
                </span>
              )}
            </div>
            <div className="text-2xs sm:text-xs text-sushi-text-muted mt-0.5 font-mono">
              {new Date(order.createdAt).toLocaleString('vi-VN')}
            </div>
          </div>
        </div>
      }
      footer={renderWorkflowActionFooter()}
    >
      <div className="space-y-3.5 py-0.5">
        {/* Form hủy đơn nếu đang kích hoạt */}
        {showCancelInput && (
          <OrderCancelForm
            reason={cancelReason}
            onChangeReason={setCancelReason}
            onCancel={() => setShowCancelInput(false)}
            onConfirm={() => handleUpdateStatus('CANCELLED', cancelReason)}
            isPending={updateStatusMutation.isPending}
            isMobile={isMobile}
          />
        )}

        {/* 1. Thông tin Khách hàng & Thanh toán (Responsive 1 -> 2 cột) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3.5 rounded-xl bg-sushi-surface/80 border border-sushi-border/80 flex items-start justify-between gap-2">
            <div className="space-y-1 min-w-0">
              <span className="text-2xs uppercase tracking-wider font-semibold text-sushi-text-muted flex items-center gap-1.5">
                <User size={14} className="text-sushi-gold" />{' '}
                {t('ordersPage.modalCustomer')}
              </span>
              <div className="font-bold text-sm text-sushi-text truncate">
                {order.customerName}
              </div>
              <div className="pt-0.5">
                <a
                  href={`tel:${order.customerPhone}`}
                  className="inline-flex items-center gap-1.5 text-xs text-sushi-gold font-mono font-semibold hover:underline"
                >
                  <Phone size={13} weight="fill" />
                  <span>{order.customerPhone}</span>
                </a>
              </div>
            </div>
            <div className="text-right shrink-0">
              <span className="text-2xs text-sushi-text-muted block mb-1">
                Loại hình
              </span>
              <span className="text-2xs font-semibold px-2 py-0.5 rounded bg-cyan-950/60 text-cyan-400 border border-cyan-800/60 inline-flex items-center gap-1">
                <Truck size={12} />
                <span>{t('ordersPage.modalDeliveryVal')}</span>
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-sushi-surface/80 border border-sushi-border/80 flex items-start justify-between gap-2">
            <div className="space-y-1.5 min-w-0">
              <span className="text-2xs uppercase tracking-wider font-semibold text-sushi-text-muted flex items-center gap-1.5">
                <CreditCard size={14} className="text-sushi-gold" />{' '}
                {t('ordersPage.modalPayment')}
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                <OrderPaymentBadge status={order.paymentStatus} />
                <span className="text-2xs font-mono text-sushi-text-muted">
                  ({order.paymentMethod})
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleTogglePayment}
              disabled={updatePaymentMutation.isPending}
              className="h-8 px-3 rounded-lg border border-sushi-gold/35 bg-sushi-gold/10 hover:bg-sushi-gold/20 text-sushi-gold font-semibold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 mt-0.5 disabled:opacity-50"
            >
              {updatePaymentMutation.isPending && (
                <CircleNotch size={13} className="animate-spin" />
              )}
              <span>
                {order.paymentStatus === 'PAID'
                  ? t('ordersPage.modalUnmarkPaid')
                  : t('ordersPage.modalMarkPaid')}
              </span>
            </button>
          </div>
        </div>

        {isTransferUnpaid && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2.5">
            <WarningCircle
              size={17}
              className="text-amber-400 shrink-0 mt-0.5"
              weight="fill"
            />
            <div className="min-w-0 flex-1 leading-relaxed">
              <strong className="text-amber-300 block mb-0.5">
                Đơn hàng thanh toán chuyển khoản cần xác nhận:
              </strong>
              <span>
                Vui lòng kiểm tra tài khoản ngân hàng và bấm nút trạng thái thanh toán phía trên để mở khóa duyệt đơn/chế biến.
              </span>
            </div>
          </div>
        )}

        {order.paymentQrUrl && (
          <div className="p-3 rounded-xl bg-sushi-surface/60 border border-sushi-border/80 flex items-center gap-3 text-xs">
            <Image
              src={order.paymentQrUrl}
              alt="Mã QR thanh toán của đơn"
              width={52}
              height={52}
              unoptimized
              className="w-13 h-13 object-contain rounded-lg border border-sushi-border bg-zinc-950 p-1 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <span className="text-2xs text-sushi-text-muted block">
                Mã QR đính kèm đơn:
              </span>
              <span className="font-semibold text-sushi-gold text-xs">
                Ảnh mã QR được lưu tại thời điểm đặt hàng
              </span>
            </div>
          </div>
        )}

        {/* Địa chỉ giao hàng tận nơi */}
        {order.address && (
          <div className="p-3.5 rounded-xl bg-sushi-surface/80 border border-sushi-border/80 flex items-start gap-2.5 text-xs">
            <MapPin
              size={17}
              className="text-sushi-gold shrink-0 mt-0.5"
              weight="fill"
            />
            <div className="min-w-0 flex-1">
              <span className="font-semibold text-sushi-text-muted block text-2xs uppercase tracking-wider mb-0.5">
                {t('ordersPage.modalAddress')}:
              </span>
              <span className="text-sushi-text font-medium leading-relaxed block text-xs sm:text-sm">
                {order.address}
              </span>
            </div>
          </div>
        )}

        {/* Ghi chú từ khách hàng */}
        {order.note && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs flex items-start gap-2.5">
            <FileText size={16} className="text-amber-400 shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1">
              <span className="font-semibold text-amber-400">
                {t('ordersPage.modalCustomerNote')}:{' '}
              </span>
              <span className="text-amber-200/90 italic leading-relaxed">
                {order.note}
              </span>
            </div>
          </div>
        )}

        {/* Danh sách món ăn & Hóa đơn tổng tiền (Mobile List / Desktop Table) */}
        <div className="rounded-xl border border-sushi-border/80 overflow-hidden bg-sushi-surface/40">
          <div className="px-3.5 sm:px-4 py-2.5 bg-zinc-900/70 border-b border-sushi-border/80 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-sushi-text">
              {t('ordersPage.modalItemsList')} ({order.items?.length || 0})
            </span>
            <span className="text-xs text-sushi-gold font-mono font-semibold">
              {totalItemsCount} {t('common.itemsCount')}
            </span>
          </div>

          {/* Mobile compact item rows */}
          <div className="sm:hidden divide-y divide-sushi-border/50 px-3.5">
            {order.items?.map((item) => (
              <div
                key={item.id}
                className="py-2.5 flex items-start justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-xs text-sushi-text leading-snug">
                    {item.productName}
                  </div>
                  {item.note && (
                    <div className="text-2xs text-sushi-text-muted italic mt-0.5">
                      Ghi chú: {item.note}
                    </div>
                  )}
                  <div className="text-2xs text-sushi-text-muted mt-0.5 font-mono">
                    {item.quantity > 1
                      ? `${item.quantity} × ${formatCurrency(item.unitPrice)}`
                      : formatCurrency(item.unitPrice)}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-bold text-xs text-sushi-text font-mono">
                    {formatCurrency(item.subtotal)}
                  </div>
                  {item.quantity > 1 && (
                    <span className="inline-block mt-0.5 px-1.5 py-0.2 rounded bg-sushi-gold/15 text-sushi-gold text-3xs font-bold font-mono">
                      x{item.quantity}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden sm:block">
            <Table
              dataSource={order.items || []}
              columns={itemColumns}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </div>

          <div className="px-3.5 sm:px-4 py-3 bg-zinc-900/60 border-t border-sushi-border/80 flex items-center justify-between">
            <span className="text-xs sm:text-sm font-semibold text-sushi-text-muted">
              {t('ordersPage.modalTotalPayment')}:
            </span>
            <span className="text-lg sm:text-xl font-bold font-mono text-sushi-gold">
              {formatCurrency(order.totalAmount)}
            </span>
          </div>
        </div>

        {/* Lịch sử vòng đời đơn */}
        <OrderLifecycleTimeline
          histories={order.statusHistories}
          collapsible={isMobile}
        />
      </div>
    </ResponsiveModalDrawer>
  );
}
