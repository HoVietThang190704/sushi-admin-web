'use client';

import React, { useState, useMemo } from 'react';
import {
  Table,
  Button,
  SushiPageHeader,
  SushiMobileCardList,
  SushiCardItem,
  SushiEmptyState,
  ResponsiveModalDrawer,
  Input,
  Select,
  Space,
  Tag,
  Tabs,
  App,
  Spin,
  Eye,
  LockSimple,
  LockSimpleOpen,
  Users,
  MagnifyingGlass,
  MapPin,
  Receipt,
  User,
  EnvelopeSimple,
} from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import { useFormatCurrency } from '@/lib/hooks/use-format-currency';
import {
  useCustomersList,
  useCustomerDetail,
  useCustomerOrders,
  useSetCustomerStatus,
} from '../hooks/use-customers';
import {
  CustomerAddressItem,
  CustomerItem,
  CustomerOrderHistoryItem,
} from '../types';
import { OrderStatusBadge } from '@/features/orders/components/order-status-badge';
import { OrderPaymentBadge } from '@/features/orders/components/order-payment-badge';
import { OrderDetailModal } from '@/features/orders/components/order-detail-modal';
import { Order } from '@/features/orders/types';

export function CustomerManagementView() {
  const { message, modal } = App.useApp();
  const { t } = useTranslation();
  const { formatCurrency } = useFormatCurrency();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<boolean | undefined>(
    undefined,
  );
  const [page, setPage] = useState(1);
  const limit = 20;

  const [selectedCustomer, setSelectedCustomer] =
    useState<CustomerItem | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const { data: customersData, isLoading } = useCustomersList({
    search: search.trim() || undefined,
    isActive: statusFilter,
    page,
    limit,
  });

  const customersList = customersData?.items || [];
  const totalItems = customersData?.total || 0;

  const activeCustomerId = detailModalOpen ? selectedCustomer?.id || null : null;
  const { data: customerDetail, isLoading: isLoadingDetail } =
    useCustomerDetail(activeCustomerId);
  const { data: customerOrders = [], isLoading: isLoadingOrders } =
    useCustomerOrders(activeCustomerId);

  const statusMutation = useSetCustomerStatus();

  const handleOpenDetail = (customer: CustomerItem) => {
    setSelectedCustomer(customer);
    setDetailModalOpen(true);
  };

  const handleCloseDetail = () => {
    setDetailModalOpen(false);
  };

  const handleToggleStatus = (customer: CustomerItem) => {
    const nextActive = !customer.isActive;
    modal.confirm({
      title: nextActive
        ? t('customersPage.unlockConfirmTitle')
        : t('customersPage.lockConfirmTitle'),
      content: nextActive
        ? t('customersPage.unlockConfirmDesc')
        : t('customersPage.lockConfirmDesc'),
      okText: nextActive
        ? t('customersPage.unlockBtn')
        : t('customersPage.lockBtn'),
      okType: nextActive ? 'primary' : 'danger',
      cancelText: t('common.cancel'),
      onOk: async () => {
        try {
          const updated = await statusMutation.mutateAsync({
            id: customer.id,
            isActive: nextActive,
          });
          if (selectedCustomer?.id === customer.id) {
            setSelectedCustomer((prev) =>
              prev ? { ...prev, isActive: updated?.isActive ?? nextActive } : null,
            );
          }
          message.success(
            nextActive
              ? t('customersPage.unlockSuccess')
              : t('customersPage.lockSuccess'),
          );
        } catch (err: unknown) {
          const msg =
            err instanceof Error ? err.message : 'Thao tác không thành công';
          message.error(msg);
        }
      },
    });
  };

  const orderSummary = useMemo(() => {
    const totalCount = customerOrders.length;
    const completedSpent = customerOrders
      .filter((o) => o.status === 'COMPLETED')
      .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
    return { totalCount, completedSpent };
  }, [customerOrders]);

  const columns = [
    {
      title: t('customersPage.colName'),
      key: 'fullName',
      render: (_: unknown, record: CustomerItem) => (
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-sushi-surface border border-sushi-border flex items-center justify-center text-sushi-gold shrink-0">
            <User size={15} weight="duotone" />
          </div>
          <div className="min-w-0">
            <div className="font-semibold text-sushi-text text-sm truncate">
              {record.fullName}
            </div>
            {record.lastLoginAt && (
              <div className="text-3xs text-sushi-text-dim font-mono">
                {t('customersPage.lastLoginLabel')}:{' '}
                {new Date(record.lastLoginAt).toLocaleDateString('vi-VN')}
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      title: t('customersPage.colEmail'),
      dataIndex: 'email',
      key: 'email',
      render: (email: string) => (
        <span className="text-xs text-sushi-text font-mono">{email}</span>
      ),
    },
    {
      title: t('customersPage.colPhone'),
      dataIndex: 'phone',
      key: 'phone',
      width: 150,
      render: (phone: string | null | undefined) =>
        phone ? (
          <span className="text-xs text-sushi-text font-mono">{phone}</span>
        ) : (
          <span className="text-xs text-sushi-text-dim italic">
            {t('customersPage.noPhone')}
          </span>
        ),
    },
    {
      title: t('customersPage.colStatus'),
      dataIndex: 'isActive',
      key: 'isActive',
      width: 140,
      render: (isActive: boolean) => (
        <Tag
          color={isActive ? 'success' : 'error'}
          className="font-medium text-2xs mr-0"
        >
          {isActive
            ? t('customersPage.statusActive')
            : t('customersPage.statusLocked')}
        </Tag>
      ),
    },
    {
      title: t('customersPage.colCreatedAt'),
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
      render: (dateStr: string) => (
        <span className="text-2xs text-sushi-text-dim font-mono">
          {dateStr ? new Date(dateStr).toLocaleString('vi-VN') : '—'}
        </span>
      ),
    },
    {
      title: t('customersPage.colActions'),
      key: 'actions',
      width: 170,
      render: (_: unknown, record: CustomerItem) => (
        <Space size="small">
          <Button
            type="text"
            size="small"
            icon={<Eye size={15} />}
            onClick={() => handleOpenDetail(record)}
            className="text-sushi-gold hover:text-amber-300 text-xs font-medium"
          >
            {t('customersPage.viewDetailBtn')}
          </Button>
          <Button
            type="text"
            size="small"
            icon={
              record.isActive ? (
                <LockSimple size={15} />
              ) : (
                <LockSimpleOpen size={15} />
              )
            }
            onClick={() => handleToggleStatus(record)}
            title={
              record.isActive
                ? t('customersPage.lockBtn')
                : t('customersPage.unlockBtn')
            }
            className={
              record.isActive
                ? 'text-rose-400 hover:text-rose-300'
                : 'text-emerald-400 hover:text-emerald-300'
            }
          />
        </Space>
      ),
    },
  ];

  const displayCustomer = customerDetail || selectedCustomer;
  const addresses: CustomerAddressItem[] = customerDetail?.addresses || [];

  return (
    <div className="space-y-4">
      <div className="pb-3 border-b border-sushi-border">
        <SushiPageHeader
          title={t('customersPage.title')}
          subtitle={t('customersPage.subtitle')}
        />
      </div>

      {/* Filter Bar + Customers Table / Mobile Card List */}
      <div className="rounded-xl bg-sushi-card border border-sushi-border overflow-hidden">
        <div className="p-3 sm:px-4 border-b border-sushi-border">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            <Input
              prefix={
                <MagnifyingGlass size={15} className="text-sushi-text-dim" />
              }
              placeholder={t('customersPage.searchPlaceholder')}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              allowClear
              className="h-9 rounded-lg text-xs sm:col-span-2 lg:col-span-2"
            />

            <Select
              placeholder={t('customersPage.filterStatus')}
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                setPage(1);
              }}
              allowClear
              className="w-full h-9 text-xs"
              options={[
                { label: t('customersPage.statusActive'), value: true },
                { label: t('customersPage.statusLocked'), value: false },
              ]}
            />
          </div>
        </div>

        {/* Mobile View */}
        <div className="p-3 block lg:hidden">
          <SushiMobileCardList
            items={customersList}
            pageSize={10}
            loading={isLoading}
            emptyState={
              <SushiEmptyState
                icon={<Users size={22} />}
                title={t('customersPage.emptyTitle')}
                description={t('customersPage.emptyDesc')}
              />
            }
            renderItem={(item: CustomerItem) => (
              <SushiCardItem key={item.id}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <Tag
                        color={item.isActive ? 'green' : 'error'}
                        className="text-3xs m-0"
                      >
                        {item.isActive
                          ? t('customersPage.statusActive')
                          : t('customersPage.statusLocked')}
                      </Tag>
                    </div>
                    <h4 className="text-sm font-semibold text-sushi-text mt-1.5 truncate">
                      {item.fullName}
                    </h4>
                    <p className="text-xs text-sushi-text-muted mt-0.5 font-mono truncate">
                      {item.email}
                    </p>
                    <p className="text-2xs text-sushi-text-dim mt-0.5 font-mono">
                      📞 {item.phone || t('customersPage.noPhone')}
                    </p>
                  </div>

                  <div className="flex items-center space-x-1 shrink-0">
                    <Button
                      type="text"
                      size="small"
                      icon={<Eye size={15} />}
                      onClick={() => handleOpenDetail(item)}
                      className="text-sushi-gold"
                    >
                      {t('customersPage.viewDetailBtn')}
                    </Button>
                    <Button
                      type="text"
                      size="small"
                      icon={
                        item.isActive ? (
                          <LockSimple size={15} />
                        ) : (
                          <LockSimpleOpen size={15} />
                        )
                      }
                      onClick={() => handleToggleStatus(item)}
                      className={
                        item.isActive ? 'text-rose-400' : 'text-emerald-400'
                      }
                    />
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-sushi-border/60 flex items-center justify-between text-2xs">
                  <span className="text-sushi-text-muted">
                    {t('customersPage.registeredAtLabel')}:
                  </span>
                  <span className="text-sushi-text-dim font-mono">
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleDateString('vi-VN')
                      : '—'}
                  </span>
                </div>
              </SushiCardItem>
            )}
          />
        </div>

        {/* Desktop Table View */}
        <div className="hidden lg:block">
          <Table
            columns={columns}
            dataSource={customersList}
            rowKey="id"
            loading={isLoading}
            locale={{
              emptyText: (
                <SushiEmptyState
                  icon={<Users size={22} />}
                  title={t('customersPage.emptyTitle')}
                  description={t('customersPage.emptyDesc')}
                />
              ),
            }}
            pagination={{
              current: page,
              pageSize: limit,
              total: totalItems,
              onChange: (p) => setPage(p),
              showSizeChanger: false,
              className: 'p-4',
            }}
          />
        </div>
      </div>

      {/* Modal / Drawer Xem Chi Tiết Khách Hàng (Sổ địa chỉ & Lịch sử đơn hàng) */}
      <ResponsiveModalDrawer
        open={detailModalOpen}
        onClose={handleCloseDetail}
        title={t('customersPage.detailModalTitle')}
        width={760}
        footer={
          <div className="flex items-center justify-between pt-2">
            {displayCustomer ? (
              <Button
                danger={displayCustomer.isActive}
                icon={
                  displayCustomer.isActive ? (
                    <LockSimple size={15} />
                  ) : (
                    <LockSimpleOpen size={15} />
                  )
                }
                loading={statusMutation.isPending}
                onClick={() => handleToggleStatus(displayCustomer)}
              >
                {displayCustomer.isActive
                  ? t('customersPage.lockBtn')
                  : t('customersPage.unlockBtn')}
              </Button>
            ) : (
              <div />
            )}
            <Button
              onClick={handleCloseDetail}
              className="sushi-button-secondary"
            >
              {t('dashboard.closeBtn')}
            </Button>
          </div>
        }
      >
        {displayCustomer && (
          <div className="space-y-4">
            {/* Customer Summary Header Card */}
            <div className="p-3.5 rounded-xl bg-sushi-surface border border-sushi-border space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-sushi-gold/15 border border-sushi-gold/30 text-sushi-gold flex items-center justify-center shrink-0">
                    <User size={20} weight="duotone" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-bold text-sushi-text truncate">
                        {displayCustomer.fullName}
                      </h3>
                      <Tag
                        color={displayCustomer.isActive ? 'success' : 'error'}
                        className="text-3xs m-0"
                      >
                        {displayCustomer.isActive
                          ? t('customersPage.statusActive')
                          : t('customersPage.statusLocked')}
                      </Tag>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-sushi-text-muted flex-wrap">
                      <span className="inline-flex items-center gap-1 font-mono">
                        <EnvelopeSimple size={13} />
                        {displayCustomer.email}
                      </span>
                      <span className="font-mono">
                        📞 {displayCustomer.phone || t('customersPage.noPhone')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2.5 border-t border-sushi-border/60 text-xs">
                <div>
                  <span className="text-2xs text-sushi-text-dim block">
                    {t('customersPage.registeredAtLabel')}
                  </span>
                  <span className="font-mono text-sushi-text font-medium">
                    {displayCustomer.createdAt
                      ? new Date(displayCustomer.createdAt).toLocaleDateString(
                          'vi-VN',
                        )
                      : '—'}
                  </span>
                </div>
                <div>
                  <span className="text-2xs text-sushi-text-dim block">
                    {t('customersPage.totalOrdersLabel')}
                  </span>
                  <span className="font-mono text-sushi-text font-bold">
                    {orderSummary.totalCount} {t('ordersPage.ordersUnit')}
                  </span>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <span className="text-2xs text-sushi-text-dim block">
                    {t('customersPage.totalSpentLabel')}
                  </span>
                  <span className="font-mono text-sushi-gold font-bold">
                    {formatCurrency(orderSummary.completedSpent)}
                  </span>
                </div>
              </div>
            </div>

            {/* Tabs: Sổ địa chỉ & Lịch sử đơn hàng */}
            <Tabs
              defaultActiveKey="addresses"
              items={[
                {
                  key: 'addresses',
                  label: (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                      <MapPin size={14} />
                      <span>
                        {t('customersPage.tabAddresses')} ({addresses.length})
                      </span>
                    </span>
                  ),
                  children: isLoadingDetail ? (
                    <div className="py-8 flex justify-center">
                      <Spin />
                    </div>
                  ) : addresses.length === 0 ? (
                    <SushiEmptyState
                      icon={<MapPin size={20} />}
                      title={t('customersPage.emptyAddressesTitle')}
                      description={t('customersPage.emptyAddressesDesc')}
                    />
                  ) : (
                    <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                      {addresses.map((addr) => (
                        <div
                          key={addr.id}
                          className="p-3 rounded-xl bg-sushi-surface/80 border border-sushi-border flex flex-col gap-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-sushi-text">
                                {addr.label}
                              </span>
                              {addr.isDefault && (
                                <Tag
                                  color="gold"
                                  className="text-3xs font-semibold m-0"
                                >
                                  {t('customersPage.defaultAddressBadge')}
                                </Tag>
                              )}
                            </div>
                            {addr.recipientPhone && (
                              <span className="text-xs font-mono text-sushi-gold">
                                📞 {addr.recipientPhone}
                              </span>
                            )}
                          </div>

                          {addr.recipientName && (
                            <div className="text-2xs text-sushi-text-muted">
                              {t('customersPage.recipientLabel')}:{' '}
                              <strong className="text-sushi-text">
                                {addr.recipientName}
                              </strong>
                            </div>
                          )}

                          <div className="text-xs text-sushi-text leading-relaxed">
                            {[
                              addr.address,
                              addr.ward,
                              addr.district,
                              addr.province,
                            ]
                              .filter(Boolean)
                              .join(', ')}
                          </div>
                        </div>
                      ))}
                    </div>
                  ),
                },
                {
                  key: 'orders',
                  label: (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                      <Receipt size={14} />
                      <span>
                        {t('customersPage.tabOrders')} ({customerOrders.length})
                      </span>
                    </span>
                  ),
                  children: isLoadingOrders ? (
                    <div className="py-8 flex justify-center">
                      <Spin />
                    </div>
                  ) : customerOrders.length === 0 ? (
                    <SushiEmptyState
                      icon={<Receipt size={20} />}
                      title={t('customersPage.emptyOrdersTitle')}
                      description={t('customersPage.emptyOrdersDesc')}
                    />
                  ) : (
                    <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                      {customerOrders.map((ord: CustomerOrderHistoryItem) => (
                        <div
                          key={ord.id}
                          className="p-3 rounded-xl bg-sushi-surface/80 border border-sushi-border flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono font-bold text-xs text-sushi-text">
                                {ord.code}
                              </span>
                              <OrderStatusBadge status={ord.status} />
                              <OrderPaymentBadge status={ord.paymentStatus} />
                            </div>
                            <div className="text-2xs text-sushi-text-dim font-mono">
                              {new Date(ord.createdAt).toLocaleString('vi-VN')}
                              {ord.items && ord.items.length > 0 && (
                                <span>
                                  {' '}
                                  · {ord.items.length} {t('common.itemsCount')}
                                </span>
                              )}
                            </div>
                            {ord.address && (
                              <div className="text-2xs text-sushi-text-muted truncate">
                                📍{' '}
                                {[ord.address, ord.ward, ord.district]
                                  .filter(Boolean)
                                  .join(', ')}
                              </div>
                            )}
                          </div>

                          <div className="text-right shrink-0 space-y-1">
                            <div className="font-mono font-bold text-sm text-sushi-gold">
                              {formatCurrency(ord.totalAmount)}
                            </div>
                            <Button
                              type="text"
                              size="small"
                              icon={<Eye size={14} />}
                              onClick={() => setSelectedOrder(ord)}
                              className="text-xs text-sushi-text-muted hover:text-white"
                            >
                              {t('ordersPage.detailBtn')}
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ),
                },
              ]}
            />
          </div>
        )}
      </ResponsiveModalDrawer>

      {/* Modal chi tiết đơn hàng khi bấm vào một đơn trong lịch sử */}
      <OrderDetailModal
        order={selectedOrder}
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
      />
    </div>
  );
}
