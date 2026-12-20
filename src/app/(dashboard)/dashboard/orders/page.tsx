'use client';

import React, { useState, useMemo } from 'react';
import {
  AdminPageHeader,
  AdminDataPanel,
  AdminDateRangeChip,
  AdminFloatingButton,
  AdminSaveBar,
  Input,
  Tabs,
} from '@/components/ui';
import {
  ArrowsClockwise,
  MagnifyingGlass,
  Funnel,
  PhoneCall,
} from '@phosphor-icons/react';
import dayjs from 'dayjs';
import {
  useOrders,
  OrderTable,
  OrderStatus,
  OrderDateFilterDrawer,
  CreateStaffOrderModal,
} from '@/features/orders';
import { useTranslation } from '@/lib/i18n';

export default function OrdersPage() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<string>('ALL');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterDateRange, setFilterDateRange] = useState<{
    startDate?: string;
    endDate?: string;
  }>({});
  const [page, setPage] = useState<number>(1);
  const limit = 20;
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [isCreateStaffOrderModalOpen, setIsCreateStaffOrderModalOpen] = useState(false);

  const filterStatus = activeTab === 'ALL' ? undefined : (activeTab as OrderStatus);
  const hasDateFilter = Boolean(
    filterDateRange.startDate || filterDateRange.endDate,
  );

  const queryFilter = useMemo(
    () => ({
      status: filterStatus,
      startDate: filterDateRange.startDate,
      endDate: filterDateRange.endDate,
      page,
      limit,
    }),
    [filterStatus, filterDateRange, page, limit],
  );

  const { data: ordersPage, isLoading, refetch, isFetching } = useOrders(queryFilter);
  const orders = useMemo(() => ordersPage?.items ?? [], [ordersPage]);
  const totalOrders = ordersPage?.total ?? orders.length;

  const counts = useMemo(() => {
    const res: Record<string, number> = {
      ALL: activeTab === 'ALL' ? totalOrders : orders.length,
      PENDING: 0,
      CONFIRMED: 0,
      PREPARING: 0,
      READY_FOR_PICKUP: 0,
      DELIVERING: 0,
      COMPLETED: 0,
      CANCELLED: 0,
    };
    orders.forEach((o) => {
      if (res[o.status] !== undefined) {
        res[o.status]++;
      }
    });
    return res;
  }, [orders, activeTab, totalOrders]);

  const filteredOrders = useMemo(() => {
    if (!searchKeyword.trim()) return orders;
    const kw = searchKeyword.toLowerCase().trim();
    return orders.filter(
      (o) =>
        o.code.toLowerCase().includes(kw) ||
        o.customerName.toLowerCase().includes(kw) ||
        o.customerPhone.includes(kw),
    );
  }, [orders, searchKeyword]);

  const renderTabLabel = (label: string, count: number, isPending = false) => (
    <span className="inline-flex items-center gap-1.5 text-xs">
      {isPending && count > 0 && (
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
      )}
      <span>{label}</span>
      {count > 0 && (
        <span className="px-1.5 py-0.2 rounded bg-admin-surface border border-admin-border text-3xs font-mono text-admin-text-muted">
          {count}
        </span>
      )}
    </span>
  );

  const tabItems = [
    {
      key: 'ALL',
      label: renderTabLabel(t('ordersPage.tabAll'), counts.ALL),
    },
    {
      key: 'PENDING',
      label: renderTabLabel(t('ordersPage.tabPending'), counts.PENDING, true),
    },
    {
      key: 'CONFIRMED',
      label: renderTabLabel(t('ordersPage.tabConfirmed'), counts.CONFIRMED),
    },
    {
      key: 'PREPARING',
      label: renderTabLabel(t('ordersPage.tabPreparing'), counts.PREPARING),
    },
    {
      key: 'READY_FOR_PICKUP',
      label: renderTabLabel(t('ordersPage.tabReady'), counts.READY_FOR_PICKUP),
    },
    {
      key: 'DELIVERING',
      label: renderTabLabel(t('ordersPage.statusDelivering'), counts.DELIVERING),
    },
    {
      key: 'COMPLETED',
      label: renderTabLabel(t('ordersPage.tabCompleted'), counts.COMPLETED),
    },
    {
      key: 'CANCELLED',
      label: renderTabLabel(t('ordersPage.tabCancelled'), counts.CANCELLED),
    },
  ];

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title={t('ordersPage.title')}
        subtitle={t('ordersPage.subtitle')}
      />

      {hasDateFilter && (
        <AdminDateRangeChip
          label={t('ordersPage.filterDate')}
          startText={
            filterDateRange.startDate
              ? dayjs(filterDateRange.startDate).format('DD/MM/YYYY')
              : '...'
          }
          endText={
            filterDateRange.endDate
              ? dayjs(filterDateRange.endDate).format('DD/MM/YYYY')
              : '...'
          }
          clearTitle={t('ordersPage.clearDateFilter')}
          onClear={() => {
            setFilterDateRange({});
            setPage(1);
          }}
        />
      )}

      <AdminDataPanel
        toolbarClassName="pt-3 pb-0 space-y-2.5"
        toolbar={
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 flex-1">
                <div className="flex-1 sm:max-w-xs min-w-0">
                  <Input
                    placeholder={t('ordersPage.searchPlaceholder')}
                    prefix={
                      <MagnifyingGlass
                        size={15}
                        className="text-admin-text-dim mr-1 shrink-0"
                      />
                    }
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    allowClear
                    className="w-full h-9 rounded-lg text-xs"
                  />
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsFilterDrawerOpen(true)}
                    title={t('ordersPage.filterDate')}
                    aria-label={t('ordersPage.filterDate')}
                    className={`relative h-9 w-9 sm:w-auto sm:px-3 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
                      hasDateFilter
                        ? 'border-admin-primary/60 bg-admin-primary/10 text-white'
                        : 'border-admin-border bg-admin-surface text-admin-text-muted hover:text-white hover:bg-admin-card-hover'
                    }`}
                  >
                    <Funnel
                      size={15}
                      weight={hasDateFilter ? 'fill' : 'regular'}
                      className="shrink-0"
                    />
                    <span className="hidden sm:inline">
                      {t('ordersPage.filterDate')}
                    </span>
                    {hasDateFilter && (
                      <span className="w-1.5 h-1.5 rounded-full bg-admin-primary absolute top-1.5 right-1.5 sm:static" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => refetch()}
                    disabled={isFetching}
                    title={t('ordersPage.refresh')}
                    aria-label={t('ordersPage.refresh')}
                    className="h-9 w-9 sm:w-auto sm:px-3 rounded-lg border border-admin-border bg-admin-surface text-admin-text-muted hover:text-white hover:bg-admin-card-hover text-xs font-medium inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <ArrowsClockwise
                      size={15}
                      className={`shrink-0 ${isFetching ? 'animate-spin' : ''}`}
                    />
                    <span className="hidden sm:inline">
                      {t('ordersPage.refresh')}
                    </span>
                  </button>
                </div>
              </div>

              <div className="text-2xs font-mono text-admin-text-dim hidden sm:block">
                {searchKeyword.trim()
                  ? `${filteredOrders.length}/${orders.length}`
                  : totalOrders}{' '}
                {t('ordersPage.ordersUnit')}
              </div>
            </div>

            <Tabs
              activeKey={activeTab}
              onChange={(key) => {
                setActiveTab(key);
                setPage(1);
              }}
              items={tabItems}
              className="mb-0"
            />
          </>
        }
      >
        <div className="p-3 md:p-0">
          <OrderTable
            orders={filteredOrders}
            isLoading={isLoading}
            page={page}
            pageSize={limit}
            total={searchKeyword.trim() ? filteredOrders.length : totalOrders}
            onPageChange={setPage}
          />
        </div>
      </AdminDataPanel>

      <OrderDateFilterDrawer
        open={isFilterDrawerOpen}
        onClose={() => setIsFilterDrawerOpen(false)}
        startDate={filterDateRange.startDate}
        endDate={filterDateRange.endDate}
        onApply={(range) => {
          setFilterDateRange(range);
          setPage(1);
        }}
        onReset={() => {
          setFilterDateRange({});
          setPage(1);
        }}
      />

      <AdminFloatingButton
        onClick={() => setIsCreateStaffOrderModalOpen(true)}
        ariaLabel={t('ordersPage.createOrderBtn')}
      />

      <AdminSaveBar
        desktopOnly
        enableShortcut={false}
        onSave={() => setIsCreateStaffOrderModalOpen(true)}
        saveLabel={t('ordersPage.createOrderBtn')}
        icon={<PhoneCall size={15} weight="fill" />}
      />

      <CreateStaffOrderModal
        open={isCreateStaffOrderModalOpen}
        onCancel={() => setIsCreateStaffOrderModalOpen(false)}
      />
    </div>
  );
}
