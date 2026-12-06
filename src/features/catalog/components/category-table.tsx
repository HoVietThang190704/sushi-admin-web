'use client';

import React, { useState } from 'react';
import {
  Table,
  Typography,
  SquaresFour,
  Copy,
  Tooltip,
  message,
  SushiMobileCardList,
  SushiCardItem,
  SushiCardActions,
  SushiStatusBadge,
  SushiEmptyState,
} from '@/components/ui';
import { DotsSixVertical } from '@phosphor-icons/react';
import { startPointerListDrag } from '@/lib/hooks/use-pointer-reorder';
import { Category } from '../types';
import { CategoryDetailModal } from './category-detail-modal';
import { useTranslation } from '@/lib/i18n';

const { Text } = Typography;

interface CategoryTableProps {
  categories: Category[];
  loading?: boolean;
  onEdit?: (category: Category) => void;
  onDelete?: (category: Category) => void;
  onReorder?: (reorderedCategories: Category[]) => void;
}

export function CategoryTable({
  categories,
  loading,
  onEdit,
  onDelete,
  onReorder,
}: CategoryTableProps) {
  const { t } = useTranslation();
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [draggedCategories, setDraggedCategories] = useState<Category[] | null>(null);
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  const displayCategories = draggedCategories ?? categories;

  const handleCopyId = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(id);
    message.success(`${t('dashboard.copied')}: ${id.slice(0, 8)}...`);
  };

  const handlePointerDragStart = (
    e: React.PointerEvent<HTMLDivElement>,
    startIndex: number,
  ) => {
    if (!onReorder) return;

    startPointerListDrag({
      event: e,
      startIndex,
      items: categories,
      itemSelector: '[data-category-dnd-index]',
      indexAttribute: 'data-category-dnd-index',
      onDragStateChange: (dIdx, oIdx) => {
        setDraggedIdx(dIdx);
        setDragOverIdx(oIdx);
      },
      onPreviewChange: (reordered) => {
        setDraggedCategories(reordered);
      },
      onFinish: (reordered, hasChanged) => {
        setDraggedCategories(null);
        if (hasChanged) {
          onReorder(reordered);
        }
      },
    });
  };

  const columns = [
    ...(onReorder
      ? [
          {
            title: t('dashboard.categoryTableOrder'),
            key: 'sortOrder',
            width: 96,
            render: (_: unknown, _record: Category, index: number) => (
              <div
                className="flex items-center gap-2 py-1"
                onClick={(e) => e.stopPropagation()}
              >
                <div
                  onPointerDown={(e) => handlePointerDragStart(e, index)}
                  style={{ touchAction: 'none' }}
                  className="text-sushi-text-muted hover:text-sushi-gold transition-colors cursor-grab active:cursor-grabbing p-1 -ml-1 rounded-md hover:bg-white/5 select-none"
                  title={t('dashboard.categoryDragHint')}
                >
                  <DotsSixVertical size={18} weight="bold" />
                </div>
                <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md text-2xs font-mono font-bold bg-sushi-gold/15 text-sushi-gold border border-sushi-gold/30">
                  #{index + 1}
                </span>
              </div>
            ),
          },
        ]
      : []),
    {
      title: t('dashboard.categoryTableName'),
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Category) => (
        <div className="py-1 min-w-0">
          <Text strong className="text-sushi-text block text-sm font-sans">
            {text}
          </Text>
          <div className="flex items-center space-x-1.5 text-2xs text-sushi-text-dim font-mono mt-0.5">
            <span>ID: {record.id.slice(0, 8)}...</span>
            <Tooltip title={t('dashboard.copied')}>
              <button
                type="button"
                onClick={(e) => handleCopyId(record.id, e)}
                className="hover:text-sushi-text transition-colors p-0.5 cursor-pointer"
                aria-label="Copy UUID"
              >
                <Copy size={12} />
              </button>
            </Tooltip>
          </div>
        </div>
      ),
    },
    {
      title: t('dashboard.categoryTableCount'),
      key: 'productsCount',
      width: 160,
      render: (_: unknown, record: Category) => {
        const count = record._count?.products || 0;
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold font-mono bg-blue-500/10 border border-blue-500/25 text-blue-400">
            {count} {t('common.itemsCount')}
          </span>
        );
      },
    },
    {
      title: t('dashboard.categoryTableStatus'),
      key: 'status',
      width: 170,
      render: () => (
        <SushiStatusBadge variant="success" label={t('common.active')} />
      ),
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: 140,
      align: 'right' as const,
      render: (_: unknown, record: Category) => (
        <SushiCardActions
          size="md"
          showTooltip
          className="justify-end"
          onView={() => setSelectedCategory(record)}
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
        items={displayCategories}
        pageSize={20}
        loading={loading}
        emptyState={
          <SushiEmptyState
            isCard
            icon={<SquaresFour size={24} />}
            title={t('dashboard.noDataTitle')}
            description={t('dashboard.noCategoriesDesc')}
          />
        }
        renderItem={(category, index) => {
          const count = category._count?.products || 0;
          const isDragging = draggedIdx === index;
          const isDragOver = dragOverIdx === index;

          return (
            <div data-category-dnd-index={index}>
              <SushiCardItem
                className={`cursor-pointer transition-all select-none ${
                  isDragging
                    ? 'opacity-45 scale-[0.98] border-dashed border-sushi-gold'
                    : isDragOver
                      ? 'border-sushi-gold ring-2 ring-sushi-gold/40 bg-sushi-gold/5'
                      : 'hover:border-sushi-gold/50 active:scale-[0.99]'
                }`}
              >
                <div onClick={() => setSelectedCategory(category)}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center space-x-2.5 min-w-0">
                      {onReorder && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          onPointerDown={(e) => handlePointerDragStart(e, index)}
                          style={{ touchAction: 'none' }}
                          className="text-sushi-text-muted hover:text-sushi-gold transition-colors shrink-0 cursor-grab active:cursor-grabbing p-1.5 -ml-1.5 rounded-lg hover:bg-white/5"
                          title={t('dashboard.categoryDragHint')}
                        >
                          <DotsSixVertical size={18} weight="bold" />
                        </div>
                      )}

                      <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md text-2xs font-mono font-bold bg-sushi-gold/15 text-sushi-gold border border-sushi-gold/30 shrink-0">
                        #{index + 1}
                      </span>

                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-sushi-text truncate">
                          {category.name}
                        </h4>
                        <div className="flex items-center space-x-1.5 text-2xs text-sushi-text-dim font-mono mt-0.5">
                          <span>ID: {category.id.slice(0, 8)}...</span>
                          <button
                            type="button"
                            onClick={(e) => handleCopyId(category.id, e)}
                            className="hover:text-sushi-text transition-colors p-0.5 cursor-pointer"
                            aria-label="Copy UUID"
                          >
                            <Copy size={11} />
                          </button>
                        </div>
                      </div>
                    </div>

                    <SushiCardActions
                      onView={() => setSelectedCategory(category)}
                      onEdit={onEdit ? () => onEdit(category) : undefined}
                      onDelete={onDelete ? () => onDelete(category) : undefined}
                      viewLabel={t('ordersPage.detailBtn')}
                      editLabel={t('dashboard.edit')}
                      deleteLabel={t('dashboard.delete')}
                    />
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-sushi-border/60 flex items-center justify-between text-2xs">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md font-semibold font-mono bg-blue-500/10 border border-blue-500/25 text-blue-400">
                      {count} {t('common.itemsCount')}
                    </span>
                    <SushiStatusBadge
                      size="xs"
                      variant="success"
                      label={t('common.active')}
                    />
                  </div>
                </div>
              </SushiCardItem>
            </div>
          );
        }}
      />

      {/* 2. Giao diện Desktop Table (>= md) */}
      <div className="hidden md:block">
        <Table
          loading={loading}
          dataSource={displayCategories}
          columns={columns}
          rowKey="id"
          onRow={(record, index) => {
            const idx = index ?? 0;
            const isDragging = draggedIdx === idx;
            const isDragOver = dragOverIdx === idx;
            return {
              'data-category-dnd-index': idx,
              onClick: () => setSelectedCategory(record),
              className: `cursor-pointer transition-colors ${
                isDragging
                  ? 'opacity-45 bg-sushi-gold/10'
                  : isDragOver
                    ? 'bg-sushi-gold/15 ring-1 ring-sushi-gold'
                    : ''
              }`,
            } as React.HTMLAttributes<HTMLTableRowElement>;
          }}
          pagination={{
            pageSize: 15,
            showSizeChanger: false,
          }}
          expandable={{
            childrenColumnName: 'none',
          }}
          scroll={{ x: 'max-content' }}
          locale={{
            emptyText: (
              <SushiEmptyState
                icon={<SquaresFour size={24} />}
                title={t('dashboard.noDataTitle')}
                description={t('dashboard.noCategoriesDesc')}
              />
            ),
          }}
        />
      </div>

      {/* 3. Modal / Bottom Sheet Chi tiết Danh Mục */}
      <CategoryDetailModal
        category={selectedCategory}
        open={Boolean(selectedCategory)}
        onClose={() => setSelectedCategory(null)}
        onEdit={onEdit}
      />
    </>
  );
}
