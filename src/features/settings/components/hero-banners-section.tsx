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
import { Images, Plus } from '@phosphor-icons/react';
import { startPointerListDrag } from '@/lib/hooks/use-pointer-reorder';
import { useTranslation } from '@/lib/i18n';
import { HeroBannerItem } from '../types';
import { UploadTarget } from './store-settings-defaults';

export interface HeroBannersSectionProps {
  banners: HeroBannerItem[];
  editingBannerId: string | null;
  onChangeEditingBannerId: (id: string | null) => void;
  uploadingTarget: UploadTarget | null;
  onAddBanner: () => void;
  onRemoveBanner: (id: string) => void;
  onBannerChange: (
    id: string,
    field: keyof HeroBannerItem,
    value: string | boolean,
  ) => void;
  onReplaceBanners: (next: HeroBannerItem[]) => void;
  onRestoreDefault: () => void;
  onTriggerUpload: (id: string) => void;
}

export const HeroBannersSection = React.memo(function HeroBannersSection({
  banners,
  editingBannerId,
  onChangeEditingBannerId,
  uploadingTarget,
  onAddBanner,
  onRemoveBanner,
  onBannerChange,
  onReplaceBanners,
  onRestoreDefault,
  onTriggerUpload,
}: HeroBannersSectionProps) {
  const { t } = useTranslation();
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  const handleReorder = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;
    const next = [...banners];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    onReplaceBanners(next);
  };

  const activeBanner = banners.find((b) => b.id === editingBannerId);
  const activeIndex = activeBanner
    ? banners.findIndex((b) => b.id === editingBannerId)
    : -1;
  const isUploadingThis = Boolean(
    activeBanner &&
      uploadingTarget?.section === 'banner' &&
      uploadingTarget?.id === activeBanner.id,
  );

  return (
    <>
      <SushiSectionCard
        icon={<Images size={18} />}
        title={t('storeSettingsPage.heroBannersTitle')}
        description={t('storeSettingsPage.heroBannersDesc')}
        onRestoreDefault={onRestoreDefault}
        restoreLabel={t('storeSettingsPage.restoreDefaultBtn')}
        headerRight={
          <Button
            size="small"
            type="primary"
            onClick={onAddBanner}
            className="flex-1 sm:flex-initial justify-center h-8 rounded-lg text-2xs flex items-center gap-1"
          >
            <Plus size={13} weight="bold" />
            <span>{t('storeSettingsPage.addSlideBtn')}</span>
          </Button>
        }
      >
        <div className="space-y-2.5">
          {banners.map((banner, index) => (
            <SushiCmsItemRow
              key={banner.id}
              badge={`Slide #${index + 1}`}
              title={banner.highlightTitle || 'Chưa đặt tiêu đề'}
              titleBadges={
                !banner.imageUrl?.trim() ? (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-500/15 text-amber-400 border border-amber-500/30 shrink-0">
                    Chưa có ảnh
                  </span>
                ) : undefined
              }
              subtitle={banner.leadTitle}
              isActive={banner.isActive !== false}
              isEditing={editingBannerId === banner.id}
              isDragging={draggedIdx === index}
              isDragOver={dragOverIdx === index}
              onClick={() => onChangeEditingBannerId(banner.id)}
              editLabel={t('storeSettingsPage.editBtn')}
              switchConfig={{
                checked: banner.isActive !== false,
                onChange: (checked) =>
                  onBannerChange(banner.id, 'isActive', checked),
                checkedLabel: t('storeSettingsPage.switchOn'),
                uncheckedLabel: t('storeSettingsPage.switchOff'),
              }}
              onDelete={
                banners.length > 1 ? () => onRemoveBanner(banner.id) : undefined
              }
              deleteTitle="Xóa slide này"
              onPointerDragStart={(e) =>
                startPointerListDrag({
                  event: e,
                  startIndex: index,
                  items: banners,
                  itemSelector: '[data-dnd-list="banner"]',
                  indexAttribute: 'data-dnd-index',
                  onDragStateChange: (dIdx, oIdx) => {
                    setDraggedIdx(dIdx);
                    setDragOverIdx(oIdx);
                  },
                  onPreviewChange: (reordered) => {
                    onReplaceBanners(reordered);
                  },
                })
              }
              dndItemProps={{
                'data-dnd-list': 'banner',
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

      {activeBanner && (
        <ResponsiveModalDrawer
          open={!!editingBannerId}
          onClose={() => onChangeEditingBannerId(null)}
          width={780}
          title={
            <div className="flex items-center gap-2">
              <Images size={18} className="text-sushi-gold shrink-0" />
              <span>Chi Tiết Slide Banner</span>
              <span className="px-2 py-0.5 rounded-md text-2xs font-bold bg-sushi-gold/15 text-sushi-gold border border-sushi-gold/30 ml-1">
                Slide #{activeIndex + 1}
              </span>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
              <div className="md:col-span-5">
                <CdnImageUploadCard
                  imageUrl={activeBanner.imageUrl}
                  alt={
                    activeBanner.highlightTitle || `Banner ${activeIndex + 1}`
                  }
                  aspectClass="aspect-[16/9]"
                  emptyText="Chưa có ảnh Banner"
                  placeholder="https://res.cloudinary.com/... hoặc link ảnh CDN"
                  isUploading={isUploadingThis}
                  onTriggerUpload={() => onTriggerUpload(activeBanner.id)}
                  onUrlChange={(url) =>
                    onBannerChange(activeBanner.id, 'imageUrl', url)
                  }
                />
              </div>

              <div className="md:col-span-7 space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className="text-2xs font-medium text-sushi-text-muted block">
                      Dòng tiêu đề phụ (trên)
                    </label>
                    <Input
                      value={activeBanner.leadTitle || ''}
                      onChange={(e) =>
                        onBannerChange(
                          activeBanner.id,
                          'leadTitle',
                          e.target.value,
                        )
                      }
                      placeholder="VD: Hương vị tinh tế của"
                      className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-sushi-text"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-2xs font-medium text-sushi-text-muted block">
                      Tiêu đề chính nổi bật
                    </label>
                    <Input
                      value={activeBanner.highlightTitle || ''}
                      onChange={(e) =>
                        onBannerChange(
                          activeBanner.id,
                          'highlightTitle',
                          e.target.value,
                        )
                      }
                      placeholder="VD: Ẩm thực Sushi Nhật Bản"
                      className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-sushi-text"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-2xs font-medium text-sushi-text-muted block">
                    Mô tả chi tiết (có thể để trống nếu ảnh đã có chữ)
                  </label>
                  <Input.TextArea
                    rows={3}
                    value={activeBanner.description || ''}
                    onChange={(e) =>
                      onBannerChange(
                        activeBanner.id,
                        'description',
                        e.target.value,
                      )
                    }
                    placeholder="Nhập đoạn mô tả ngắn hiển thị bên dưới tiêu đề..."
                    className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-sushi-text"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-2xs font-medium text-sushi-text-muted block">
                    Chữ Kanji thư pháp trang trí góc phải (cách nhau bởi dấu
                    cách)
                  </label>
                  <Input
                    value={activeBanner.kanjiWatermark || ''}
                    onChange={(e) =>
                      onBannerChange(
                        activeBanner.id,
                        'kanjiWatermark',
                        e.target.value,
                      )
                    }
                    placeholder="VD: 伝統 江戸 寿司"
                    className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-sushi-text sm:max-w-xs"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <Button
                type="primary"
                onClick={() => onChangeEditingBannerId(null)}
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
});
