'use client';

import React, { useMemo } from 'react';
import {
  Button,
  Key,
  LockSimple,
  LockSimpleOpen,
  PencilSimple,
  Select,
  Space,
  Storefront,
  AdminCardItem,
  AdminDataPanel,
  AdminEmptyState,
  AdminMobileCardList,
  AdminSearchInput,
  AdminStatusBadge,
  Table,
  Tag,
  Users,
} from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import type { StaffItem } from '@/features/staff';
import type { UserRole } from '@/types/auth';

const ROLE_COLORS: Record<UserRole, string> = {
  SUPER_ADMIN: 'magenta',
  BRANCH_MANAGER: 'gold',
  CASHIER: 'blue',
  KITCHEN_STAFF: 'cyan',
  SHIPPER: 'green',
  CUSTOMER: 'default',
};

interface StaffListPanelProps {
  isSuperAdmin: boolean;
  currentUserId?: string;
  search: string;
  onSearchChange: (val: string) => void;
  roleFilter?: UserRole;
  onRoleFilterChange: (val?: UserRole) => void;
  branchFilter?: string;
  onBranchFilterChange: (val?: string) => void;
  statusFilter?: boolean;
  onStatusFilterChange: (val?: boolean) => void;
  branches: Array<{ id: string; name: string }>;
  branchMap: Map<string, string>;
  staffList: StaffItem[];
  totalItems: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  isLoading: boolean;
  onEdit: (staff: StaffItem) => void;
  onResetPassword: (staff: StaffItem) => void;
  onToggleStatus: (staff: StaffItem) => void;
}

export function StaffListPanel({
  isSuperAdmin,
  currentUserId,
  search,
  onSearchChange,
  roleFilter,
  onRoleFilterChange,
  branchFilter,
  onBranchFilterChange,
  statusFilter,
  onStatusFilterChange,
  branches,
  branchMap,
  staffList,
  totalItems,
  page,
  limit,
  onPageChange,
  isLoading,
  onEdit,
  onResetPassword,
  onToggleStatus,
}: StaffListPanelProps) {
  const { t } = useTranslation();

  const columns = useMemo(
    () => [
      {
        title: t('staffPage.colName'),
        key: 'fullName',
        render: (_: unknown, record: StaffItem) => (
          <div className="flex flex-col">
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-admin-text text-sm">
                {record.fullName}
              </span>
              {record.id === currentUserId && (
                <Tag color="cyan" className="text-3xs font-mono mr-0">
                  Bạn
                </Tag>
              )}
              {record.mustChangePassword && (
                <Tag color="warning" className="text-3xs mr-0">
                  {t('staffPage.passwordMustChangeNotice')}
                </Tag>
              )}
            </div>
            <span className="text-2xs text-admin-text-dim font-mono">
              {record.email}
            </span>
            {record.phone && (
              <span className="text-3xs text-admin-text-muted mt-0.5">
                📞 {record.phone}
              </span>
            )}
          </div>
        ),
      },
      {
        title: t('staffPage.colRole'),
        dataIndex: 'role',
        key: 'role',
        width: 170,
        render: (role: UserRole) => (
          <Tag
            color={ROLE_COLORS[role] || 'default'}
            className="font-semibold text-2xs uppercase"
          >
            {role}
          </Tag>
        ),
      },
      {
        title: t('staffPage.colBranch'),
        dataIndex: 'branchId',
        key: 'branchId',
        width: 220,
        render: (branchId: string | null) => {
          if (!branchId) {
            return (
              <span className="text-xs text-admin-text-dim italic">
                {t('staffPage.formBranchSystemWide')}
              </span>
            );
          }
          const bName = branchMap.get(branchId);
          return (
            <div className="flex items-center space-x-1.5 text-xs text-admin-text">
              <Storefront size={14} className="text-amber-400 shrink-0" />
              <span className="truncate">{bName || branchId.slice(0, 8)}</span>
            </div>
          );
        },
      },
      {
        title: t('staffPage.colStatus'),
        dataIndex: 'isActive',
        key: 'isActive',
        width: 130,
        render: (isActive: boolean) => (
          <AdminStatusBadge
            variant={isActive ? 'success' : 'danger'}
            label={isActive ? t('common.active') : t('common.inactive')}
          />
        ),
      },
      {
        title: t('staffPage.colLastLogin'),
        dataIndex: 'lastLoginAt',
        key: 'lastLoginAt',
        width: 160,
        render: (dateStr: string | null) => (
          <span className="text-2xs text-admin-text-dim font-mono">
            {dateStr ? new Date(dateStr).toLocaleString('vi-VN') : '—'}
          </span>
        ),
      },
      {
        title: t('staffPage.colActions'),
        key: 'actions',
        width: 150,
        render: (_: unknown, record: StaffItem) => {
          const isSelf = record.id === currentUserId;
          return (
            <Space size="small">
              <Button
                type="text"
                size="small"
                icon={<PencilSimple size={15} />}
                onClick={() => onEdit(record)}
                className="text-admin-text-muted hover:text-white"
              />
              <Button
                type="text"
                size="small"
                icon={<Key size={15} />}
                disabled={isSelf}
                onClick={() => onResetPassword(record)}
                title={t('staffPage.resetPasswordBtn')}
                className="text-amber-400 hover:text-amber-300 disabled:opacity-30"
              />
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
                disabled={isSelf}
                onClick={() => onToggleStatus(record)}
                title={
                  record.isActive
                    ? t('staffPage.deactivateBtn')
                    : t('staffPage.activateBtn')
                }
                className={
                  record.isActive
                    ? 'text-rose-400 hover:text-rose-300 disabled:opacity-30'
                    : 'text-emerald-400 hover:text-emerald-300 disabled:opacity-30'
                }
              />
            </Space>
          );
        },
      },
    ],
    [branchMap, currentUserId, onEdit, onResetPassword, onToggleStatus, t],
  );

  return (
    <AdminDataPanel
      toolbar={
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <AdminSearchInput
            placeholder={t('staffPage.searchPlaceholder')}
            value={search}
            onChange={onSearchChange}
          />

          <Select
            placeholder={t('staffPage.filterRole')}
            value={roleFilter}
            onChange={onRoleFilterChange}
            allowClear
            className="w-full h-9 text-xs"
            options={[
              { label: 'SUPER_ADMIN', value: 'SUPER_ADMIN' },
              { label: 'BRANCH_MANAGER', value: 'BRANCH_MANAGER' },
              { label: 'CASHIER', value: 'CASHIER' },
              { label: 'KITCHEN_STAFF', value: 'KITCHEN_STAFF' },
              { label: 'SHIPPER', value: 'SHIPPER' },
            ]}
          />

          {isSuperAdmin && (
            <Select
              placeholder={t('staffPage.filterBranch')}
              value={branchFilter}
              onChange={onBranchFilterChange}
              allowClear
              className="w-full h-9 text-xs"
              options={branches.map((b) => ({
                label: b.name,
                value: b.id,
              }))}
            />
          )}

          <Select
            placeholder={t('staffPage.filterStatus')}
            value={statusFilter}
            onChange={onStatusFilterChange}
            allowClear
            className="w-full h-9 text-xs"
            options={[
              { label: t('common.active'), value: true },
              { label: t('common.inactive'), value: false },
            ]}
          />
        </div>
      }
    >
      <div className="p-3 md:hidden">
        <AdminMobileCardList
          items={staffList}
          pageSize={10}
          loading={isLoading}
          emptyState={
            <AdminEmptyState
              icon={<Users size={22} />}
              title={t('staffPage.emptyTitle')}
              description={t('staffPage.emptyDesc')}
            />
          }
          renderItem={(item: StaffItem) => {
            const isSelf = item.id === currentUserId;
            const bName = item.branchId ? branchMap.get(item.branchId) : null;

            return (
              <AdminCardItem key={item.id}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <Tag
                        color={ROLE_COLORS[item.role] || 'default'}
                        className="text-3xs font-semibold uppercase m-0"
                      >
                        {item.role}
                      </Tag>
                      <AdminStatusBadge
                        size="xs"
                        variant={item.isActive ? 'success' : 'neutral'}
                        label={
                          item.isActive
                            ? t('common.active')
                            : t('common.inactive')
                        }
                      />
                      {isSelf && (
                        <Tag color="cyan" className="text-3xs font-mono m-0">
                          Bạn
                        </Tag>
                      )}
                    </div>
                    <h4 className="text-sm font-semibold text-admin-text mt-1.5 truncate">
                      {item.fullName}
                    </h4>
                    <p className="text-xs text-admin-text-muted mt-0.5 font-mono truncate">
                      {item.email}
                    </p>
                    {item.phone && (
                      <p className="text-2xs text-admin-text-dim mt-0.5 font-mono">
                        {item.phone}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center space-x-1 shrink-0">
                    <Button
                      type="text"
                      size="small"
                      icon={<PencilSimple size={15} />}
                      onClick={() => onEdit(item)}
                      className="text-admin-text-muted"
                    />
                    <Button
                      type="text"
                      size="small"
                      icon={<Key size={15} />}
                      disabled={isSelf}
                      onClick={() => onResetPassword(item)}
                      className="text-amber-400 disabled:opacity-30"
                    />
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
                      disabled={isSelf}
                      onClick={() => onToggleStatus(item)}
                      className={
                        item.isActive
                          ? 'text-rose-400 disabled:opacity-30'
                          : 'text-emerald-400 disabled:opacity-30'
                      }
                    />
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-admin-border/60 flex items-center justify-between text-2xs">
                  <div className="truncate">
                    <span className="text-admin-text-muted">
                      {t('staffPage.colBranch')}:{' '}
                    </span>
                    {bName ? (
                      <strong className="text-admin-text font-medium">
                        {bName}
                      </strong>
                    ) : (
                      <span className="text-admin-text-dim">
                        {t('staffPage.formBranchSystemWide')}
                      </span>
                    )}
                  </div>
                  {item.lastLoginAt && (
                    <span className="text-admin-text-dim font-mono shrink-0 ml-2">
                      {new Date(item.lastLoginAt).toLocaleDateString('vi-VN')}
                    </span>
                  )}
                </div>
              </AdminCardItem>
            );
          }}
        />
      </div>

      <div className="hidden md:block">
        <Table
          columns={columns}
          dataSource={staffList}
          rowKey="id"
          loading={isLoading}
          scroll={{ x: 'max-content' }}
          locale={{
            emptyText: (
              <AdminEmptyState
                icon={<Users size={22} />}
                title={t('staffPage.emptyTitle')}
                description={t('staffPage.emptyDesc')}
              />
            ),
          }}
          pagination={{
            current: page,
            pageSize: limit,
            total: totalItems,
            onChange: onPageChange,
            showSizeChanger: false,
          }}
        />
      </div>
    </AdminDataPanel>
  );
}
