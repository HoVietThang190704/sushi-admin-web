'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Table,
  Button,
  AdminFloatingButton,
  AdminSaveBar,
  AdminPageHeader,
  AdminDataPanel,
  AdminStatusBadge,
  AdminMobileCardList,
  AdminCardItem,
  AdminCardActions,
  AdminEmptyState,
  AdminSearchInput,
  Select,
  Tag,
  App,
  Truck,
  Plus,
  MapPin,
  Storefront,
} from '@/components/ui';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchBranches,
  fetchShippingRules,
  fetchShippingLocations,
  upsertShippingRule,
  deleteShippingRule,
} from '../api/shipping.api';
import { ShippingRule } from '../types';
import { useFormatCurrency } from '@/lib/hooks/use-format-currency';
import { useTranslation } from '@/lib/i18n';
import { ShippingRuleFormModal } from './shipping-rule-form-modal';

export function ShippingManagementView() {
  const { message, modal } = App.useApp();
  const queryClient = useQueryClient();
  const { formatCurrency } = useFormatCurrency();
  const { t } = useTranslation();

  const [search, setSearch] = useState<string>('');
  const [branchFilter, setBranchFilter] = useState<string | undefined>(undefined);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<ShippingRule | null>(null);

  // Queries
  const { data: branches = [], isLoading: loadingBranches } = useQuery({
    queryKey: ['branches'],
    queryFn: () => fetchBranches(),
  });

  const { data: locations = [] } = useQuery({
    queryKey: ['shipping-locations'],
    queryFn: fetchShippingLocations,
  });

  const { data: rules = [], isLoading: loadingRules } = useQuery({
    queryKey: ['shipping-rules', branchFilter],
    queryFn: () =>
      fetchShippingRules({
        branchId: branchFilter || undefined,
      }),
  });

  const filteredRules = useMemo(() => {
    if (!search.trim()) return rules;
    const q = search.toLowerCase().trim();
    return rules.filter(
      (r) =>
        r.ward.toLowerCase().includes(q) ||
        r.district.toLowerCase().includes(q) ||
        (r.branch?.name && r.branch.name.toLowerCase().includes(q)),
    );
  }, [rules, search]);

  // Mutations
  const upsertMutation = useMutation({
    mutationFn: upsertShippingRule,
    onSuccess: () => {
      message.success('Lưu cấu hình phí ship thành công!');
      setIsModalOpen(false);
      setEditingRule(null);
      queryClient.invalidateQueries({ queryKey: ['shipping-rules'] });
    },
    onError: (err: Error) => {
      message.error(err.message || 'Lỗi khi lưu cấu hình');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteShippingRule,
    onSuccess: () => {
      message.success('Đã xóa cấu hình phí ship');
      queryClient.invalidateQueries({ queryKey: ['shipping-rules'] });
    },
    onError: (err: Error) => {
      message.error(err.message || 'Không thể xóa cấu hình');
    },
  });

  const handleOpenCreate = () => {
    setEditingRule(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (rule: ShippingRule) => {
    setEditingRule(rule);
    setIsModalOpen(true);
  };

  const handleSubmit = (values: {
    branchId: string;
    district: string;
    ward: string;
    fee: number;
    isDefault: boolean;
    isActive: boolean;
  }) => {
    upsertMutation.mutate({
      branchId: values.branchId,
      district: values.district.trim(),
      ward: values.ward.trim(),
      fee: values.fee,
      isDefault: values.isDefault,
      isActive: values.isActive,
    });
  };

  const handleDeleteRule = (rule: ShippingRule) => {
    modal.confirm({
      title: t('shippingPage.deleteConfirmTitle'),
      content: `${rule.ward}, ${rule.district}?`,
      okText: t('shippingPage.deleteConfirmOk'),
      cancelText: t('common.cancel'),
      okType: 'danger',
      onOk: () => deleteMutation.mutate(rule.id),
    });
  };

  const columns = [
    {
      title: t('shippingPage.colDistrict'),
      dataIndex: 'district',
      key: 'district',
      render: (text: string) => (
        <span className="font-semibold text-admin-text">{text}</span>
      ),
    },
    {
      title: t('shippingPage.colWard'),
      dataIndex: 'ward',
      key: 'ward',
      render: (text: string, record: ShippingRule) => (
        <div>
          <span className="font-medium text-admin-text block">{text}</span>
          {record.isDefault && (
            <Tag color="gold" className="text-2xs font-semibold mt-0.5">
              {t('shippingPage.defaultBranch')}
            </Tag>
          )}
        </div>
      ),
    },
    {
      title: t('shippingPage.colBranch'),
      dataIndex: 'branch',
      key: 'branch',
      render: (_: unknown, record: ShippingRule) => (
        <div className="text-xs">
          <span className="font-semibold text-admin-gold block">
            {record.branch?.name || record.branchId}
          </span>
          <span className="text-admin-text-muted text-2xs truncate max-w-xs block">
            {record.branch?.address}
          </span>
        </div>
      ),
    },
    {
      title: t('shippingPage.colFee'),
      dataIndex: 'fee',
      key: 'fee',
      align: 'right' as const,
      render: (fee: number) => (
        <span className="font-mono font-bold text-admin-text">
          {formatCurrency(fee)}
        </span>
      ),
    },
    {
      title: t('shippingPage.colStatus'),
      dataIndex: 'isActive',
      key: 'isActive',
      align: 'center' as const,
      render: (isActive: boolean) => (
        <AdminStatusBadge
          variant={isActive ? 'success' : 'neutral'}
          label={isActive ? t('shippingPage.statusActive') : t('shippingPage.statusPaused')}
        />
      ),
    },
    {
      title: t('shippingPage.colActions'),
      key: 'actions',
      width: 110,
      align: 'right' as const,
      render: (_: unknown, record: ShippingRule) => (
        <AdminCardActions
          size="md"
          showTooltip
          className="justify-end"
          onEdit={() => handleOpenEdit(record)}
          onDelete={() => handleDeleteRule(record)}
          editLabel={t('dashboard.edit')}
          deleteLabel={t('dashboard.delete')}
        />
      ),
    },
  ];

  const wardSelectOptions = React.useMemo(() => {
    // Sắp xếp đưa các phường có hỗ trợ lên trước, sau đó theo alphabet A-Z
    return locations
      .slice()
      .sort((a, b) => {
        if (a.isSupported !== b.isSupported) {
          return a.isSupported ? -1 : 1;
        }
        return a.ward.localeCompare(b.ward, 'vi');
      })
      .map((l) => ({
        label: (
          <div className="flex items-center justify-between gap-2 py-0.5">
            <span className="font-semibold text-admin-text">{l.ward}</span>
            <span className="text-2xs text-admin-text-muted truncate max-w-[180px]">
              {l.district}
              {l.formerWards ? ` • Cũ: ${l.formerWards}` : ''}
            </span>
          </div>
        ),
        value: l.ward,
        district: l.district,
        searchKey: `${l.ward} ${l.district} ${l.formerWards || ''}`.toLowerCase(),
      }));
  }, [locations]);

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title={t('shippingPage.title')}
        subtitle={t('shippingPage.subtitle')}
        extra={
          <Link href="/dashboard/branches">
            <Button
              icon={<Storefront size={15} />}
              className="rounded-lg h-9 px-3 text-xs font-medium"
            >
              {t('branchesPage.manageBtn')}
            </Button>
          </Link>
        }
      />

      <AdminDataPanel
        toolbarClassName="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
        toolbar={
          <>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1">
              <div className="flex-1 sm:max-w-xs min-w-0">
                <AdminSearchInput
                  placeholder="Tìm phường/xã, quận/huyện, chi nhánh..."
                  value={search}
                  onChange={setSearch}
                  className="rounded-lg h-9 text-xs w-full"
                />
              </div>

              <Select
                allowClear
                placeholder={t('shippingPage.formBranchPlaceholder')}
                value={branchFilter}
                onChange={(val) => setBranchFilter(val)}
                className="w-full sm:w-60 h-9 text-xs"
                options={branches.map((b) => ({
                  label: `${b.name} (${b.code})`,
                  value: b.id,
                }))}
              />
            </div>

            <div className="text-2xs font-mono text-admin-text-dim shrink-0">
              {filteredRules.length}/{rules.length} {t('common.itemsCount')}
            </div>
          </>
        }
      >
        {/* Desktop Table (>= md) */}
        <div className="hidden md:block">
          <Table
            dataSource={filteredRules}
            columns={columns}
            rowKey="id"
            loading={loadingRules || loadingBranches}
            scroll={{ x: 'max-content' }}
            pagination={{ pageSize: 15, showSizeChanger: false }}
            locale={{
              emptyText: (
                <AdminEmptyState
                  icon={<Truck size={20} />}
                  title={t('shippingPage.emptyTitle')}
                  description={t('shippingPage.emptyDescDesktop')}
                />
              ),
            }}
          />
        </div>

        {/* Danh sách Dạng Card chuẩn dùng chung AdminMobileCardList (< md) */}
        <div className="p-3 md:hidden">
          <AdminMobileCardList
            items={filteredRules}
        pageSize={10}
        loading={loadingRules || loadingBranches}
        emptyState={
          <AdminEmptyState
            isCard
            icon={<Truck size={24} />}
            title={t('shippingPage.emptyTitle')}
            description={t('shippingPage.emptyDescMobile')}
          />
        }
        renderItem={(rule) => (
          <AdminCardItem className="space-y-3 hover:border-admin-gold/50 transition-colors">
            {/* Phường/Xã + Giá ship */}
            <div className="flex items-start justify-between gap-2 border-b border-admin-border/60 pb-2.5">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-bold text-sm text-admin-text">
                    {rule.ward}
                  </span>
                  {rule.isDefault && (
                    <Tag color="gold" className="text-2xs font-semibold m-0">
                      {t('shippingPage.defaultShort')}
                    </Tag>
                  )}
                </div>
                <span className="text-2xs text-admin-text-muted flex items-center gap-1">
                  <MapPin size={12} className="text-admin-gold shrink-0" />
                  <span>{rule.district || 'TP.HCM'}</span>
                </span>
              </div>

              <div className="text-right shrink-0">
                <span className="font-mono font-extrabold text-base text-admin-gold block">
                  {formatCurrency(Number(rule.fee))}
                </span>
                <AdminStatusBadge
                  size="xs"
                  variant={rule.isActive ? 'success' : 'neutral'}
                  label={
                    rule.isActive
                      ? t('shippingPage.statusActive')
                      : t('shippingPage.statusPaused')
                  }
                  className="mt-0.5"
                />
              </div>
            </div>

            {/* Chi nhánh phục vụ & Nút thao tác chuẩn AdminCardActions */}
            <div className="flex items-center justify-between gap-2">
              <div className="rounded-xl bg-zinc-900/60 p-2.5 flex items-start gap-2 border border-admin-border/40 flex-1 min-w-0">
                <Storefront size={15} className="text-admin-gold mt-0.5 shrink-0" />
                <div className="min-w-0 text-xs">
                  <span className="font-semibold text-admin-text block truncate">
                    {rule.branch?.name || rule.branchId}
                  </span>
                  <span className="text-2xs text-admin-text-muted block truncate">
                    {rule.branch?.address || t('shippingPage.noAddress')}
                  </span>
                </div>
              </div>

              <AdminCardActions
                onEdit={() => handleOpenEdit(rule)}
                onDelete={() => handleDeleteRule(rule)}
              />
            </div>
          </AdminCardItem>
        )}
      />
      </div>
      </AdminDataPanel>

      {/* Nút Floating Action Button trên Mobile */}
      <AdminFloatingButton
        onClick={handleOpenCreate}
        ariaLabel={t('shippingPage.addRuleButton')}
      />

      <AdminSaveBar
        desktopOnly
        enableShortcut={false}
        onSave={handleOpenCreate}
        saveLabel={t('shippingPage.addRuleButton')}
        icon={<Plus size={15} weight="bold" />}
      />

      <ShippingRuleFormModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingRule={editingRule}
        branches={branches}
        locations={locations}
        wardSelectOptions={wardSelectOptions}
        isSubmitting={upsertMutation.isPending}
        onSubmitValues={handleSubmit}
      />
    </div>
  );
}
