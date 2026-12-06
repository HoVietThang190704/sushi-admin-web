'use client';

import React, { useState } from 'react';
import {
  Button,
  CdnImageUploadCard,
  Input,
  ResponsiveModalDrawer,
  SushiCmsItemRow,
  SushiSectionCard,
} from '@/components/ui';
import { Plus, SquaresFour } from '@phosphor-icons/react';
import { startPointerListDrag } from '@/lib/hooks/use-pointer-reorder';
import { useTranslation } from '@/lib/i18n';
import { CuratedCategoryItem } from '../types';
import { UploadTarget } from './store-settings-defaults';

export interface CuratedCategoriesSectionProps {
  categories: CuratedCategoryItem[];
  editingCategoryId: string | null;
  onChangeEditingCategoryId: (id: string | null) => void;
  uploadingTarget: UploadTarget | null;
  onAddCategory: () => void;
  onRemoveCategory: (id: string) => void;
  onCategoryChange: (
    id: string,
    field: keyof CuratedCategoryItem,
    value: string | boolean,
  ) => void;
  onReplaceCategories: (next: CuratedCategoryItem[]) => void;
  onRestoreDefault: () => void;
  onTriggerUpload: (id: string) => void;
}

export const CuratedCategoriesSection = React.memo(
  function CuratedCategoriesSection({
    categories,
    editingCategoryId,
    onChangeEditingCategoryId,
    uploadingTarget,
    onAddCategory,
    onRemoveCategory,
    onCategoryChange,
    onReplaceCategories,
    onRestoreDefault,
    onTriggerUpload,
  }: CuratedCategoriesSectionProps) {
    const { t } = useTranslation();
    const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
    const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

    const handleReorder = (fromIndex: number, toIndex: number) => {
      if (fromIndex === toIndex) return;
      const next = [...categories];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      onReplaceCategories(next);
    };

    const activeCat = categories.find((c) => c.id === editingCategoryId);
    const activeIndex = activeCat
      ? categories.findIndex((c) => c.id === editingCategoryId)
      : -1;
    const isUploadingThis = Boolean(
      activeCat &&
        uploadingTarget?.section === 'category' &&
        uploadingTarget?.id === activeCat.id,
    );

    return (
      <>
        <SushiSectionCard
          icon={<SquaresFour size={18} />}
          title={t('storeSettingsPage.curatedCategoriesTitle')}
          description="Tùy chỉnh hình ảnh CDN, tên danh mục, chữ Nhật trang trí và từ khóa lọc chuyển tới trang Thực đơn."
          onRestoreDefault={onRestoreDefault}
          restoreLabel={t('storeSettingsPage.restoreDefaultBtn')}
          headerRight={
            <Button
              size="small"
              type="primary"
              onClick={onAddCategory}
              className="flex-1 sm:flex-initial justify-center h-8 rounded-lg text-2xs flex items-center gap-1"
            >
              <Plus size={13} weight="bold" />
              <span>{t('storeSettingsPage.addCategoryBtn')}</span>
            </Button>
          }
        >
          <div className="space-y-2.5">
            {categories.map((cat, index) => (
              <SushiCmsItemRow
                key={cat.id}
                badge={`Mục #${index + 1}`}
                title={cat.title || 'Chưa đặt tên danh mục'}
                titleBadges={
                  <>
                    {cat.japanese && (
                      <span className="text-2xs text-sushi-gold/80 font-serif shrink-0">
                        ({cat.japanese})
                      </span>
                    )}
                    {!cat.imageUrl?.trim() && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-500/15 text-amber-400 border border-amber-500/30 shrink-0">
                        Chưa có ảnh
                      </span>
                    )}
                  </>
                }
                subtitle={cat.desc}
                isActive={cat.isActive !== false}
                isEditing={editingCategoryId === cat.id}
                isDragging={draggedIdx === index}
                isDragOver={dragOverIdx === index}
                onClick={() => onChangeEditingCategoryId(cat.id)}
                editLabel={t('storeSettingsPage.editBtn')}
                switchConfig={{
                  checked: cat.isActive !== false,
                  onChange: (checked) =>
                    onCategoryChange(cat.id, 'isActive', checked),
                  checkedLabel: t('storeSettingsPage.switchOn'),
                  uncheckedLabel: t('storeSettingsPage.switchOff'),
                }}
                onDelete={
                  categories.length > 1
                    ? () => onRemoveCategory(cat.id)
                    : undefined
                }
                deleteTitle="Xóa danh mục này"
                onPointerDragStart={(e) =>
                  startPointerListDrag({
                    event: e,
                    startIndex: index,
                    items: categories,
                    itemSelector: '[data-dnd-list="category"]',
                    indexAttribute: 'data-dnd-index',
                    onDragStateChange: (dIdx, oIdx) => {
                      setDraggedIdx(dIdx);
                      setDragOverIdx(oIdx);
                    },
                    onPreviewChange: (reordered) => {
                      onReplaceCategories(reordered);
                    },
                  })
                }
                dndItemProps={{
                  'data-dnd-list': 'category',
                  'data-dnd-index': index,
                  draggable: true,
                  onDragStart: (e) => {
                    setDraggedIdx(index);
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', String(index));
                  },
                  onDragOver: (e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                    if (dragOverIdx !== index) setDragOverIdx(index);
                  },
                  onDragLeave: () => {
                    if (dragOverIdx === index) setDragOverIdx(null);
                  },
                  onDrop: (e) => {
                    e.preventDefault();
                    if (draggedIdx !== null && draggedIdx !== index) {
                      handleReorder(draggedIdx, index);
                    }
                    setDraggedIdx(null);
                    setDragOverIdx(null);
                  },
                  onDragEnd: () => {
                    setDraggedIdx(null);
                    setDragOverIdx(null);
                  },
                }}
              />
            ))}
          </div>
        </SushiSectionCard>

        {activeCat && (
          <ResponsiveModalDrawer
            open={!!editingCategoryId}
            onClose={() => onChangeEditingCategoryId(null)}
            width={760}
            title={
              <div className="flex items-center gap-2">
                <SquaresFour size={18} className="text-sushi-gold shrink-0" />
                <span>Chi Tiết Thực Đơn Đặc Sắc</span>
                <span className="px-2 py-0.5 rounded-md text-2xs font-bold bg-sushi-gold/15 text-sushi-gold border border-sushi-gold/30 ml-1">
                  Mục #{activeIndex + 1}
                </span>
              </div>
            }
          >
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                <div className="md:col-span-5">
                  <CdnImageUploadCard
                    imageUrl={activeCat.imageUrl}
                    alt={activeCat.title || `Category ${activeIndex + 1}`}
                    emptyText={t('storeSettingsPage.noImageTag')}
                    isUploading={isUploadingThis}
                    onTriggerUpload={() => onTriggerUpload(activeCat.id)}
                    onUrlChange={(url) =>
                      onCategoryChange(activeCat.id, 'imageUrl', url)
                    }
                  />
                </div>

                <div className="md:col-span-7 space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="text-2xs font-medium text-sushi-text-muted block">
                        Tên danh mục nổi bật *
                      </label>
                      <Input
                        value={activeCat.title || ''}
                        onChange={(e) =>
                          onCategoryChange(
                            activeCat.id,
                            'title',
                            e.target.value,
                          )
                        }
                        placeholder="VD: SASHIMI"
                        className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-sushi-text"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-2xs font-medium text-sushi-text-muted block">
                        Tên tiếng Nhật (trang trí)
                      </label>
                      <Input
                        value={activeCat.japanese || ''}
                        onChange={(e) =>
                          onCategoryChange(
                            activeCat.id,
                            'japanese',
                            e.target.value,
                          )
                        }
                        placeholder="VD: 刺身"
                        className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-sushi-text"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-2xs font-medium text-sushi-text-muted block">
                      Mô tả ngắn gọn
                    </label>
                    <Input.TextArea
                      rows={2}
                      value={activeCat.desc || ''}
                      onChange={(e) =>
                        onCategoryChange(activeCat.id, 'desc', e.target.value)
                      }
                      placeholder="VD: Cá hồi Na Uy, cá ngừ đại dương và sò điệp tươi ngon..."
                      className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-sushi-text"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-2xs font-medium text-sushi-text-muted block">
                      Từ khóa lọc khi khách bấm vào (chuyển sang
                      /menu?category=...)
                    </label>
                    <Input
                      value={activeCat.targetCategory || ''}
                      onChange={(e) =>
                        onCategoryChange(
                          activeCat.id,
                          'targetCategory',
                          e.target.value,
                        )
                      }
                      placeholder="VD: sashimi, nigiri, roll, cơm, uống..."
                      className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-sushi-text sm:max-w-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <Button
                  type="primary"
                  onClick={() => onChangeEditingCategoryId(null)}
                  className="px-5 rounded-lg text-xs font-medium"
                >
                  Xong
                </Button>
              </div>
            </div>
          </ResponsiveModalDrawer>
        )}
      </>
    );
  },
);
