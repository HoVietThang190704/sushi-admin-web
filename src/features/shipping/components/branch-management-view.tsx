'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Table,
  Button,
  SushiFloatingButton,
  SushiSaveBar,
  SushiPageHeader,
  SushiMetricGrid,
  SushiDataPanel,
  SushiModalFooter,
  SushiStatusBadge,
  SushiMobileCardList,
  SushiCardItem,
  SushiCardActions,
  SushiEmptyState,
  ResponsiveModalDrawer,
  Form,
  Input,
  Select,
  Switch,
  Tag,
  App,
  Plus,
  MapPin,
  Storefront,
  Truck,
  MagnifyingGlass,
  WarningCircle,
} from '@/components/ui';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchBranchesForAdmin,
  createBranch,
  updateBranch,
  deleteBranch,
} from '../api/shipping.api';
import { Branch, CreateBranchInput, UpdateBranchInput } from '../types';
import { useWarehouses, inventoryKeys } from '@/features/inventory';
import { useTranslation } from '@/lib/i18n';

const BRANCH_FORM_ID = 'branch-management-form';

function BranchFormBody({
  editingBranch,
  warehouses,
  loadingWarehouses,
  onSubmitValues,
}: {
  editingBranch: Branch | null;
  warehouses: Array<{ id: string; name: string; code: string }>;
  loadingWarehouses: boolean;
  onSubmitValues: (values: {
    code: string;
    name: string;
    phone: string;
    address: string;
    warehouseId?: string;
    isActive?: boolean;
  }) => Promise<void>;
}) {
  const { t } = useTranslation();
  const [form] = Form.useForm();

  return (
    <Form
      id={BRANCH_FORM_ID}
      form={form}
      layout="vertical"
      className="mt-2"
      onFinish={onSubmitValues}
      initialValues={
        editingBranch
          ? {
              code: editingBranch.code,
              name: editingBranch.name,
              phone: editingBranch.phone,
              address: editingBranch.address,
              warehouseId: editingBranch.warehouseId || undefined,
              isActive: editingBranch.isActive,
            }
          : {
              code: '',
              name: '',
              phone: '',
              address: '',
              warehouseId: warehouses[0]?.id || undefined,
              isActive: true,
            }
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
        <Form.Item
          name="code"
          label={t('branchesPage.formCodeLabel')}
          rules={[
            { required: true, message: t('branchesPage.formCodeRequired') },
            { max: 50, message: t('branchesPage.formCodeMax') },
          ]}
        >
          <Input
            placeholder={t('branchesPage.formCodePlaceholder')}
            className="uppercase font-mono"
          />
        </Form.Item>

        <Form.Item
          name="phone"
          label={t('branchesPage.formPhoneLabel')}
          rules={[
            { required: true, message: t('branchesPage.formPhoneRequired') },
            { max: 30, message: t('branchesPage.formPhoneMax') },
          ]}
        >
          <Input
            placeholder={t('branchesPage.formPhonePlaceholder')}
            className="font-mono"
          />
        </Form.Item>
      </div>

      <Form.Item
        name="name"
        label={t('branchesPage.formNameLabel')}
        rules={[
          { required: true, message: t('branchesPage.formNameRequired') },
          { max: 160, message: t('branchesPage.formNameMax') },
        ]}
      >
        <Input placeholder={t('branchesPage.formNamePlaceholder')} />
      </Form.Item>

      <Form.Item
        name="address"
        label={t('branchesPage.formAddressLabel')}
        rules={[
          { required: true, message: t('branchesPage.formAddressRequired') },
        ]}
      >
        <Input.TextArea
          rows={2}
          placeholder={t('branchesPage.formAddressPlaceholder')}
        />
      </Form.Item>

      <Form.Item
        name="warehouseId"
        label={t('branchesPage.formWarehouseLabel')}
        extra={
          <span className="text-2xs text-sushi-text-dim">
            {t('branchesPage.formWarehouseHint')}{' '}
            <Link
              href="/dashboard/warehouses"
              className="text-sushi-gold hover:underline"
            >
              {t('warehousesPage.addBtn')}
            </Link>
          </span>
        }
      >
        <Select
          allowClear
          loading={loadingWarehouses}
          placeholder={t('branchesPage.formWarehousePlaceholder')}
          options={warehouses.map((w) => ({
            value: w.id,
            label: `${w.name} (${w.code})`,
          }))}
        />
      </Form.Item>

      <Form.Item
        name="isActive"
        label={t('branchesPage.formActiveLabel')}
        valuePropName="checked"
        className="mb-0"
      >
        <Switch />
      </Form.Item>
    </Form>
  );
}

export function BranchManagementView() {
  const { message, modal } = App.useApp();
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);

  // Queries
  const { data: branches = [], isLoading: loadingBranches } = useQuery({
    queryKey: ['branches', 'all'],
    queryFn: () => fetchBranchesForAdmin(),
  });

  const { data: warehouses = [], isLoading: loadingWarehouses } = useWarehouses();

  // Mutations
  const createMutation = useMutation({
    mutationFn: (dto: CreateBranchInput) => createBranch(dto),
    onSuccess: (created) => {
      message.success(`Đã tạo chi nhánh "${created.name}" (${created.code}) thành công!`);
      queryClient.invalidateQueries({ queryKey: ['branches'] });
      queryClient.invalidateQueries({ queryKey: inventoryKeys.warehouses() });
      setIsModalOpen(false);
    },
    onError: (err: Error) => {
      message.error(err.message || 'Không thể tạo chi nhánh');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateBranchInput }) =>
      updateBranch(id, dto),
    onSuccess: (updated) => {
      message.success(`Đã cập nhật chi nhánh "${updated.name}" thành công!`);
      queryClient.invalidateQueries({ queryKey: ['branches'] });
      queryClient.invalidateQueries({ queryKey: ['shipping-rules'] });
      queryClient.invalidateQueries({ queryKey: inventoryKeys.warehouses() });
      setIsModalOpen(false);
      setEditingBranch(null);
    },
    onError: (err: Error) => {
      message.error(err.message || 'Không thể cập nhật chi nhánh');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteBranch(id),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['branches'] });
      queryClient.invalidateQueries({ queryKey: inventoryKeys.warehouses() });
      if (res.deactivated) {
        message.info('Chi nhánh đã phát sinh đơn hàng nên được chuyển sang trạng thái Tạm ngừng.');
      } else {
        message.success('Đã xóa chi nhánh thành công!');
      }
    },
    onError: (err: Error) => {
      message.error(err.message || 'Không thể xóa chi nhánh');
    },
  });

  const filteredBranches = useMemo(() => {
    if (!search.trim()) return branches;
    const q = search.toLowerCase().trim();
    return branches.filter(
      (b) =>
        b.code.toLowerCase().includes(q) ||
        b.name.toLowerCase().includes(q) ||
        b.address.toLowerCase().includes(q) ||
        b.phone.toLowerCase().includes(q),
    );
  }, [branches, search]);

  const unlinkedCount = useMemo(() => {
    return branches.filter((b) => !b.warehouseId).length;
  }, [branches]);

  const handleOpenCreate = () => {
    setEditingBranch(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (branch: Branch) => {
    setEditingBranch(branch);
    setIsModalOpen(true);
  };

  const handleDelete = (branch: Branch) => {
    modal.confirm({
      title: t('branchesPage.deleteConfirmTitle'),
      content: `${branch.name} (${branch.code})`,
      okText: t('common.delete'),
      cancelText: t('common.cancel'),
      okType: 'danger',
      onOk: async () => {
        await deleteMutation.mutateAsync(branch.id);
      },
    });
  };

  const handleSubmit = async (values: {
    code: string;
    name: string;
    phone: string;
    address: string;
    warehouseId?: string;
    isActive?: boolean;
  }) => {
    try {
      const payload = {
        code: values.code.trim().toUpperCase(),
        name: values.name.trim(),
        phone: values.phone.trim(),
        address: values.address.trim(),
        warehouseId: values.warehouseId || null,
        isActive: values.isActive ?? true,
      };

      if (editingBranch) {
        await updateMutation.mutateAsync({
          id: editingBranch.id,
          dto: payload,
        });
      } else {
        await createMutation.mutateAsync(payload);
      }
    } catch {
      // Handled by mutation onError
    }
  };

  const columns = [
    {
      title: t('branchesPage.colCode'),
      dataIndex: 'code',
      key: 'code',
      width: 150,
      render: (code: string) => (
        <Tag color="gold" className="font-mono font-bold text-xs px-2.5 py-0.5">
          {code}
        </Tag>
      ),
    },
    {
      title: t('branchesPage.colName'),
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: Branch) => (
        <div>
          <div className="font-semibold text-sushi-text text-sm">{name}</div>
          <div className="text-xs text-sushi-text-muted flex items-center gap-1 mt-0.5">
            <MapPin size={13} className="text-sushi-text-dim shrink-0" />
            <span>{record.address}</span>
          </div>
          <div className="text-2xs text-sushi-text-dim font-mono mt-0.5">
            Hotline: {record.phone}
          </div>
        </div>
      ),
    },
    {
      title: t('branchesPage.colWarehouse'),
      key: 'warehouse',
      width: 240,
      render: (_: unknown, record: Branch) => {
        if (!record.warehouse && !record.warehouseId) {
          return (
            <Tag
              color="warning"
              className="inline-flex items-center gap-1 text-2xs font-medium"
            >
              <WarningCircle size={13} weight="fill" />
              <span>{t('branchesPage.noWarehouseWarning')}</span>
            </Tag>
          );
        }
        return (
          <div>
            <span className="font-semibold text-sushi-gold text-xs block">
              {record.warehouse?.name || record.warehouseId}
            </span>
            {record.warehouse?.code && (
              <span className="text-2xs text-sushi-text-dim font-mono">
                {record.warehouse.code}
              </span>
            )}
          </div>
        );
      },
    },
    {
      title: t('branchesPage.colStats'),
      key: 'stats',
      width: 180,
      render: (_: unknown, record: Branch) => (
        <div className="text-xs space-y-0.5 font-mono">
          <div>
            <span className="text-sushi-text-muted">Phường/Xã: </span>
            <strong className="text-sushi-text">
              {record._count?.shippingRules ?? 0}
            </strong>
          </div>
          <div>
            <span className="text-sushi-text-muted">Đơn hàng: </span>
            <strong className="text-sushi-text">
              {record._count?.orders ?? 0}
            </strong>
          </div>
        </div>
      ),
    },
    {
      title: t('branchesPage.colStatus'),
      dataIndex: 'isActive',
      key: 'isActive',
      width: 140,
      align: 'center' as const,
      render: (isActive: boolean) => (
        <SushiStatusBadge
          variant={isActive ? 'success' : 'neutral'}
          label={isActive ? t('common.active') : t('common.inactive')}
        />
      ),
    },
    {
      title: t('branchesPage.colActions'),
      key: 'actions',
      width: 120,
      align: 'right' as const,
      render: (_: unknown, record: Branch) => (
        <SushiCardActions
          size="md"
          showTooltip
          className="justify-end"
          onEdit={() => handleOpenEdit(record)}
          onDelete={() => handleDelete(record)}
          editLabel={t('dashboard.edit')}
          deleteLabel={t('dashboard.delete')}
        />
      ),
    },
  ];

  return (
    <div className="space-y-4 pb-8">
      <SushiPageHeader
        title={t('branchesPage.title')}
        subtitle={t('branchesPage.subtitle')}
        extra={
          <Link href="/dashboard/shipping">
            <Button
              icon={<Truck size={15} />}
              className="rounded-lg h-9 px-3 text-xs font-medium"
            >
              {t('branchesPage.shippingRulesBtn')}
            </Button>
          </Link>
        }
      />

      {/* Architectural Metric Ledger Grid */}
      <SushiMetricGrid
        items={[
          {
            key: 'total',
            label: t('branchesPage.kpiTotal'),
            value: branches.length,
            subRight: t('branchesPage.branchesUnit'),
          },
          {
            key: 'active',
            label: t('branchesPage.kpiActive'),
            value: branches.filter((b) => b.isActive).length,
            valueClassName: 'text-emerald-400',
            subRight: t('common.active'),
          },
          {
            key: 'linked',
            label: t('branchesPage.kpiLinkedWarehouse'),
            value: branches.filter((b) => Boolean(b.warehouseId)).length,
            subRight: (
              <Link
                href="/dashboard/warehouses"
                className="text-sushi-text-muted hover:text-white hover:underline"
              >
                {t('warehousesPage.manageBtn')} →
              </Link>
            ),
          },
          {
            key: 'unlinked',
            label: t('branchesPage.kpiUnlinkedWarehouse'),
            value: unlinkedCount,
            valueClassName:
              unlinkedCount > 0 ? 'text-amber-400' : 'text-emerald-400',
            topRight: (
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  unlinkedCount > 0
                    ? 'bg-amber-400 animate-pulse'
                    : 'bg-emerald-500'
                }`}
              />
            ),
            subRight:
              unlinkedCount > 0
                ? t('branchesPage.needWarehouse')
                : t('dashboard.alertSafe'),
          },
        ]}
      />

      {/* Unified Panel: Search + List / Table */}
      <SushiDataPanel
        toolbarClassName="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
        toolbar={
          <>
            <div className="w-full sm:w-80">
              <Input
                prefix={<MagnifyingGlass size={15} className="text-sushi-text-dim mr-1" />}
                placeholder={t('branchesPage.searchPlaceholder')}
                allowClear
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="rounded-lg h-9 text-xs"
              />
            </div>
            <div className="text-2xs font-mono text-sushi-text-dim">
              {filteredBranches.length}/{branches.length} {t('branchesPage.branchesUnit')}
            </div>
          </>
        }
      >

        <div className="p-3 md:hidden">
          <SushiMobileCardList
            items={filteredBranches}
            pageSize={8}
            loading={loadingBranches}
            emptyState={
              <SushiEmptyState
                icon={<Storefront size={22} />}
                title={t('branchesPage.emptyTitle')}
                description={t('branchesPage.emptyDesc')}
              />
            }
            renderItem={(item) => (
              <SushiCardItem>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-1.5 py-0.5 rounded bg-sushi-surface border border-sushi-border font-mono font-semibold text-2xs text-sushi-text">
                        {item.code}
                      </span>
                      <SushiStatusBadge
                        size="xs"
                        variant={item.isActive ? 'success' : 'neutral'}
                        label={item.isActive ? t('common.active') : t('common.inactive')}
                      />
                    </div>
                    <h4 className="text-sm font-semibold text-sushi-text mt-1.5 truncate">
                      {item.name}
                    </h4>
                    <p className="text-xs text-sushi-text-muted mt-1 flex items-start gap-1">
                      <MapPin size={13} className="shrink-0 mt-0.5 text-sushi-text-dim" />
                      <span>{item.address}</span>
                    </p>
                    <p className="text-2xs text-sushi-text-dim font-mono mt-1">
                      SĐT: {item.phone}
                    </p>
                  </div>
                  <SushiCardActions
                    onEdit={() => handleOpenEdit(item)}
                    onDelete={() => handleDelete(item)}
                  />
                </div>

                <div className="mt-3 pt-2.5 border-t border-sushi-border/60 flex items-center justify-between text-2xs">
                  <div className="truncate">
                    <span className="text-sushi-text-muted">{t('branchesPage.colWarehouse')}: </span>
                    {item.warehouse ? (
                      <strong className="text-sushi-text font-medium">
                        {item.warehouse.name} ({item.warehouse.code})
                      </strong>
                    ) : (
                      <span className="text-amber-400 font-semibold">
                        {t('branchesPage.noWarehouseWarning')}
                      </span>
                    )}
                  </div>
                  <span className="text-sushi-text-dim font-mono shrink-0 ml-2">
                    {item._count?.orders ?? 0} đơn
                  </span>
                </div>
              </SushiCardItem>
            )}
          />
        </div>

        <div className="hidden md:block">
          <Table
            rowKey="id"
            columns={columns}
            dataSource={filteredBranches}
            loading={loadingBranches}
            scroll={{ x: 'max-content' }}
            pagination={{ pageSize: 15, showSizeChanger: false }}
            locale={{
              emptyText: (
                <SushiEmptyState
                  icon={<Storefront size={22} />}
                  title={t('branchesPage.emptyTitle')}
                  description={t('branchesPage.emptyDesc')}
                />
              ),
            }}
          />
        </div>
      </SushiDataPanel>

      {/* Mobile FAB */}
      <SushiFloatingButton
        onClick={handleOpenCreate}
        label={t('branchesPage.addBtn')}
      />

      <SushiSaveBar
        desktopOnly
        enableShortcut={false}
        onSave={handleOpenCreate}
        saveLabel={t('branchesPage.addBtn')}
        icon={<Plus size={15} weight="bold" />}
      />

      {/* Modal Tạo / Sửa Chi Nhánh */}
      <ResponsiveModalDrawer
        open={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingBranch(null);
        }}
        title={
          editingBranch
            ? t('branchesPage.modalEditTitle')
            : t('branchesPage.modalCreateTitle')
        }
        footer={
          <SushiModalFooter
            onCancel={() => {
              setIsModalOpen(false);
              setEditingBranch(null);
            }}
            cancelText={t('common.cancel')}
            submitText={editingBranch ? t('dashboard.saveChanges') : t('common.create')}
            submitHtmlType="submit"
            submitForm={BRANCH_FORM_ID}
            loading={createMutation.isPending || updateMutation.isPending}
          />
        }
      >
        {isModalOpen && (
          <BranchFormBody
            key={editingBranch?.id ?? 'new'}
            editingBranch={editingBranch}
            warehouses={warehouses}
            loadingWarehouses={loadingWarehouses}
            onSubmitValues={handleSubmit}
          />
        )}
      </ResponsiveModalDrawer>
    </div>
  );
}
