'use client';

import React from 'react';
import {
  Button,
  CdnImageUploadCard,
  Input,
  ResponsiveModalDrawer,
  SushiCmsItemRow,
  SushiSectionCard,
} from '@/components/ui';
import { BookOpenText } from '@phosphor-icons/react';
import { useTranslation } from '@/lib/i18n';
import { BrandStoryConfig } from '../types';
import { BrandStoryBlockKey, UploadTarget } from './store-settings-defaults';

const BLOCK_TITLES: Record<BrandStoryBlockKey, string> = {
  card: 'Thẻ Đỏ Điểm Nhấn (Triết Lý Ẩm Thực)',
  story: 'Câu Chuyện Nghề & Tâm Huyết',
  pillars: '3 Giá Trị Cốt Lõi (1 - 2 - 3)',
  tiles: '2 Ảnh Món Ăn Nghệ Thuật (Cloudinary CDN)',
};

export interface BrandStorySectionProps {
  brandStory: BrandStoryConfig;
  editingStoryBlock: BrandStoryBlockKey | null;
  onChangeEditingStoryBlock: (key: BrandStoryBlockKey | null) => void;
  uploadingTarget: UploadTarget | null;
  onFieldChange: (
    field: keyof Omit<BrandStoryConfig, 'pillars' | 'craftTiles'>,
    value: string,
  ) => void;
  onPillarChange: (
    idx: number,
    field: 'title' | 'description',
    value: string,
  ) => void;
  onTileChange: (
    idx: number,
    field: 'imageUrl' | 'caption',
    value: string,
  ) => void;
  onRestoreDefault: () => void;
  onTriggerTileUpload: (tileIdx: number) => void;
}

export const BrandStorySection = React.memo(function BrandStorySection({
  brandStory,
  editingStoryBlock,
  onChangeEditingStoryBlock,
  uploadingTarget,
  onFieldChange,
  onPillarChange,
  onTileChange,
  onRestoreDefault,
  onTriggerTileUpload,
}: BrandStorySectionProps) {
  const { t } = useTranslation();

  const storyBlocks = [
    {
      key: 'card' as const,
      badge: 'Phần #1',
      title: t('storeSettingsPage.brandStoryPart1Title'),
      subtitle:
        brandStory.cardTitle ||
        'Hương vị chuẩn Nhật từ nguyên liệu tươi sống chọn lọc',
    },
    {
      key: 'story' as const,
      badge: 'Phần #2',
      title: 'Câu Chuyện Nghề & Tâm Huyết',
      subtitle:
        brandStory.storyHeading ||
        'Gìn giữ trọn vẹn tinh hoa ẩm thực truyền thống Nhật Bản',
    },
    {
      key: 'pillars' as const,
      badge: 'Phần #3',
      title: '3 Giá Trị Cốt Lõi (1 - 2 - 3)',
      subtitle: brandStory.pillars
        .map((p, i) => `${i + 1}. ${p.title}`)
        .join(' • '),
    },
    {
      key: 'tiles' as const,
      badge: 'Phần #4',
      title: '2 Ảnh Món Ăn Nghệ Thuật (Cloudinary CDN)',
      subtitle: brandStory.craftTiles.map((tile) => tile.caption).join(' & '),
    },
  ];

  return (
    <>
      <SushiSectionCard
        icon={<BookOpenText size={18} />}
        title={t('storeSettingsPage.brandStoryTitle')}
        description={t('storeSettingsPage.brandStoryDesc')}
        onRestoreDefault={onRestoreDefault}
        restoreLabel={t('storeSettingsPage.restoreDefaultBtn')}
      >
        <div className="space-y-2.5">
          {storyBlocks.map((block) => (
            <SushiCmsItemRow
              key={block.key}
              badge={block.badge}
              title={block.title}
              subtitle={block.subtitle}
              isEditing={editingStoryBlock === block.key}
              onClick={() => onChangeEditingStoryBlock(block.key)}
              editLabel={t('storeSettingsPage.editBtn')}
            />
          ))}
        </div>
      </SushiSectionCard>

      {editingStoryBlock && (
        <ResponsiveModalDrawer
          open={!!editingStoryBlock}
          onClose={() => onChangeEditingStoryBlock(null)}
          width={740}
          title={
            <div className="flex items-center gap-2">
              <BookOpenText size={18} className="text-sushi-gold shrink-0" />
              <span>{BLOCK_TITLES[editingStoryBlock]}</span>
            </div>
          }
        >
          <div className="space-y-4">
            {editingStoryBlock === 'card' && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-2xs font-medium text-sushi-text-muted block">
                      Nhãn huy hiệu trên thẻ đỏ
                    </label>
                    <Input
                      value={brandStory.cardBadge || ''}
                      onChange={(e) =>
                        onFieldChange('cardBadge', e.target.value)
                      }
                      placeholder="VD: TRIẾT LÝ ẨM THỰC • 料理哲学"
                      className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-sushi-text"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-2xs font-medium text-sushi-text-muted block">
                      Chữ Kanji chìm góc phải
                    </label>
                    <Input
                      value={brandStory.cardKanji || ''}
                      onChange={(e) =>
                        onFieldChange('cardKanji', e.target.value)
                      }
                      placeholder="VD: 匠"
                      className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-sushi-text"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-2xs font-medium text-sushi-text-muted block">
                    Tiêu đề chính trên thẻ đỏ
                  </label>
                  <Input
                    value={brandStory.cardTitle || ''}
                    onChange={(e) => onFieldChange('cardTitle', e.target.value)}
                    placeholder="VD: Hương vị chuẩn Nhật từ nguyên liệu tươi sống chọn lọc"
                    className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-sushi-text"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-2xs font-medium text-sushi-text-muted block">
                    Câu trích dẫn (Quote in nghiêng)
                  </label>
                  <Input
                    value={brandStory.cardQuote || ''}
                    onChange={(e) => onFieldChange('cardQuote', e.target.value)}
                    placeholder="VD: “Trải nghiệm trọn vẹn chất lượng Nhật Bản cùng Hanbi Sushi.”"
                    className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-sushi-text"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-2xs font-medium text-sushi-text-muted block">
                    Chữ ký thương hiệu dưới đáy thẻ
                  </label>
                  <Input
                    value={brandStory.cardSignature || ''}
                    onChange={(e) =>
                      onFieldChange('cardSignature', e.target.value)
                    }
                    placeholder="VD: HANBI SUSHI • ARTISAN CRAFT"
                    className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-sushi-text"
                  />
                </div>
              </div>
            )}

            {editingStoryBlock === 'story' && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-2xs font-medium text-sushi-text-muted block">
                    Nhãn đề mục nhỏ
                  </label>
                  <Input
                    value={brandStory.storyLabel || ''}
                    onChange={(e) =>
                      onFieldChange('storyLabel', e.target.value)
                    }
                    placeholder="VD: CHUYỆN NGHỀ & TÂM HUYẾT"
                    className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-sushi-text"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-2xs font-medium text-sushi-text-muted block">
                    Tiêu đề câu chuyện thương hiệu
                  </label>
                  <Input
                    value={brandStory.storyHeading || ''}
                    onChange={(e) =>
                      onFieldChange('storyHeading', e.target.value)
                    }
                    placeholder="VD: Gìn giữ trọn vẹn tinh hoa ẩm thực truyền thống Nhật Bản"
                    className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-sushi-text"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-2xs font-medium text-sushi-text-muted block">
                    Đoạn giới thiệu 1 (đoạn chính)
                  </label>
                  <Input.TextArea
                    rows={3}
                    value={brandStory.storyParagraph1 || ''}
                    onChange={(e) =>
                      onFieldChange('storyParagraph1', e.target.value)
                    }
                    className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-sushi-text"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-2xs font-medium text-sushi-text-muted block">
                    Đoạn giới thiệu 2 (đoạn bổ trợ)
                  </label>
                  <Input.TextArea
                    rows={3}
                    value={brandStory.storyParagraph2 || ''}
                    onChange={(e) =>
                      onFieldChange('storyParagraph2', e.target.value)
                    }
                    className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-sushi-text"
                  />
                </div>
              </div>
            )}

            {editingStoryBlock === 'pillars' && (
              <div className="space-y-3.5">
                {brandStory.pillars.map((pillar, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-zinc-900/70 border border-zinc-800 space-y-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <span className="inline-flex size-5 items-center justify-center rounded-full bg-sushi-gold/15 text-sushi-gold text-2xs font-bold">
                        {idx + 1}
                      </span>
                      <span className="text-xs font-semibold text-sushi-text">
                        Giá trị cốt lõi #{idx + 1}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <label className="text-2xs text-sushi-text-muted block">
                        Tiêu đề
                      </label>
                      <Input
                        value={pillar.title}
                        onChange={(e) =>
                          onPillarChange(idx, 'title', e.target.value)
                        }
                        className="rounded-lg bg-zinc-950 border-zinc-700 text-xs text-sushi-text"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-2xs text-sushi-text-muted block">
                        Mô tả chi tiết
                      </label>
                      <Input.TextArea
                        rows={2}
                        value={pillar.description}
                        onChange={(e) =>
                          onPillarChange(idx, 'description', e.target.value)
                        }
                        className="rounded-lg bg-zinc-950 border-zinc-700 text-xs text-sushi-text"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {editingStoryBlock === 'tiles' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {brandStory.craftTiles.map((tile, idx) => {
                  const isUploadingThis =
                    uploadingTarget?.section === 'storyTile' &&
                    uploadingTarget?.id === String(idx);

                  return (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-zinc-900/70 border border-zinc-800 space-y-2.5"
                    >
                      <span className="text-xs font-semibold text-sushi-gold block">
                        Ảnh nghệ thuật #{idx + 1}
                      </span>

                      <CdnImageUploadCard
                        imageUrl={tile.imageUrl}
                        alt={tile.caption || `Craft Tile ${idx + 1}`}
                        aspectClass="aspect-[4/3]"
                        uploadButtonText="Tải ảnh lên Cloudinary CDN"
                        urlLabel="URL ảnh CDN:"
                        isUploading={isUploadingThis}
                        onTriggerUpload={() => onTriggerTileUpload(idx)}
                        onUrlChange={(url) =>
                          onTileChange(idx, 'imageUrl', url)
                        }
                      />

                      <div className="space-y-1">
                        <label className="text-2xs text-sushi-text-muted block">
                          Chú thích hiển thị trên góc ảnh
                        </label>
                        <Input
                          value={tile.caption}
                          onChange={(e) =>
                            onTileChange(idx, 'caption', e.target.value)
                          }
                          placeholder="VD: Khay Maki Roll tổng hợp"
                          className="rounded-lg bg-zinc-950 border-zinc-700 text-xs text-sushi-text"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="pt-2 flex justify-end">
              <Button
                type="primary"
                onClick={() => onChangeEditingStoryBlock(null)}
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
