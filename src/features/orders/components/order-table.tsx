'use client';

import React, { useState } from 'react';
import {
  Table,
  Button,
  Space,
  Tooltip,
  App,
  ResponsiveModalDrawer,
  SushiModalFooter,
  SushiMobileCardList,
  SushiCardItem,
  SushiCardActions,
  SushiEmptyState,
} from '@/components/ui';
import {
  Eye,
  CookingPot,
  Package,
  CheckCircle,
  Receipt,
  User,
  Phone,
  Clock,
  CreditCard,
  QrCode,
} from '@phosphor-icons/react';
import { Order, OrderStatus } from '../types';
import { OrderStatusBadge } from './order-status-badge';
import { OrderPaymentBadge } from './order-payment-badge';
import { OrderDetailModal } from './order-detail-modal';
import { useUpdateOrderStatus, useUpdatePaymentStatus } from '../hooks/use-orders';
import { useFormatCurrency } from '@/lib/hooks/use-format-currency';
import { useTranslation } from '@/lib/i18n';

export interface OrderTableProps {
  orders: Order[];
  isLoading: boolean;
  page?: number;
  pageSize?: number;
  total?: number;
  onPageChange?: (page: number) => void;
}

function isTransferUnpaidOrder(order: Order): boolean {
  const isTransfer =
    order.paymentMethod?.toUpperCase() === 'VIETQR' ||
    order.paymentMethod?.toUpperCase() === 'BANK_TRANSFER';
  return isTransfer && order.paymentStatus !== 'PAID';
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

function OrderQuickActionButtons({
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

export function OrderTable({
  orders,
  isLoading,
  page = 1,
  pageSize = 20,
  total,
  onPageChange,
}: OrderTableProps) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { formatCurrency } = useFormatCurrency();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [paymentConfirmOrder, setPaymentConfirmOrder] = useState<Order | null>(null);
  const [completingOrder, setCompletingOrder] = useState<Order | null>(null);

  const updateStatusMutation = useUpdateOrderStatus();
  const updatePaymentMutation = useUpdatePaymentStatus();

  const handleQuickPaymentConfirm = async (
    order: Order,
    e?: React.MouseEvent,
  ) => {
    e?.stopPropagation();
    try {
      await updatePaymentMutation.mutateAsync({
        orderId: order.id,
        input: { paymentStatus: 'PAID' },
      });
      message.success(`Đơn ${order.code} đã xác nhận thanh toán thành công!`);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Xác nhận thanh toán thất bại';
      message.error(msg);
    }
  };

  const handleQuickStatusChange = async (
    order: Order,
    toStatus: OrderStatus,
    e?: React.MouseEvent,
  ) => {
    e?.stopPropagation();
    try {
      await updateStatusMutation.mutateAsync({
        orderId: order.id,
        input: { status: toStatus },
      });
      message.success(`Đơn ${order.code} đã chuyển sang "${toStatus}"`);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Cập nhật trạng thái thất bại';
      message.error(msg);
    }
  };

  const columns = [
    {
      title: t('ordersPage.colOrderCode'),
      dataIndex: 'code',
      key: 'code',
      render: (code: string, record: Order) => (
        <div className="flex flex-col gap-1 items-start">
          <span
            className="font-mono font-bold text-sushi-gold cursor-pointer hover:underline"
            onClick={() => setSelectedOrder(record)}
          >
            {code}
          </span>
          {record.source === 'STAFF' ? (
            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-3xs font-semibold bg-purple-500/15 text-purple-400 border border-purple-500/30">
              {t('ordersPage.sourceStaff')}
            </span>
          ) : (
            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-3xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
              {t('ordersPage.sourceWebsite')}
            </span>
          )}
        </div>
      ),
    },
    {
      title: t('ordersPage.colCustomer'),
      key: 'customer',
      render: (_: unknown, record: Order) => (
        <div>
          <div className="font-semibold text-sushi-text">
            {record.customerName}
          </div>
          <div className="text-xs text-sushi-text-muted font-mono">
            {record.customerPhone}
          </div>
        </div>
      ),
    },
    {
      title: t('ordersPage.colItemsCount'),
      key: 'itemsCount',
      align: 'center' as const,
      render: (_: unknown, record: Order) => (
        <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-sushi-surface border border-sushi-border text-sushi-text-muted">
          {record.items?.reduce((sum, item) => sum + item.quantity, 0) ||
            record.items?.length ||
            0}{' '}
          {t('common.itemsCount')}
        </span>
      ),
    },
    {
      title: t('ordersPage.colTotalAmount'),
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      align: 'right' as const,
      render: (amount: number) => (
        <span className="font-bold font-mono text-sushi-text">
          {formatCurrency(amount)}
        </span>
      ),
    },
    {
      title: t('ordersPage.colStatus'),
      dataIndex: 'status',
      key: 'status',
      render: (status: OrderStatus) => <OrderStatusBadge status={status} />,
    },
    {
      title: t('ordersPage.colPayment'),
      dataIndex: 'paymentStatus',
      key: 'paymentStatus',
      render: (paymentStatus: Order['paymentStatus'], record: Order) => {
        const isTransfer =
          record.paymentMethod?.toUpperCase() === 'VIETQR' ||
          record.paymentMethod?.toUpperCase() === 'BANK_TRANSFER';

        return (
          <div className="flex items-center gap-1.5 flex-wrap">
            <OrderPaymentBadge status={paymentStatus} />
            <span
              className={`px-1.5 py-0.5 rounded text-3xs font-semibold border ${
                isTransfer
                  ? 'bg-sushi-gold/15 text-sushi-gold border-sushi-gold/30'
                  : 'bg-zinc-800 text-zinc-400 border-zinc-700/60'
              }`}
            >
              {isTransfer ? 'QR' : 'COD'}
            </span>
          </div>
        );
      },
    },
    {
      title: t('ordersPage.colTime'),
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => (
        <span className="text-xs font-mono text-sushi-text-muted">
          {new Date(date).toLocaleTimeString('vi-VN', {
            hour: '2-digit',
            minute: '2-digit',
          })}
          {' - '}
          {new Date(date).toLocaleDateString('vi-VN')}
        </span>
      ),
    },
    {
      title: t('ordersPage.colActions'),
      key: 'actions',
      align: 'right' as const,
      render: (_: unknown, record: Order) => (
        <Space onClick={(e) => e.stopPropagation()} size="small">
          <OrderQuickActionButtons
            order={record}
            isUpdating={updateStatusMutation.isPending}
            withTooltip
            onConfirmPaymentPrompt={setPaymentConfirmOrder}
            onQuickStatusChange={handleQuickStatusChange}
            onCompletePrompt={setCompletingOrder}
          />

          <SushiCardActions
            size="md"
            showTooltip
            onView={() => setSelectedOrder(record)}
            viewLabel={t('ordersPage.actionDetail')}
          />
        </Space>
      ),
    },
  ];

  return (
    <>
      {/* 1. Giao diện Mobile Card List (< md) */}
      <SushiMobileCardList
        items={orders}
        pageSize={10}
        loading={isLoading}
        emptyState={
          <SushiEmptyState
            isCard
            icon={<Receipt size={26} />}
            title={t('ordersPage.emptyOrders')}
            description={t('ordersPage.emptyOrdersDesc')}
          />
        }
        renderItem={(order) => {
          const itemsCount =
            order.items?.reduce((sum, item) => sum + item.quantity, 0) ||
            order.items?.length ||
            0;

          return (
            <SushiCardItem className="cursor-pointer hover:border-sushi-gold/50 transition-all active:scale-[0.99] border-sushi-border/90">
              <div onClick={() => setSelectedOrder(order)} className="space-y-2.5">
                {/* Hàng 1: Mã đơn, Nguồn & Trạng thái đơn hàng */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Receipt size={15} className="text-sushi-gold shrink-0" />
                    <span className="font-mono font-bold text-sushi-gold text-sm truncate">
                      {order.code || 'ORD'}
                    </span>
                    {order.source === 'STAFF' ? (
                      <span className="px-1.5 py-0.5 rounded text-2xs font-semibold bg-purple-500/15 text-purple-400 border border-purple-500/30 shrink-0">
                        {t('ordersPage.sourceStaff')}
                      </span>
                    ) : (
                      <span className="px-1.5 py-0.5 rounded text-2xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 shrink-0">
                        {t('ordersPage.sourceWebsite')}
                      </span>
                    )}
                  </div>
                  <div className="shrink-0 flex items-center justify-end">
                    <OrderStatusBadge status={order.status} />
                  </div>
                </div>

                {/* Hàng 2: Tên khách hàng & Số điện thoại */}
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <User size={15} className="text-sushi-text-muted shrink-0" />
                    <span className="font-semibold text-sushi-text truncate">
                      {order.customerName}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 text-sushi-text-muted font-mono">
                    <Phone size={14} className="text-sushi-text-muted shrink-0" />
                    <a
                      href={`tel:${order.customerPhone}`}
                      onClick={(e) => e.stopPropagation()}
                      className="text-sushi-gold hover:underline"
                    >
                      {order.customerPhone}
                    </a>
                  </div>
                </div>

                {/* Hàng 3: Chi tiết món, Hình thức & Trạng thái thanh toán, Tổng tiền */}
                <div className="flex items-center justify-between gap-2 text-xs pt-1.5 border-t border-sushi-border/40">
                  <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                    <div className="flex items-center gap-1 text-sushi-text-muted shrink-0 mr-0.5">
                      <Package size={15} className="shrink-0" />
                      <span className="font-medium text-sushi-text">
                        {itemsCount} {t('common.itemsCount')}
                      </span>
                    </div>
                    {order.paymentMethod?.toUpperCase() === 'VIETQR' ||
                    order.paymentMethod?.toUpperCase() === 'BANK_TRANSFER' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-sushi-gold/15 text-sushi-gold border border-sushi-gold/30 shrink-0 leading-normal">
                        <QrCode size={12} className="shrink-0" />
                        <span>QR</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-zinc-800 text-zinc-300 border border-zinc-700/60 shrink-0 leading-normal">
                        COD
                      </span>
                    )}
                    <OrderPaymentBadge status={order.paymentStatus} />
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-bold text-sm text-sushi-text font-mono">
                      {formatCurrency(order.totalAmount)}
                    </span>
                  </div>
                </div>

                {/* Hàng 4: Thời gian tạo đơn */}
                <div className="flex items-center gap-1.5 text-xs font-mono text-sushi-text-muted">
                  <Clock size={15} className="shrink-0" />
                  <span>
                    {new Date(order.createdAt).toLocaleTimeString('vi-VN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}{' '}
                    - {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                  </span>
                </div>
              </div>

              {/* Hàng 5: Nút thao tác nhanh */}
              <div className="mt-3 pt-2.5 border-t border-sushi-border/60 flex items-center justify-between gap-2">
                <Button
                  size="small"
                  icon={<Eye size={15} />}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedOrder(order);
                  }}
                  className="text-xs rounded-lg"
                >
                  {t('ordersPage.actionDetail')}
                </Button>

                <div
                  className="flex items-center gap-1.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <OrderQuickActionButtons
                    order={order}
                    isUpdating={updateStatusMutation.isPending}
                    onConfirmPaymentPrompt={setPaymentConfirmOrder}
                    onQuickStatusChange={handleQuickStatusChange}
                    onCompletePrompt={setCompletingOrder}
                  />
                </div>
              </div>
            </SushiCardItem>
          );
        }}
      />

      {/* 2. Giao diện Desktop Table (>= md) */}
      <div className="hidden md:block">
        <Table
          dataSource={orders}
          columns={columns}
          rowKey="id"
          loading={isLoading}
          scroll={{ x: 'max-content' }}
          onRow={(record) => ({
            onClick: () => setSelectedOrder(record),
            className: 'cursor-pointer transition-colors',
          })}
          locale={{
            emptyText: (
              <SushiEmptyState
                icon={<Receipt size={26} />}
                title={t('ordersPage.emptyOrders')}
                description={t('ordersPage.emptyOrdersDesc')}
              />
            ),
          }}
          pagination={
            onPageChange
              ? {
                  current: page,
                  pageSize,
                  total: total ?? orders.length,
                  onChange: onPageChange,
                  showSizeChanger: false,
                }
              : {
                  pageSize: 15,
                  showSizeChanger: false,
                }
          }
        />
      </div>

      {/* Modal / Bottom Sheet Xác nhận đã nhận tiền chuyển khoản */}
      <ResponsiveModalDrawer
        open={Boolean(paymentConfirmOrder)}
        onClose={() => setPaymentConfirmOrder(null)}
        destroyOnHidden
        title="Xác Nhận Đã Nhận Tiền"
        width={460}
        footer={
          <SushiModalFooter
            onCancel={() => setPaymentConfirmOrder(null)}
            cancelText={t('common.cancel')}
            submitText="Đã nhận tiền"
            submitIcon={<CheckCircle size={16} weight="bold" />}
            loading={updatePaymentMutation.isPending}
            onSubmit={async () => {
              if (paymentConfirmOrder) {
                await handleQuickPaymentConfirm(paymentConfirmOrder);
                setPaymentConfirmOrder(null);
              }
            }}
          />
        }
      >
        {paymentConfirmOrder && (
          <div className="py-1 space-y-4">
            <div className="p-4 rounded-xl bg-sushi-surface/60 border border-sushi-border/80 space-y-2.5">
              <div className="flex items-center justify-between pb-2.5 border-b border-sushi-border/60">
                <span className="text-2xs uppercase tracking-wider font-semibold text-sushi-text-muted">
                  Mã đơn hàng:
                </span>
                <span className="font-mono font-bold text-sushi-gold text-sm">
                  {paymentConfirmOrder.code}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-sushi-text-muted">Khách hàng:</span>
                <span className="font-semibold text-sushi-text">
                  {paymentConfirmOrder.customerName} ({paymentConfirmOrder.customerPhone})
                </span>
              </div>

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
                  {formatCurrency(paymentConfirmOrder.totalAmount)}
                </span>
              </div>
            </div>
          </div>
        )}
      </ResponsiveModalDrawer>

      {/* Modal / Bottom Sheet Xác nhận hoàn tất đơn hàng (Giao khách) */}
      <ResponsiveModalDrawer
        open={Boolean(completingOrder)}
        onClose={() => setCompletingOrder(null)}
        destroyOnHidden
        title="Xác Nhận Hoàn Tất Đơn Hàng"
        width={460}
        footer={
          <SushiModalFooter
            onCancel={() => setCompletingOrder(null)}
            cancelText={t('common.cancel')}
            submitText="Xác nhận đã giao"
            submitIcon={<CheckCircle size={16} weight="bold" />}
            loading={updateStatusMutation.isPending}
            onSubmit={async () => {
              if (completingOrder) {
                await handleQuickStatusChange(completingOrder, 'COMPLETED');
                setCompletingOrder(null);
              }
            }}
          />
        }
      >
        {completingOrder && (
          <div className="py-1 space-y-4">
            <div className="p-4 rounded-xl bg-sushi-surface/60 border border-sushi-border/80 space-y-2.5">
              <div className="flex items-center justify-between pb-2.5 border-b border-sushi-border/60">
                <span className="text-2xs uppercase tracking-wider font-semibold text-sushi-text-muted">
                  Mã đơn hàng:
                </span>
                <span className="font-mono font-bold text-sushi-gold text-sm">
                  {completingOrder.code}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-sushi-text-muted">Khách hàng:</span>
                <span className="font-semibold text-sushi-text">
                  {completingOrder.customerName} ({completingOrder.customerPhone})
                </span>
              </div>

              {completingOrder.address && (
                <div className="flex items-start justify-between text-xs gap-3">
                  <span className="text-sushi-text-muted shrink-0">Địa chỉ:</span>
                  <span className="font-medium text-sushi-text text-right leading-relaxed">
                    {completingOrder.address}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between text-xs">
                <span className="text-sushi-text-muted">Hình thức:</span>
                <span className="font-semibold text-sushi-text">
                  {completingOrder.paymentMethod === 'VIETQR' ||
                  completingOrder.paymentMethod === 'BANK_TRANSFER'
                    ? 'Chuyển khoản QR'
                    : 'Tiền mặt khi nhận hàng (COD)'}
                </span>
              </div>

              <div className="pt-2 border-t border-sushi-border/60 flex items-center justify-between">
                <span className="text-xs font-medium text-sushi-text-muted">
                  Trạng thái thanh toán:
                </span>
                {completingOrder.paymentStatus === 'PAID' ? (
                  <span className="px-2 py-0.5 rounded text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    Đã thanh toán ({formatCurrency(completingOrder.totalAmount)})
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                    Thu tiền mặt COD: {formatCurrency(completingOrder.totalAmount)}
                  </span>
                )}
              </div>
            </div>

            <p className="text-xs text-sushi-text-muted leading-relaxed px-1">
              Bạn có chắc chắn muốn xác nhận đã bàn giao thành công toàn bộ món ăn của đơn hàng này cho khách không?
            </p>
          </div>
        )}
      </ResponsiveModalDrawer>

      <OrderDetailModal
        order={selectedOrder}
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
      />
    </>
  );
}
