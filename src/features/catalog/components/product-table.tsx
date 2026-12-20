'use client';

import React, { useState } from 'react';
import {
  Table,
  Typography,
  ForkKnife,
  AdminMobileCardList,
  AdminCardItem,
  AdminCardActions,
  AdminStatusBadge,
  AdminEmptyState,
} from '@/components/ui';
import { Product } from '../types';
import { ProductDetailModal } from './product-detail-modal';
import { useTranslation } from '@/lib/i18n';
import { useFormatCurrency } from '@/lib/hooks/use-format-currency';

const { Text } = Typography;

interface ProductTableProps {
  products: Product[];
  loading?: boolean;
  onEdit?: (product: Product) => void;
  onDelete?: (product: Product) => void;
}

export function ProductTable({ products, loading, onEdit, onDelete }: ProductTableProps) {
  const { t } = useTranslation();
  const { formatCurrency } = useFormatCurrency();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const columns = [
    {
      title: t('dashboard.productTableName'),
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: Product) => (
        <div className="py-1">
          <Text strong className="text-admin-text block text-sm font-sans">
            {name}
          </Text>
          <div className="flex items-center space-x-2 text-2xs text-admin-text-dim font-mono mt-0.5">
            <span>SKU: {record.sku}</span>
            {record.barcode && (
              <>
                <span>·</span>
                <span>Barcode: {record.barcode}</span>
              </>
            )}
          </div>
        </div>
      ),
    },
    {
      title: t('dashboard.productTableCategory'),
      key: 'category',
      width: 170,
      render: (_: unknown, record: Product) => (
        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-admin-surface border border-admin-border text-admin-text-muted">
          {record.category?.name || t('common.uncategorized')}
        </span>
      ),
    },
    {
      title: t('dashboard.productTablePrice'),
      dataIndex: 'sellingPrice',
      key: 'sellingPrice',
      width: 140,
      render: (price: number | string) => (
        <span className="text-admin-text font-bold font-mono text-sm">
          {formatCurrency(price)}
        </span>
      ),
    },
    {
      title: t('dashboard.productTableStatus'),
      dataIndex: 'isActive',
      key: 'isActive',
      width: 140,
      render: (isActive: boolean) => (
        <AdminStatusBadge
          variant={isActive ? 'success' : 'neutral'}
          label={isActive ? t('common.active') : t('common.inactive')}
        />
      ),
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: 140,
      align: 'right' as const,
      render: (_: unknown, record: Product) => (
        <AdminCardActions
          size="md"
          showTooltip
          className="justify-end"
          onView={() => setSelectedProduct(record)}
          onEdit={onEdit ? () => onEdit(record) : undefined}
          onDelete={onDelete ? () => onDelete(record) : undefined}
          viewLabel={t('ordersPage.detailBtn')}
          editLabel={t('dashboard.edit')}
          deleteLabel={t('dashboard.delete')}
        />
      ),
    },
  ];

  return (
    <>
      {/* 1. Giao diện Mobile Card List (< md) */}
      <AdminMobileCardList
        items={products}
        pageSize={8}
        loading={loading}
        emptyState={
          <AdminEmptyState
            isCard
            icon={<ForkKnife size={26} />}
            title={t('dashboard.noDataTitle')}
            description={t('dashboard.noProductsDesc')}
          />
        }
        renderItem={(product) => (
          <AdminCardItem className="cursor-pointer hover:border-admin-gold/50 transition-all active:scale-[0.99]">
            <div onClick={() => setSelectedProduct(product)}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-0.5">
                  <h4 className="text-sm font-bold text-admin-text truncate leading-snug">
                    {product.name}
                  </h4>
                  <div className="text-2xs text-admin-text-muted truncate">
                    {product.category?.name || t('common.uncategorized')}
                  </div>
                  <div className="text-2xs text-admin-text-dim font-mono truncate">
                    SKU: {product.sku}
                  </div>
                </div>

                <AdminCardActions
                  onView={() => setSelectedProduct(product)}
                  onEdit={onEdit ? () => onEdit(product) : undefined}
                  onDelete={onDelete ? () => onDelete(product) : undefined}
                  viewLabel={t('ordersPage.detailBtn')}
                  editLabel={t('dashboard.edit')}
                  deleteLabel={t('dashboard.delete')}
                />
              </div>

              <div className="mt-3 pt-2.5 border-t border-admin-border/60 flex items-center justify-between gap-2">
                <AdminStatusBadge
                  size="xs"
                  variant={product.isActive ? 'success' : 'neutral'}
                  label={product.isActive ? t('common.active') : t('common.inactive')}
                />

                <span className="text-sm font-bold text-admin-gold font-mono shrink-0">
                  {formatCurrency(product.sellingPrice)}
                </span>
              </div>
            </div>
          </AdminCardItem>
        )}
      />

      {/* 2. Giao diện Desktop Table (>= md) */}
      <div className="hidden md:block">
        <Table
          loading={loading}
          dataSource={products}
          columns={columns}
          rowKey="id"
          onRow={(record) => ({
            onClick: () => setSelectedProduct(record),
            className: 'cursor-pointer transition-colors',
          })}
          pagination={{
            pageSize: 15,
            showSizeChanger: false,
          }}
          scroll={{ x: 'max-content' }}
          locale={{
            emptyText: (
              <AdminEmptyState
                icon={<ForkKnife size={26} />}
                title={t('dashboard.noDataTitle')}
                description={t('dashboard.noProductsDesc')}
              />
            ),
          }}
        />
      </div>

      {/* 3. Modal / Bottom Sheet Chi tiết món ăn */}
      <ProductDetailModal
        product={selectedProduct}
        open={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        onEdit={onEdit}
      />
    </>
  );
}
