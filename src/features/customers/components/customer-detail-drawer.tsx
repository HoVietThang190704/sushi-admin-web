'use client';

import React, { useMemo, useState } from 'react';
import {
  Button,
  EnvelopeSimple,
  Eye,
  LockSimple,
  LockSimpleOpen,
  MapPin,
  Receipt,
  ResponsiveModalDrawer,
  Spin,
  AdminEmptyState,
  Tabs,
  Tag,
  User,
} from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import { useFormatCurrency } from '@/lib/hooks/use-format-currency';
import { useCustomerDetail, useCustomerOrders } from '../hooks/use-customers';
import type {
  CustomerAddressItem,
  CustomerItem,
  CustomerOrderHistoryItem,
} from '../types';
import { OrderStatusBadge } from '@/features/orders/components/order-status-badge';
import { OrderPaymentBadge } from '@/features/orders/components/order-payment-badge';
import { OrderDetailModal } from '@/features/orders/components/order-detail-modal';
import type { Order } from '@/features/orders/types';

interface CustomerDetailDrawerProps {
  open: boolean;
  customer: CustomerItem | null;
  isUpdatingStatus: boolean;
  onClose: () => void;
  onToggleStatus: (customer: CustomerItem) => void;
}

export function CustomerDetailDrawer({
  open,
  customer,
  isUpdatingStatus,
  onClose,
  onToggleStatus,
}: CustomerDetailDrawerProps) {
  const { t } = useTranslation();
  const { formatCurrency } = useFormatCurrency();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const activeCustomerId = open ? customer?.id || null : null;
  const { data: customerDetail, isLoading: isLoadingDetail } =
    useCustomerDetail(activeCustomerId);
  const { data: customerOrders = [], isLoading: isLoadingOrders } =
    useCustomerOrders(activeCustomerId);

  const orderSummary = useMemo(() => {
    const totalCount = customerOrders.length;
    const completedSpent = customerOrders
      .filter((o) => o.status === 'COMPLETED')
      .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
    return { totalCount, completedSpent };
  }, [customerOrders]);

  const displayCustomer = customerDetail || customer;
  const addresses: CustomerAddressItem[] = customerDetail?.addresses || [];

  return (
    <>
      <ResponsiveModalDrawer
        open={open}
        onClose={onClose}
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
                loading={isUpdatingStatus}
                onClick={() => onToggleStatus(displayCustomer)}
              >
                {displayCustomer.isActive
                  ? t('customersPage.lockBtn')
                  : t('customersPage.unlockBtn')}
              </Button>
            ) : (
              <div />
            )}
            <Button onClick={onClose} className="rounded-xl font-medium">
              {t('dashboard.closeBtn')}
            </Button>
          </div>
        }
      >
        {displayCustomer && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-admin-surface border border-admin-border space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-admin-gold/15 border border-admin-gold/30 text-admin-gold flex items-center justify-center shrink-0">
                    <User size={20} weight="duotone" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-bold text-admin-text truncate">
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
                    <div className="flex items-center gap-3 mt-1 text-xs text-admin-text-muted flex-wrap">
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

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2.5 border-t border-admin-border/60 text-xs">
                <div>
                  <span className="text-2xs text-admin-text-dim block">
                    {t('customersPage.registeredAtLabel')}
                  </span>
                  <span className="font-mono text-admin-text font-medium">
                    {displayCustomer.createdAt
                      ? new Date(displayCustomer.createdAt).toLocaleDateString(
                          'vi-VN',
                        )
                      : '—'}
                  </span>
                </div>
                <div>
                  <span className="text-2xs text-admin-text-dim block">
                    {t('customersPage.totalOrdersLabel')}
                  </span>
                  <span className="font-mono text-admin-text font-bold">
                    {orderSummary.totalCount} {t('ordersPage.ordersUnit')}
                  </span>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <span className="text-2xs text-admin-text-dim block">
                    {t('customersPage.totalSpentLabel')}
                  </span>
                  <span className="font-mono text-admin-gold font-bold">
                    {formatCurrency(orderSummary.completedSpent)}
                  </span>
                </div>
              </div>
            </div>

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
                    <AdminEmptyState
                      icon={<MapPin size={20} />}
                      title={t('customersPage.emptyAddressesTitle')}
                      description={t('customersPage.emptyAddressesDesc')}
                    />
                  ) : (
                    <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                      {addresses.map((addr) => (
                        <div
                          key={addr.id}
                          className="p-3 rounded-xl bg-admin-surface/80 border border-admin-border flex flex-col gap-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-admin-text">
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
                              <span className="text-xs font-mono text-admin-gold">
                                📞 {addr.recipientPhone}
                              </span>
                            )}
                          </div>

                          {addr.recipientName && (
                            <div className="text-2xs text-admin-text-muted">
                              {t('customersPage.recipientLabel')}:{' '}
                              <strong className="text-admin-text">
                                {addr.recipientName}
                              </strong>
                            </div>
                          )}

                          <div className="text-xs text-admin-text leading-relaxed">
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
                    <AdminEmptyState
                      icon={<Receipt size={20} />}
                      title={t('customersPage.emptyOrdersTitle')}
                      description={t('customersPage.emptyOrdersDesc')}
                    />
                  ) : (
                    <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                      {customerOrders.map((ord: CustomerOrderHistoryItem) => (
                        <div
                          key={ord.id}
                          className="p-3 rounded-xl bg-admin-surface/80 border border-admin-border flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono font-bold text-xs text-admin-text">
                                {ord.code}
                              </span>
                              <OrderStatusBadge status={ord.status} />
                              <OrderPaymentBadge status={ord.paymentStatus} />
                            </div>
                            <div className="text-2xs text-admin-text-dim font-mono">
                              {new Date(ord.createdAt).toLocaleString('vi-VN')}
                              {ord.items && ord.items.length > 0 && (
                                <span>
                                  {' '}
                                  · {ord.items.length} {t('common.itemsCount')}
                                </span>
                              )}
                            </div>
                            {ord.address && (
                              <div className="text-2xs text-admin-text-muted truncate">
                                📍{' '}
                                {[ord.address, ord.ward, ord.district]
                                  .filter(Boolean)
                                  .join(', ')}
                              </div>
                            )}
                          </div>

                          <div className="text-right shrink-0 space-y-1">
                            <div className="font-mono font-bold text-sm text-admin-gold">
                              {formatCurrency(ord.totalAmount)}
                            </div>
                            <Button
                              type="text"
                              size="small"
                              icon={<Eye size={14} />}
                              onClick={() => setSelectedOrder(ord)}
                              className="text-xs text-admin-text-muted hover:text-white"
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

      <OrderDetailModal
        order={selectedOrder}
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
      />
    </>
  );
}
