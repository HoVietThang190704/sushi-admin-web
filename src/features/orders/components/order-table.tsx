'use client';

import React, { useState } from 'react';
import {
  Table,
  Button,
  Space,
  App,
  AdminMobileCardList,
  AdminCardItem,
  AdminCardActions,
  AdminEmptyState,
} from '@/components/ui';
import {
  Eye,
  Package,
  QrCode,
  Receipt,
  User,
  Phone,
  Clock,
} from '@phosphor-icons/react';
import { Order, OrderStatus } from '../types';
import { isBankTransferPayment } from '../utils/payment-method';
import { OrderStatusBadge } from './order-status-badge';
import { OrderPaymentBadge } from './order-payment-badge';
import { OrderDetailModal } from './order-detail-modal';
import { OrderQuickActionButtons } from './order-quick-action-buttons';
import {
  OrderCompleteConfirmModal,
  OrderPaymentConfirmModal,
} from './order-action-modals';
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
            className="font-mono font-bold text-admin-gold cursor-pointer hover:underline"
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
          <div className="font-semibold text-admin-text">
            {record.customerName}
          </div>
          <div className="text-xs text-admin-text-muted font-mono">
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
        <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-admin-surface border border-admin-border text-admin-text-muted">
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
        <span className="font-bold font-mono text-admin-text">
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
        const isTransfer = isBankTransferPayment(record.paymentMethod);

        return (
          <div className="flex items-center gap-1.5 flex-wrap">
            <OrderPaymentBadge status={paymentStatus} />
            <span
              className={`px-1.5 py-0.5 rounded text-3xs font-semibold border ${isTransfer
                ? 'bg-admin-gold/15 text-admin-gold border-admin-gold/30'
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
        <span className="text-xs font-mono text-admin-text-muted">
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

          <AdminCardActions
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
      <AdminMobileCardList
        items={orders}
        pageSize={10}
        loading={isLoading}
        emptyState={
          <AdminEmptyState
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
            <AdminCardItem className="cursor-pointer hover:border-admin-gold/50 transition-all active:scale-[0.99] border-admin-border/90">
              <div onClick={() => setSelectedOrder(order)} className="space-y-2.5">
                {/* Hàng 1: Mã đơn, Nguồn & Trạng thái đơn hàng */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Receipt size={15} className="text-admin-gold shrink-0" />
                    <span className="font-mono font-bold text-admin-gold text-sm truncate">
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
                    <User size={15} className="text-admin-text-muted shrink-0" />
                    <span className="font-semibold text-admin-text truncate">
                      {order.customerName}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 text-admin-text-muted font-mono">
                    <Phone size={14} className="text-admin-text-muted shrink-0" />
                    <a
                      href={`tel:${order.customerPhone}`}
                      onClick={(e) => e.stopPropagation()}
                      className="text-admin-gold hover:underline"
                    >
                      {order.customerPhone}
                    </a>
                  </div>
                </div>

                {/* Hàng 3: Chi tiết món, Hình thức & Trạng thái thanh toán, Tổng tiền */}
                <div className="flex items-center justify-between gap-2 text-xs pt-1.5 border-t border-admin-border/40">
                  <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                    <div className="flex items-center gap-1 text-admin-text-muted shrink-0 mr-0.5">
                      <Package size={15} className="shrink-0" />
                      <span className="font-medium text-admin-text">
                        {itemsCount} {t('common.itemsCount')}
                      </span>
                    </div>
                    {isBankTransferPayment(order.paymentMethod) ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-admin-gold/15 text-admin-gold border border-admin-gold/30 shrink-0 leading-normal">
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
                    <span className="font-bold text-sm text-admin-text font-mono">
                      {formatCurrency(order.totalAmount)}
                    </span>
                  </div>
                </div>

                {/* Hàng 4: Thời gian tạo đơn */}
                <div className="flex items-center gap-1.5 text-xs font-mono text-admin-text-muted">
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
              <div className="mt-3 pt-2.5 border-t border-admin-border/60 flex items-center justify-between gap-2">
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
            </AdminCardItem>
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
              <AdminEmptyState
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

      <OrderPaymentConfirmModal
        order={paymentConfirmOrder}
        loading={updatePaymentMutation.isPending}
        onClose={() => setPaymentConfirmOrder(null)}
        onConfirm={handleQuickPaymentConfirm}
      />

      <OrderCompleteConfirmModal
        order={completingOrder}
        loading={updateStatusMutation.isPending}
        onClose={() => setCompletingOrder(null)}
        onConfirm={async (order) => {
          await handleQuickStatusChange(order, 'COMPLETED');
        }}
      />

      <OrderDetailModal
        order={selectedOrder}
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
      />
    </>
  );
}
