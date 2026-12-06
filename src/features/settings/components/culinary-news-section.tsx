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
import { Newspaper, Plus } from '@phosphor-icons/react';
import { startPointerListDrag } from '@/lib/hooks/use-pointer-reorder';
import { useTranslation } from '@/lib/i18n';
import { CulinaryNewsItem } from '../types';
import { UploadTarget } from './store-settings-defaults';

export interface CulinaryNewsSectionProps {
  newsList: CulinaryNewsItem[];
  editingNewsId: string | null;
  onChangeEditingNewsId: (id: string | null) => void;
  uploadingTarget: UploadTarget | null;
  onAddNews: () => void;
  onRemoveNews: (id: string) => void;
  onNewsChange: (
    id: string,
    field: keyof CulinaryNewsItem,
    value: string | boolean,
  ) => void;
  onReplaceNews: (next: CulinaryNewsItem[]) => void;
  onRestoreDefault: () => void;
  onTriggerUpload: (id: string) => void;
}

export const CulinaryNewsSection = React.memo(function CulinaryNewsSection({
  newsList,
  editingNewsId,
  onChangeEditingNewsId,
  uploadingTarget,
  onAddNews,
  onRemoveNews,
  onNewsChange,
  onReplaceNews,
  onRestoreDefault,
  onTriggerUpload,
}: CulinaryNewsSectionProps) {
  const { t } = useTranslation();
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  const handleReorder = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;
    const next = [...newsList];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    onReplaceNews(next);
  };

  const activeNews = newsList.find((n) => n.id === editingNewsId);
  const activeIndex = activeNews
    ? newsList.findIndex((n) => n.id === editingNewsId)
    : -1;
  const isUploadingThis = Boolean(
    activeNews &&
      uploadingTarget?.section === 'news' &&
      uploadingTarget?.id === activeNews.id,
  );

  return (
    <>
      <SushiSectionCard
        icon={<Newspaper size={18} />}
        title={t('storeSettingsPage.culinaryNewsTitle')}
        description="Cập nhật các chương trình ưu đãi, món mới theo mùa và câu chuyện ẩm thực trên trang chủ."
        onRestoreDefault={onRestoreDefault}
        restoreLabel={t('storeSettingsPage.restoreDefaultBtn')}
        headerRight={
          <Button
            size="small"
            type="primary"
            onClick={onAddNews}
            className="flex-1 sm:flex-initial justify-center h-8 rounded-lg text-2xs flex items-center gap-1"
          >
            <Plus size={13} weight="bold" />
            <span>{t('storeSettingsPage.addNewsBtn')}</span>
          </Button>
        }
      >
        <div className="space-y-2.5">
          {newsList.map((post, index) => (
            <SushiCmsItemRow
              key={post.id}
              badge={`Bài #${index + 1}`}
              title={post.title || 'Chưa đặt tiêu đề bài viết'}
              titleBadges={
                <>
                  {post.tag && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-zinc-800 text-sushi-text-muted border border-zinc-700 shrink-0">
                      {post.tag}
                    </span>
                  )}
                  {!post.imageUrl?.trim() && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-500/15 text-amber-400 border border-amber-500/30 shrink-0">
                      Chưa có ảnh
                    </span>
                  )}
                </>
              }
              subtitle={post.date ? `Ngày đăng: ${post.date}` : undefined}
              isActive={post.isActive !== false}
              isEditing={editingNewsId === post.id}
              isDragging={draggedIdx === index}
              isDragOver={dragOverIdx === index}
              onClick={() => onChangeEditingNewsId(post.id)}
              editLabel={t('storeSettingsPage.editBtn')}
              switchConfig={{
                checked: post.isActive !== false,
                onChange: (checked) =>
                  onNewsChange(post.id, 'isActive', checked),
                checkedLabel: t('storeSettingsPage.switchOn'),
                uncheckedLabel: t('storeSettingsPage.switchOff'),
              }}
              onDelete={
                newsList.length > 1 ? () => onRemoveNews(post.id) : undefined
              }
              deleteTitle="Xóa bài viết này"
              onPointerDragStart={(e) =>
                startPointerListDrag({
                  event: e,
                  startIndex: index,
                  items: newsList,
                  itemSelector: '[data-dnd-list="news"]',
                  indexAttribute: 'data-dnd-index',
                  onDragStateChange: (dIdx, oIdx) => {
                    setDraggedIdx(dIdx);
                    setDragOverIdx(oIdx);
                  },
                  onPreviewChange: (reordered) => {
                    onReplaceNews(reordered);
                  },
                })
              }
              dndItemProps={{
                'data-dnd-list': 'news',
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

      {activeNews && (
        <ResponsiveModalDrawer
          open={!!editingNewsId}
          onClose={() => onChangeEditingNewsId(null)}
          width={760}
          title={
            <div className="flex items-center gap-2">
              <Newspaper size={18} className="text-sushi-gold shrink-0" />
              <span>Chi Tiết Tin Tức &amp; Khuyến Mãi</span>
              <span className="px-2 py-0.5 rounded-md text-2xs font-bold bg-sushi-gold/15 text-sushi-gold border border-sushi-gold/30 ml-1">
                Bài #{activeIndex + 1}
              </span>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
              <div className="md:col-span-5">
                <CdnImageUploadCard
                  imageUrl={activeNews.imageUrl}
                  alt={activeNews.title || `News ${activeIndex + 1}`}
                  emptyText={t('storeSettingsPage.noImageTag')}
                  isUploading={isUploadingThis}
                  onTriggerUpload={() => onTriggerUpload(activeNews.id)}
                  onUrlChange={(url) =>
                    onNewsChange(activeNews.id, 'imageUrl', url)
                  }
                />
              </div>

              <div className="md:col-span-7 space-y-2.5">
                <div className="space-y-1">
                  <label className="text-2xs font-medium text-sushi-text-muted block">
                    Tiêu đề bài viết / Chương trình ưu đãi *
                  </label>
                  <Input
                    value={activeNews.title || ''}
                    onChange={(e) =>
                      onNewsChange(activeNews.id, 'title', e.target.value)
                    }
                    placeholder="VD: Ưu đãi đặt trước Take Away: Tiết kiệm 15%"
                    className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-sushi-text"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className="text-2xs font-medium text-sushi-text-muted block">
                      Nhãn phân loại (Tag)
                    </label>
                    <Input
                      value={activeNews.tag || ''}
                      onChange={(e) =>
                        onNewsChange(activeNews.id, 'tag', e.target.value)
                      }
                      placeholder="VD: Khuyến mãi, Món mới, Văn hoá..."
                      className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-sushi-text"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-2xs font-medium text-sushi-text-muted block">
                      Ngày đăng
                    </label>
                    <Input
                      value={activeNews.date || ''}
                      onChange={(e) =>
                        onNewsChange(activeNews.id, 'date', e.target.value)
                      }
                      placeholder="VD: 21.11.2026"
                      className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-sushi-text"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-2xs font-medium text-sushi-text-muted block">
                    Tóm tắt nội dung
                  </label>
                  <Input.TextArea
                    rows={3}
                    value={activeNews.summary || ''}
                    onChange={(e) =>
                      onNewsChange(activeNews.id, 'summary', e.target.value)
                    }
                    placeholder="Nhập đoạn tóm tắt hiển thị trên thẻ bài viết..."
                    className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-sushi-text"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <Button
                type="primary"
                onClick={() => onChangeEditingNewsId(null)}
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
