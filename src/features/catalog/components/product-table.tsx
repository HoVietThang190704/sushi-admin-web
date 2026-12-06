'use client';

import React, { useState } from 'react';
import {
  Table,
  Typography,
  ForkKnife,
  SushiMobileCardList,
  SushiCardItem,
  SushiCardActions,
  SushiStatusBadge,
  SushiEmptyState,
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
          <Text strong className="text-sushi-text block text-sm font-sans">
            {name}
          </Text>
          <div className="flex items-center space-x-2 text-2xs text-sushi-text-dim font-mono mt-0.5">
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
        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-sushi-surface border border-sushi-border text-sushi-text-muted">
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
        <span className="text-sushi-text font-bold font-mono text-sm">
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
        <SushiStatusBadge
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
        <SushiCardActions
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
      <SushiMobileCardList
        items={products}
        pageSize={8}
        loading={loading}
        emptyState={
          <SushiEmptyState
            isCard
            icon={<ForkKnife size={26} />}
            title={t('dashboard.noDataTitle')}
            description={t('dashboard.noProductsDesc')}
          />
        }
        renderItem={(product) => (
          <SushiCardItem className="cursor-pointer hover:border-sushi-gold/50 transition-all active:scale-[0.99]">
            <div onClick={() => setSelectedProduct(product)}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-0.5">
                  <h4 className="text-sm font-bold text-sushi-text truncate leading-snug">
                    {product.name}
                  </h4>
                  <div className="text-2xs text-sushi-text-muted truncate">
                    {product.category?.name || t('common.uncategorized')}
                  </div>
                  <div className="text-2xs text-sushi-text-dim font-mono truncate">
                    SKU: {product.sku}
                  </div>
                </div>

                <SushiCardActions
                  onView={() => setSelectedProduct(product)}
                  onEdit={onEdit ? () => onEdit(product) : undefined}
                  onDelete={onDelete ? () => onDelete(product) : undefined}
                  viewLabel={t('ordersPage.detailBtn')}
                  editLabel={t('dashboard.edit')}
                  deleteLabel={t('dashboard.delete')}
                />
              </div>

              <div className="mt-3 pt-2.5 border-t border-sushi-border/60 flex items-center justify-between gap-2">
                <SushiStatusBadge
                  size="xs"
                  variant={product.isActive ? 'success' : 'neutral'}
                  label={product.isActive ? t('common.active') : t('common.inactive')}
                />

                <span className="text-sm font-bold text-sushi-gold font-mono shrink-0">
                  {formatCurrency(product.sellingPrice)}
                </span>
              </div>
            </div>
          </SushiCardItem>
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
              <SushiEmptyState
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
