'use client';

import React from 'react';
import Image from 'next/image';
import {
  AdminModalFooter,
  CdnImageUploadCard,
  Globe,
  Input,
  isRenderableImageUrl,
  ResponsiveModalDrawer,
  AdminCmsItemRow,
  AdminSectionCard,
  X,
} from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import { StoreBrandingConfig } from '../types';

export interface StoreBrandingSectionProps {
  brandingConfig: Required<StoreBrandingConfig>;
  isEditing: boolean;
  onChangeEditing: (open: boolean) => void;
  isUploading: boolean;
  isUploadingOgImage: boolean;
  onRestoreDefault: () => void;
  onFieldChange: <K extends keyof StoreBrandingConfig>(
    field: K,
    value: StoreBrandingConfig[K],
  ) => void;
  onTriggerUpload: () => void;
  onUrlInputChange: (rawValue: string) => void;
  onInputPaste: (e: React.ClipboardEvent<HTMLInputElement>) => void;
  onTriggerOgUpload: () => void;
  onOgUrlInputChange: (rawValue: string) => void;
  onOgInputPaste: (e: React.ClipboardEvent<HTMLInputElement>) => void;
}

function DefaultHanbiTabIcon() {
  return (
    <span className="inline-flex size-4 rounded bg-red-600 text-white text-[10px] font-serif font-bold items-center justify-center shrink-0">
      和
    </span>
  );
}

export const StoreBrandingSection = React.memo(function StoreBrandingSection({
  brandingConfig,
  isEditing,
  onChangeEditing,
  isUploading,
  isUploadingOgImage,
  onRestoreDefault,
  onFieldChange,
  onTriggerUpload,
  onUrlInputChange,
  onInputPaste,
  onTriggerOgUpload,
  onOgUrlInputChange,
  onOgInputPaste,
}: StoreBrandingSectionProps) {
  const { t } = useTranslation();
  const hasCustomFavicon = isRenderableImageUrl(brandingConfig.faviconUrl);
  const hasOgImage = isRenderableImageUrl(brandingConfig.ogImageUrl);

  return (
    <>
      <AdminSectionCard
        icon={<Globe size={18} />}
        title="Biểu Tượng Tab & Tiêu Đề Trang (Favicon & SEO)"
        description="Tùy chỉnh biểu tượng nhỏ trên tab trình duyệt (Favicon), tên tab hiển thị và mô tả khi chia sẻ liên kết Storefront."
        onRestoreDefault={onRestoreDefault}
        restoreLabel={t('storeSettingsPage.restoreDefaultBtn')}
      >
        <AdminCmsItemRow
          badge="Tab Web"
          isEditing={isEditing}
          onClick={() => onChangeEditing(true)}
          editLabel="Tùy chỉnh"
          thumbnail={
            <div className="relative size-8 rounded-md overflow-hidden border border-admin-gold/40 shrink-0 flex items-center justify-center bg-zinc-950">
              {hasCustomFavicon ? (
                <Image
                  src={brandingConfig.faviconUrl}
                  alt="Favicon preview"
                  fill
                  unoptimized
                  className="object-contain p-0.5"
                />
              ) : (
                <DefaultHanbiTabIcon />
              )}
            </div>
          }
          title={brandingConfig.siteTitle}
          titleBadges={
            <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-admin-gold/10 text-admin-gold border border-admin-gold/25 shrink-0">
              {hasCustomFavicon ? 'Favicon tùy chỉnh' : 'Icon mặc định (和)'}
            </span>
          }
          subtitle={brandingConfig.siteDescription}
        />
      </AdminSectionCard>

      {isEditing && (
        <ResponsiveModalDrawer
          open={isEditing}
          onClose={() => onChangeEditing(false)}
          width={780}
          footer={
            <AdminModalFooter
              hideCancel
              submitText="Xong"
              onSubmit={() => onChangeEditing(false)}
            />
          }
          title={
            <div className="flex items-center gap-2">
              <Globe size={18} className="text-admin-gold shrink-0" />
              <span>Thương Hiệu, SEO &amp; Chia Sẻ Mạng Xã Hội</span>
            </div>
          }
        >
          <div className="space-y-5">
            {/* Nhóm 1: Tab trình duyệt & Thông tin SEO */}
            <div className="p-3.5 rounded-xl bg-admin-surface/40 border border-admin-border/80 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-admin-border/60">
                <span className="text-2xs font-semibold uppercase tracking-wider text-admin-gold">
                  1. Tab trình duyệt &amp; Thông tin SEO
                </span>
                {/* Live Browser Tab Preview */}
                <div className="inline-flex items-center gap-2 max-w-[280px] rounded-lg bg-zinc-800/90 border border-zinc-700/80 px-2.5 py-1">
                  {hasCustomFavicon ? (
                    <div className="relative size-3.5 rounded overflow-hidden shrink-0">
                      <Image
                        src={brandingConfig.faviconUrl}
                        alt="Favicon"
                        fill
                        unoptimized
                        className="object-contain"
                      />
                    </div>
                  ) : (
                    <DefaultHanbiTabIcon />
                  )}
                  <span className="text-[11px] text-zinc-100 font-medium truncate">
                    {brandingConfig.siteTitle}
                  </span>
                  <X size={11} className="text-zinc-400 shrink-0" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                <div className="md:col-span-4">
                  <label className="text-2xs font-medium text-admin-text-muted block mb-2">
                    Favicon vuông (128×128px)
                  </label>
                  <CdnImageUploadCard
                    imageUrl={brandingConfig.faviconUrl}
                    alt="Storefront Favicon"
                    aspectClass="aspect-square"
                    maxWidthClass="max-w-[132px]"
                    imageFit="contain"
                    emptyText="Icon mặc định"
                    uploadButtonText="Tải Favicon"
                    urlLabel="URL Favicon:"
                    placeholder="https://res.cloudinary.com/.../favicon.png"
                    isUploading={isUploading}
                    onTriggerUpload={onTriggerUpload}
                    onUrlChange={onUrlInputChange}
                    onRemove={() => onFieldChange('faviconUrl', '')}
                    removeLabel="Dùng lại icon mặc định"
                    onPaste={onInputPaste}
                  />
                </div>

                <div className="md:col-span-8 space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="text-2xs font-medium text-admin-text-muted block">
                        Tên thương hiệu (Site Name)
                      </label>
                      <Input
                        maxLength={80}
                        value={brandingConfig.siteName}
                        onChange={(e) =>
                          onFieldChange('siteName', e.target.value)
                        }
                        placeholder="Hanbi Sushi"
                        className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-admin-text"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-2xs font-medium text-admin-text-muted block">
                        Tiêu đề tab (Site Title)
                      </label>
                      <Input
                        maxLength={120}
                        value={brandingConfig.siteTitle}
                        onChange={(e) =>
                          onFieldChange('siteTitle', e.target.value)
                        }
                        placeholder="Hanbi Sushi | Thưởng Thức Sushi Nhật Bản Chuẩn Vị"
                        className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-admin-text"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-2xs font-medium text-admin-text-muted block">
                      Mô tả trang (Meta Description — hiện trên Google &amp; Zalo)
                    </label>
                    <Input.TextArea
                      rows={2}
                      maxLength={300}
                      value={brandingConfig.siteDescription}
                      onChange={(e) =>
                        onFieldChange('siteDescription', e.target.value)
                      }
                      placeholder="Đặt món sushi trực tuyến mang đi (Take Away) nhanh chóng, tiện lợi và tươi ngon mỗi ngày"
                      className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-admin-text"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-2xs font-medium text-admin-text-muted block">
                      Từ khóa SEO (Keywords, cách nhau bởi dấu phẩy)
                    </label>
                    <Input
                      maxLength={300}
                      value={brandingConfig.keywords}
                      onChange={(e) =>
                        onFieldChange('keywords', e.target.value)
                      }
                      placeholder="sushi, sashimi, hanbi sushi, đặt sushi online"
                      className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-admin-text"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Nhóm 2: Ảnh chia sẻ Zalo / Facebook & Xem trước */}
            <div className="p-3.5 rounded-xl bg-admin-surface/40 border border-admin-border/80 space-y-3">
              <div className="pb-2 border-b border-admin-border/60">
                <span className="text-2xs font-semibold uppercase tracking-wider text-blue-400">
                  2. Ảnh chia sẻ liên kết Zalo / Facebook (Open Graph 1200×630)
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                <div className="md:col-span-6">
                  <CdnImageUploadCard
                    imageUrl={brandingConfig.ogImageUrl}
                    alt="Open Graph Share Image"
                    aspectClass="aspect-[1.91/1]"
                    emptyText="Chưa có ảnh chia sẻ (tỷ lệ 1.91:1)"
                    uploadButtonText="Tải ảnh Share Zalo lên CDN"
                    urlLabel="Hoặc dán URL ảnh Share:"
                    placeholder="https://res.cloudinary.com/.../og-share.jpg"
                    isUploading={isUploadingOgImage}
                    onTriggerUpload={onTriggerOgUpload}
                    onUrlChange={onOgUrlInputChange}
                    onRemove={() => onFieldChange('ogImageUrl', '')}
                    removeLabel="Xóa ảnh chia sẻ"
                    onPaste={onOgInputPaste}
                  />
                </div>

                <div className="md:col-span-6 space-y-1.5">
                  <label className="text-2xs font-medium text-admin-text-muted block">
                    Xem trước thẻ link khi gửi qua Zalo
                  </label>
                  <div className="rounded-xl border border-blue-500/30 bg-[#1c2331] overflow-hidden">
                    <div className="relative w-full aspect-[1.91/1] bg-zinc-950">
                      {hasOgImage ? (
                        <Image
                          src={brandingConfig.ogImageUrl}
                          alt="OG preview"
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-zinc-500">
                          Ảnh hiển thị khi dán link (1200×630)
                        </div>
                      )}
                    </div>
                    <div className="p-2.5 space-y-0.5">
                      <div className="text-xs font-semibold text-white line-clamp-1">
                        {brandingConfig.siteTitle}
                      </div>
                      <div className="text-[11px] text-zinc-400 line-clamp-2">
                        {brandingConfig.siteDescription}
                      </div>
                      <div className="text-[10px] text-blue-300/80 pt-0.5">
                        {brandingConfig.siteName || 'hanbi.vn'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </ResponsiveModalDrawer>
      )}
    </>
  );
});
