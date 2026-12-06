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
  Switch,
  App,
  Plus,
  MapPin,
  Package,
  Storefront,
  MagnifyingGlass,
  Database,
} from '@/components/ui';
import {
  Warehouse,
  useWarehouses,
  useCreateWarehouse,
  useUpdateWarehouse,
  useDeleteWarehouse,
} from '@/features/inventory';
import { useTranslation } from '@/lib/i18n';

const WAREHOUSE_FORM_ID = 'warehouse-management-form';

function WarehouseFormBody({
  editingWarehouse,
  onSubmitValues,
}: {
  editingWarehouse: Warehouse | null;
  onSubmitValues: (values: {
    code: string;
    name: string;
    address?: string;
    isActive?: boolean;
  }) => Promise<void>;
}) {
  const { t } = useTranslation();
  const [form] = Form.useForm();

  return (
    <Form
      id={WAREHOUSE_FORM_ID}
      form={form}
      layout="vertical"
      className="mt-2"
      onFinish={onSubmitValues}
      initialValues={
        editingWarehouse
          ? {
              code: editingWarehouse.code,
              name: editingWarehouse.name,
              address: editingWarehouse.address || '',
              isActive: editingWarehouse.isActive,
            }
          : {
              code: '',
              name: '',
              address: '',
              isActive: true,
            }
      }
    >
      <Form.Item
        name="code"
        label={t('warehousesPage.formCodeLabel')}
        rules={[
          { required: true, message: t('warehousesPage.formCodeRequired') },
        ]}
      >
        <Input
          placeholder={t('warehousesPage.formCodePlaceholder')}
          className="font-mono uppercase"
        />
      </Form.Item>

      <Form.Item
        name="name"
        label={t('warehousesPage.formNameLabel')}
        rules={[
          { required: true, message: t('warehousesPage.formNameRequired') },
        ]}
      >
        <Input placeholder={t('warehousesPage.formNamePlaceholder')} />
      </Form.Item>

      <Form.Item
        name="address"
        label={t('warehousesPage.formAddressLabel')}
        className={editingWarehouse ? undefined : 'mb-0'}
      >
        <Input placeholder={t('warehousesPage.formAddressPlaceholder')} />
      </Form.Item>

      {editingWarehouse && (
        <Form.Item
          name="isActive"
          label={t('warehousesPage.formActiveLabel')}
          valuePropName="checked"
          className="mb-0"
        >
          <Switch />
        </Form.Item>
      )}
    </Form>
  );
}

export function WarehouseManagementView() {
  const { modal } = App.useApp();
  const { t } = useTranslation();

  const { data: warehouses = [], isLoading } = useWarehouses();
  const createMutation = useCreateWarehouse();
  const updateMutation = useUpdateWarehouse();
  const deleteMutation = useDeleteWarehouse();

  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWarehouse, setEditingWarehouse] = useState<Warehouse | null>(null);

  const filteredWarehouses = useMemo(() => {
    if (!search.trim()) return warehouses;
    const q = search.toLowerCase().trim();
    return warehouses.filter(
      (w) =>
        w.code.toLowerCase().includes(q) ||
        w.name.toLowerCase().includes(q) ||
        (w.address && w.address.toLowerCase().includes(q)),
    );
  }, [warehouses, search]);

  const totalLinkedBranches = useMemo(() => {
    return warehouses.reduce(
      (sum, w) => sum + (w._count?.branches ?? w.branches?.length ?? 0),
      0,
    );
  }, [warehouses]);

  const totalStockItems = useMemo(() => {
    return warehouses.reduce((sum, w) => sum + (w._count?.stocks ?? 0), 0);
  }, [warehouses]);

  const handleOpenCreate = () => {
    setEditingWarehouse(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (warehouse: Warehouse) => {
    setEditingWarehouse(warehouse);
    setIsModalOpen(true);
  };

  const handleDelete = (warehouse: Warehouse) => {
    modal.confirm({
      title: t('warehousesPage.deleteConfirmTitle'),
      content: `${warehouse.name} (${warehouse.code})`,
      okText: t('common.delete'),
      cancelText: t('common.cancel'),
      okType: 'danger',
      onOk: async () => {
        await deleteMutation.mutateAsync(warehouse.id);
      },
    });
  };

  const handleSubmit = async (values: {
    code: string;
    name: string;
    address?: string;
    isActive?: boolean;
  }) => {
    try {
      if (editingWarehouse) {
        await updateMutation.mutateAsync({
          id: editingWarehouse.id,
          dto: {
            code: values.code.trim().toUpperCase(),
            name: values.name.trim(),
            address: values.address?.trim() || null,
            isActive: values.isActive,
          },
        });
      } else {
        await createMutation.mutateAsync({
          code: values.code.trim().toUpperCase(),
          name: values.name.trim(),
          address: values.address?.trim() || undefined,
        });
      }
      setIsModalOpen(false);
      setEditingWarehouse(null);
    } catch {
      // Handled by mutation onError
    }
  };

  const columns = [
    {
      title: t('warehousesPage.colCode'),
      dataIndex: 'code',
      key: 'code',
      width: 150,
      render: (code: string) => (
        <span className="px-2 py-0.5 rounded bg-sushi-surface border border-sushi-border font-mono font-semibold text-xs text-sushi-text">
          {code}
        </span>
      ),
    },
    {
      title: t('warehousesPage.colName'),
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: Warehouse) => (
        <div>
          <div className="font-semibold text-sushi-text text-sm">{name}</div>
          <div className="text-xs text-sushi-text-dim flex items-center gap-1 mt-0.5">
            <MapPin size={12} className="shrink-0" />
            <span>{record.address || t('warehousesPage.noAddress')}</span>
          </div>
        </div>
      ),
    },
    {
      title: t('warehousesPage.colBranches'),
      key: 'branches',
      width: 240,
      render: (_: unknown, record: Warehouse) => {
        const list = record.branches || [];
        const count = record._count?.branches ?? list.length;
        if (count === 0) {
          return (
            <span className="text-xs text-sushi-text-dim">
              {t('warehousesPage.noLinkedBranches')}
            </span>
          );
        }
        return (
          <div className="flex flex-wrap gap-1">
            {list.length > 0 ? (
              list.map((b) => (
                <span
                  key={b.id}
                  className="px-2 py-0.5 rounded bg-sushi-surface border border-sushi-border text-2xs font-mono text-sushi-text-muted"
                >
                  {b.name} ({b.code})
                </span>
              ))
            ) : (
              <span className="px-2 py-0.5 rounded bg-sushi-surface border border-sushi-border text-xs font-mono text-sushi-text-muted">
                {count} {t('warehousesPage.branchesUnit')}
              </span>
            )}
          </div>
        );
      },
    },
    {
      title: t('warehousesPage.colStocksCount'),
      key: 'stocksCount',
      width: 150,
      align: 'center' as const,
      render: (_: unknown, record: Warehouse) => (
        <span className="font-mono font-medium text-xs text-sushi-text">
          {record._count?.stocks ?? 0} {t('warehousesPage.ingredientsUnit')}
        </span>
      ),
    },
    {
      title: t('warehousesPage.colStatus'),
      dataIndex: 'isActive',
      key: 'isActive',
      width: 130,
      align: 'center' as const,
      render: (isActive: boolean) => (
        <SushiStatusBadge
          variant={isActive ? 'success' : 'neutral'}
          label={isActive ? t('common.active') : t('common.inactive')}
        />
      ),
    },
    {
      title: t('warehousesPage.colActions'),
      key: 'actions',
      width: 110,
      align: 'right' as const,
      render: (_: unknown, record: Warehouse) => (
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
        title={t('warehousesPage.title')}
        subtitle={t('warehousesPage.subtitle')}
        extra={
          <Link href="/dashboard/inventory">
            <Button
              icon={<Package size={15} />}
              className="rounded-lg h-9 px-3 text-xs font-medium"
            >
              {t('warehousesPage.viewStockBtn')}
            </Button>
          </Link>
        }
      />

      {/* Architectural Metric Ledger Grid */}
      <SushiMetricGrid
        items={[
          {
            key: 'total',
            label: t('warehousesPage.kpiTotal'),
            value: warehouses.length,
            subRight: t('warehousesPage.warehousesUnit'),
          },
          {
            key: 'active',
            label: t('warehousesPage.kpiActive'),
            value: warehouses.filter((w) => w.isActive).length,
            valueClassName: 'text-emerald-400',
            subRight: t('common.active'),
          },
          {
            key: 'linked',
            label: t('warehousesPage.kpiLinkedBranches'),
            value: totalLinkedBranches,
            subRight: (
              <Link
                href="/dashboard/branches"
                className="text-sushi-text-muted hover:text-white hover:underline"
              >
                {t('warehousesPage.manageBranchesLink')} →
              </Link>
            ),
          },
          {
            key: 'stocks',
            label: t('warehousesPage.kpiTrackedStocks'),
            value: totalStockItems,
            subRight: 'SKU',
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
                placeholder={t('warehousesPage.searchPlaceholder')}
                allowClear
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="rounded-lg h-9 text-xs"
              />
            </div>
            <div className="text-2xs font-mono text-sushi-text-dim">
              {filteredWarehouses.length}/{warehouses.length} {t('warehousesPage.warehousesUnit')}
            </div>
          </>
        }
      >

        <div className="p-3 md:hidden">
          <SushiMobileCardList
            items={filteredWarehouses}
            pageSize={8}
            loading={isLoading}
            emptyState={
              <SushiEmptyState
                icon={<Database size={22} />}
                title={t('warehousesPage.emptyTitle')}
                description={t('warehousesPage.emptyDesc')}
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
                    <div className="text-xs text-sushi-text-dim flex items-center gap-1 mt-1">
                      <MapPin size={12} className="shrink-0" />
                      <span className="truncate">
                        {item.address || t('warehousesPage.noAddress')}
                      </span>
                    </div>
                  </div>

                  <SushiCardActions
                    onEdit={() => handleOpenEdit(item)}
                    onDelete={() => handleDelete(item)}
                    editLabel={t('dashboard.edit')}
                    deleteLabel={t('dashboard.delete')}
                  />
                </div>

                <div className="mt-3 pt-2.5 border-t border-sushi-border/60 flex items-center justify-between text-2xs font-mono text-sushi-text-dim">
                  <span className="flex items-center gap-1">
                    <Storefront size={13} />
                    <span>
                      {item._count?.branches ?? item.branches?.length ?? 0}{' '}
                      {t('warehousesPage.branchesUnit')}
                    </span>
                  </span>
                  <span className="text-sushi-text font-medium">
                    {item._count?.stocks ?? 0} {t('warehousesPage.ingredientsUnit')}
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
            dataSource={filteredWarehouses}
            loading={isLoading}
            scroll={{ x: 'max-content' }}
            pagination={{ pageSize: 15, showSizeChanger: false }}
            locale={{
              emptyText: (
                <SushiEmptyState
                  icon={<Database size={22} />}
                  title={t('warehousesPage.emptyTitle')}
                  description={t('warehousesPage.emptyDesc')}
                />
              ),
            }}
          />
        </div>
      </SushiDataPanel>

      <SushiFloatingButton
        onClick={handleOpenCreate}
        ariaLabel={t('warehousesPage.addBtn')}
      />

      <SushiSaveBar
        desktopOnly
        enableShortcut={false}
        onSave={handleOpenCreate}
        saveLabel={t('warehousesPage.addBtn')}
        icon={<Plus size={15} weight="bold" />}
      />

      <ResponsiveModalDrawer
        title={
          editingWarehouse
            ? t('warehousesPage.modalEditTitle')
            : t('warehousesPage.modalCreateTitle')
        }
        open={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingWarehouse(null);
        }}
        footer={
          <SushiModalFooter
            onCancel={() => {
              setIsModalOpen(false);
              setEditingWarehouse(null);
            }}
            cancelText={t('common.cancel')}
            submitText={editingWarehouse ? t('dashboard.saveChanges') : t('common.create')}
            submitHtmlType="submit"
            submitForm={WAREHOUSE_FORM_ID}
            loading={createMutation.isPending || updateMutation.isPending}
          />
        }
      >
        {isModalOpen && (
          <WarehouseFormBody
            key={editingWarehouse?.id ?? 'new'}
            editingWarehouse={editingWarehouse}
            onSubmitValues={handleSubmit}
          />
        )}
      </ResponsiveModalDrawer>
    </div>
  );
}
