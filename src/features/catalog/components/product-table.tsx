'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import {
  Table,
  Pagination,
  Typography,
  ForkKnife,
  PencilSimple,
  Trash,
  AdminMobileCardList,
  AdminCardItem,
  AdminCardActions,
  AdminStatusBadge,
  AdminEmptyState,
  StorefrontProductCard,
  isRenderableImageUrl,
} from '@/components/ui';
import { Product } from '../types';
import { ProductDetailModal } from './product-detail-modal';
import { useTranslation } from '@/lib/i18n';
import { useFormatCurrency } from '@/lib/hooks/use-format-currency';

const { Text } = Typography;
const STOREFRONT_GRID_PAGE_SIZE = 15;

export type ProductViewMode = 'table' | 'storefront';

interface ProductTableProps {
  products: Product[];
  loading?: boolean;
  viewMode?: ProductViewMode;
  resetKey?: string;
  onEdit?: (product: Product) => void;
  onDelete?: (product: Product) => void;
}

export function ProductTable({
  products,
  loading,
  viewMode = 'table',
  resetKey,
  onEdit,
  onDelete,
}: ProductTableProps) {
  const { t } = useTranslation();
  const { formatCurrency } = useFormatCurrency();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const scopeKey = resetKey ?? String(products.length);
  const [gridPagination, setGridPagination] = useState({
    scopeKey,
    page: 1,
  });
  const [tablePagination, setTablePagination] = useState({
    scopeKey,
    page: 1,
  });

  const totalGridPages = Math.max(
    1,
    Math.ceil(products.length / STOREFRONT_GRID_PAGE_SIZE),
  );
  const rawGridPage =
    gridPagination.scopeKey === scopeKey ? gridPagination.page : 1;
  const activeGridPage = Math.min(Math.max(1, rawGridPage), totalGridPages);

  const totalTablePages = Math.max(1, Math.ceil(products.length / 15));
  const rawTablePage =
    tablePagination.scopeKey === scopeKey ? tablePagination.page : 1;
  const activeTablePage = Math.min(Math.max(1, rawTablePage), totalTablePages);

  const pagedGridProducts = useMemo(() => {
    const start = (activeGridPage - 1) * STOREFRONT_GRID_PAGE_SIZE;
    return products.slice(start, start + STOREFRONT_GRID_PAGE_SIZE);
  }, [products, activeGridPage]);

  const columns = [
    {
      title: t('dashboard.productTableName'),
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: Product) => {
        const hasThumb = isRenderableImageUrl(record.imageUrl);
        return (
          <div className="py-0.5 flex items-center gap-3">
            <div className="w-9 h-11 rounded-md overflow-hidden border border-admin-border bg-admin-surface flex items-center justify-center shrink-0">
              {hasThumb ? (
                <Image
                  src={record.imageUrl!}
                  alt={name}
                  width={36}
                  height={44}
                  unoptimized
                  className="w-full h-full object-cover"
                />
              ) : (
                <ForkKnife size={15} className="text-admin-text-dim" />
              )}
            </div>
            <div className="min-w-0">
              <Text strong className="text-admin-text block text-sm font-sans truncate">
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
          </div>
        );
      },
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
      {viewMode === 'storefront' ? (
        /* Chế độ Lưới Card Storefront (khớp 1:1 giao diện trang Thực đơn khách hàng) */
        loading ? (
          <div className="py-14 text-center text-xs text-admin-text-dim font-mono">
            {t('common.loading')}
          </div>
        ) : products.length === 0 ? (
          <AdminEmptyState
            icon={<ForkKnife size={26} />}
            title={t('dashboard.noDataTitle')}
            description={t('dashboard.noProductsDesc')}
          />
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
              {pagedGridProducts.map((product) => (
                <StorefrontProductCard
                  key={product.id}
                  name={product.name}
                  sellingPrice={product.sellingPrice}
                  imageUrl={product.imageUrl}
                  categoryName={product.category?.name}
                  isActive={product.isActive}
                  viewport="responsive"
                  onClick={() => setSelectedProduct(product)}
                  actionOverlay={
                    (onEdit || onDelete) && (
                      <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                        {onEdit && (
                          <button
                            type="button"
                            onClick={() => onEdit(product)}
                            title={t('dashboard.edit')}
                            aria-label={t('dashboard.edit')}
                            className="size-7 rounded-[4px] bg-black/75 hover:bg-black text-amber-200 border border-amber-100/30 flex items-center justify-center transition-colors cursor-pointer backdrop-blur-xs"
                          >
                            <PencilSimple size={13} weight="bold" />
                          </button>
                        )}
                        {onDelete && (
                          <button
                            type="button"
                            onClick={() => onDelete(product)}
                            title={t('dashboard.delete')}
                            aria-label={t('dashboard.delete')}
                            className="size-7 rounded-[4px] bg-black/75 hover:bg-red-950/90 text-red-300 border border-red-400/30 flex items-center justify-center transition-colors cursor-pointer backdrop-blur-xs"
                          >
                            <Trash size={13} />
                          </button>
                        )}
                      </div>
                    )
                  }
                />
              ))}
            </div>

            {products.length > STOREFRONT_GRID_PAGE_SIZE && (
              <div className="flex items-center justify-between pt-3 border-t border-admin-border/70">
                <span className="text-2xs text-admin-text-dim font-mono">
                  {t('ordersPage.pageLabel')} {activeGridPage}/{totalGridPages} ·{' '}
                  {products.length} {t('common.itemsCount')}
                </span>
                <Pagination
                  simple
                  current={activeGridPage}
                  total={products.length}
                  pageSize={STOREFRONT_GRID_PAGE_SIZE}
                  onChange={(nextPage) =>
                    setGridPagination({ scopeKey, page: nextPage })
                  }
                  size="small"
                />
              </div>
            )}
          </div>
        )
      ) : (
        <>
          {/* 1. Giao diện Mobile Card List (< md) */}
          <AdminMobileCardList
            items={products}
            pageSize={8}
            resetKey={scopeKey}
            loading={loading}
            emptyState={
              <AdminEmptyState
                isCard
                icon={<ForkKnife size={26} />}
                title={t('dashboard.noDataTitle')}
                description={t('dashboard.noProductsDesc')}
              />
            }
            renderItem={(product) => {
              const hasThumb = isRenderableImageUrl(product.imageUrl);
              return (
                <AdminCardItem className="cursor-pointer hover:border-admin-gold/50 transition-all active:scale-[0.99]">
                  <div onClick={() => setSelectedProduct(product)}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        <div className="w-10 h-12 rounded-lg overflow-hidden border border-admin-border bg-admin-surface flex items-center justify-center shrink-0">
                          {hasThumb ? (
                            <Image
                              src={product.imageUrl!}
                              alt={product.name}
                              width={40}
                              height={48}
                              unoptimized
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ForkKnife size={16} className="text-admin-text-dim" />
                          )}
                        </div>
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
                        label={
                          product.isActive
                            ? t('common.active')
                            : t('common.inactive')
                        }
                      />

                      <span className="text-sm font-bold text-admin-gold font-mono shrink-0">
                        {formatCurrency(product.sellingPrice)}
                      </span>
                    </div>
                  </div>
                </AdminCardItem>
              );
            }}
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
                current: activeTablePage,
                pageSize: 15,
                showSizeChanger: false,
                onChange: (nextPage) =>
                  setTablePagination({ scopeKey, page: nextPage }),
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
        </>
      )}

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
