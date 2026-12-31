'use client';

import React, { useMemo, useState } from 'react';
import {
  App,
  Spin,
  AdminEmptyState,
  AdminSearchInput,
  ArrowsClockwise,
  CheckCircle,
  Package,
  Truck,
} from '@/components/ui';
import {
  useOrders,
  useUpdateOrderStatus,
  OrderDetailModal,
  type Order,
  type OrderStatus,
} from '@/features/orders';
import { useTranslation } from '@/lib/i18n';
import { DeliveryStatsBar } from './delivery-stats-bar';
import { DeliveryOrderCard } from './delivery-order-card';

type DeliveryTabKey = 'READY_FOR_PICKUP' | 'DELIVERING' | 'COMPLETED';

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function ShipperDeliveriesView() {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const [activeTab, setActiveTab] = useState<DeliveryTabKey>('READY_FOR_PICKUP');
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const today = useMemo(() => getTodayDateString(), []);

  const { data: ordersData, isLoading, isFetching, refetch } = useOrders({
    startDate: today,
    endDate: today,
    limit: 100,
  });

  const updateStatusMutation = useUpdateOrderStatus();

  const allOrders = useMemo(() => ordersData?.items ?? [], [ordersData]);

  const readyOrders = useMemo(
    () => allOrders.filter((o) => o.status === 'READY_FOR_PICKUP'),
    [allOrders],
  );

  const deliveringOrders = useMemo(
    () => allOrders.filter((o) => o.status === 'DELIVERING'),
    [allOrders],
  );

  const completedOrders = useMemo(
    () => allOrders.filter((o) => o.status === 'COMPLETED'),
    [allOrders],
  );

  const codHoldingAmount = useMemo(
    () =>
      completedOrders
        .filter((o) =>
          ['CASH', 'COD'].includes(o.paymentMethod?.toUpperCase() || ''),
        )
        .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0),
    [completedOrders],
  );

  const visibleOrders = useMemo(() => {
    const base =
      activeTab === 'READY_FOR_PICKUP'
        ? readyOrders
        : activeTab === 'DELIVERING'
          ? deliveringOrders
          : completedOrders;

    const keyword = search.trim().toLowerCase();
    if (!keyword) return base;

    return base.filter((o) => {
      const target = [o.code, o.customerName, o.customerPhone, o.address, o.ward, o.district]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return target.includes(keyword);
    });
  }, [activeTab, completedOrders, deliveringOrders, readyOrders, search]);

  const handleStatusChange = async (order: Order, nextStatus: OrderStatus) => {
    try {
      setUpdatingOrderId(order.id);
      await updateStatusMutation.mutateAsync({
        orderId: order.id,
        input: { status: nextStatus },
      });
      message.success(
        nextStatus === 'DELIVERING'
          ? `${t('deliveriesPage.toastAccepted')} ${order.code}`
          : `${t('deliveriesPage.toastCompleted')} ${order.code}`,
      );
      if (nextStatus === 'DELIVERING') {
        setActiveTab('DELIVERING');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t('deliveriesPage.toastUpdateFailed');
      message.error(msg);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const tabs: Array<{
    key: DeliveryTabKey;
    label: string;
    count: number;
    icon: React.ReactNode;
  }> = [
    {
      key: 'READY_FOR_PICKUP',
      label: t('deliveriesPage.tabReady'),
      count: readyOrders.length,
      icon: <Package size={13} className="hidden xs:inline shrink-0" />,
    },
    {
      key: 'DELIVERING',
      label: t('deliveriesPage.tabDelivering'),
      count: deliveringOrders.length,
      icon: <Truck size={13} className="hidden xs:inline shrink-0" />,
    },
    {
      key: 'COMPLETED',
      label: t('deliveriesPage.tabCompleted'),
      count: completedOrders.length,
      icon: <CheckCircle size={13} className="hidden xs:inline shrink-0" />,
    },
  ];

  return (
    <div className="space-y-3 max-w-3xl mx-auto pb-8">
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-admin-border/70">
        <div className="min-w-0">
          <h1 className="text-base sm:text-xl font-bold text-admin-text tracking-tight truncate">
            {t('deliveriesPage.title')}
          </h1>
          <p className="hidden sm:block text-xs text-admin-text-muted mt-0.5">
            {t('deliveriesPage.subtitle')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="h-8 px-2.5 sm:px-3 rounded-lg border border-admin-border bg-admin-card text-admin-text-muted hover:text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
        >
          <ArrowsClockwise size={14} className={isFetching ? 'animate-spin' : ''} />
          <span>{t('deliveriesPage.refreshBtn')}</span>
        </button>
      </div>

      <DeliveryStatsBar
        readyCount={readyOrders.length}
        deliveringCount={deliveringOrders.length}
        completedCount={completedOrders.length}
        codHoldingAmount={codHoldingAmount}
      />

      {/* 3-Tab Segmented Switcher */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-admin-card border border-admin-border">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`h-9 px-1.5 rounded-lg text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-admin-surface text-white border border-admin-border shadow-xs'
                  : 'text-admin-text-dim hover:text-admin-text'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-3xs font-mono leading-none ${
                  isActive
                    ? 'bg-admin-primary/20 text-admin-primary'
                    : 'bg-admin-bg text-admin-text-dim'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      <AdminSearchInput
        placeholder={t('deliveriesPage.searchPlaceholder')}
        value={search}
        onChange={setSearch}
      />

      {isLoading ? (
        <div className="py-16 flex justify-center">
          <Spin />
        </div>
      ) : visibleOrders.length === 0 ? (
        <div className="rounded-xl border border-admin-border bg-admin-card p-6">
          <AdminEmptyState
            icon={<Truck size={24} />}
            title={
              activeTab === 'READY_FOR_PICKUP'
                ? t('deliveriesPage.emptyReadyTitle')
                : activeTab === 'DELIVERING'
                  ? t('deliveriesPage.emptyDeliveringTitle')
                  : t('deliveriesPage.emptyCompletedTitle')
            }
            description={t('deliveriesPage.emptyDesc')}
          />
        </div>
      ) : (
        <div className="space-y-3">
          {visibleOrders.map((order) => (
            <DeliveryOrderCard
              key={order.id}
              order={order}
              isUpdating={updatingOrderId === order.id}
              onAcceptDelivery={(ord) => void handleStatusChange(ord, 'DELIVERING')}
              onCompleteDelivery={(ord) => void handleStatusChange(ord, 'COMPLETED')}
              onViewDetail={setSelectedOrder}
            />
          ))}
        </div>
      )}

      <OrderDetailModal
        order={selectedOrder}
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
      />
    </div>
  );
}
