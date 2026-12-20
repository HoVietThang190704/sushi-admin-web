'use client';

import React, { useState } from 'react';
import {
  Table,
  Button,
  AdminPageHeader,
  AdminDataPanel,
  AdminSearchInput,
  AdminStatusBadge,
  AdminMobileCardList,
  AdminCardItem,
  AdminEmptyState,
  Select,
  Space,
  App,
  Eye,
  LockSimple,
  LockSimpleOpen,
  Users,
  User,
} from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import {
  useCustomersList,
  useSetCustomerStatus,
} from '../hooks/use-customers';
import { CustomerItem } from '../types';
import { CustomerDetailDrawer } from './customer-detail-drawer';

export function CustomerManagementView() {
  const { message, modal } = App.useApp();
  const { t } = useTranslation();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<boolean | undefined>(
    undefined,
  );
  const [page, setPage] = useState(1);
  const limit = 20;

  const [selectedCustomer, setSelectedCustomer] =
    useState<CustomerItem | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const { data: customersData, isLoading } = useCustomersList({
    search: search.trim() || undefined,
    isActive: statusFilter,
    page,
    limit,
  });

  const customersList = customersData?.items || [];
  const totalItems = customersData?.total || 0;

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

  const columns = [
    {
      title: t('customersPage.colName'),
      key: 'fullName',
      render: (_: unknown, record: CustomerItem) => (
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-admin-surface border border-admin-border flex items-center justify-center text-admin-gold shrink-0">
            <User size={15} weight="duotone" />
          </div>
          <div className="min-w-0">
            <div className="font-semibold text-admin-text text-sm truncate">
              {record.fullName}
            </div>
            {record.lastLoginAt && (
              <div className="text-3xs text-admin-text-dim font-mono">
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
        <span className="text-xs text-admin-text font-mono">{email}</span>
      ),
    },
    {
      title: t('customersPage.colPhone'),
      dataIndex: 'phone',
      key: 'phone',
      width: 150,
      render: (phone: string | null | undefined) =>
        phone ? (
          <span className="text-xs text-admin-text font-mono">{phone}</span>
        ) : (
          <span className="text-xs text-admin-text-dim italic">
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
        <AdminStatusBadge
          variant={isActive ? 'success' : 'danger'}
          label={
            isActive
              ? t('customersPage.statusActive')
              : t('customersPage.statusLocked')
          }
        />
      ),
    },
    {
      title: t('customersPage.colCreatedAt'),
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
      render: (dateStr: string) => (
        <span className="text-2xs text-admin-text-dim font-mono">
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
            className="text-admin-gold hover:text-amber-300 text-xs font-medium"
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

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title={t('customersPage.title')}
        subtitle={t('customersPage.subtitle')}
      />

      {/* Filter Bar + Customers Table / Mobile Card List */}
      <AdminDataPanel
        toolbar={
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            <AdminSearchInput
              placeholder={t('customersPage.searchPlaceholder')}
              value={search}
              onChange={(val) => {
                setSearch(val);
                setPage(1);
              }}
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
        }
      >

        {/* Mobile View (< md) */}
        <div className="p-3 md:hidden">
          <AdminMobileCardList
            items={customersList}
            pageSize={10}
            loading={isLoading}
            emptyState={
              <AdminEmptyState
                icon={<Users size={22} />}
                title={t('customersPage.emptyTitle')}
                description={t('customersPage.emptyDesc')}
              />
            }
            renderItem={(item: CustomerItem) => (
              <AdminCardItem key={item.id}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <AdminStatusBadge
                        size="xs"
                        variant={item.isActive ? 'success' : 'danger'}
                        label={
                          item.isActive
                            ? t('customersPage.statusActive')
                            : t('customersPage.statusLocked')
                        }
                      />
                    </div>
                    <h4 className="text-sm font-semibold text-admin-text mt-1.5 truncate">
                      {item.fullName}
                    </h4>
                    <p className="text-xs text-admin-text-muted mt-0.5 font-mono truncate">
                      {item.email}
                    </p>
                    <p className="text-2xs text-admin-text-dim mt-0.5 font-mono">
                      📞 {item.phone || t('customersPage.noPhone')}
                    </p>
                  </div>

                  <div className="flex items-center space-x-1 shrink-0">
                    <Button
                      type="text"
                      size="small"
                      icon={<Eye size={15} />}
                      onClick={() => handleOpenDetail(item)}
                      className="text-admin-gold"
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

                <div className="mt-3 pt-2.5 border-t border-admin-border/60 flex items-center justify-between text-2xs">
                  <span className="text-admin-text-muted">
                    {t('customersPage.registeredAtLabel')}:
                  </span>
                  <span className="text-admin-text-dim font-mono">
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleDateString('vi-VN')
                      : '—'}
                  </span>
                </div>
              </AdminCardItem>
            )}
          />
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block">
          <Table
            columns={columns}
            dataSource={customersList}
            rowKey="id"
            loading={isLoading}
            scroll={{ x: 'max-content' }}
            locale={{
              emptyText: (
                <AdminEmptyState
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
            }}
          />
        </div>
      </AdminDataPanel>

      <CustomerDetailDrawer
        open={detailModalOpen}
        customer={selectedCustomer}
        isUpdatingStatus={statusMutation.isPending}
        onClose={handleCloseDetail}
        onToggleStatus={handleToggleStatus}
      />
    </div>
  );
}
