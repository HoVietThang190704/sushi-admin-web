'use client';

import React from 'react';
import Image from 'next/image';
import {
  Button,
  CdnImageUploadCard,
  Globe,
  Input,
  isRenderableImageUrl,
  ResponsiveModalDrawer,
  AdminCmsItemRow,
  AdminSectionCard,
} from '@/components/ui';
import { X } from '@phosphor-icons/react';
import { useTranslation } from '@/lib/i18n';
import { StoreBrandingConfig } from '../types';

export interface StoreBrandingSectionProps {
  brandingConfig: Required<StoreBrandingConfig>;
  isEditing: boolean;
  onChangeEditing: (open: boolean) => void;
  isUploading: boolean;
  onRestoreDefault: () => void;
  onFieldChange: <K extends keyof StoreBrandingConfig>(
    field: K,
    value: StoreBrandingConfig[K],
  ) => void;
  onTriggerUpload: () => void;
  onUrlInputChange: (rawValue: string) => void;
  onInputPaste: (e: React.ClipboardEvent<HTMLInputElement>) => void;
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
  onRestoreDefault,
  onFieldChange,
  onTriggerUpload,
  onUrlInputChange,
  onInputPaste,
}: StoreBrandingSectionProps) {
  const { t } = useTranslation();
  const hasCustomFavicon = isRenderableImageUrl(brandingConfig.faviconUrl);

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
          width={680}
          title={
            <div className="flex items-center gap-2">
              <Globe size={18} className="text-admin-gold shrink-0" />
              <span>Biểu Tượng Tab Trình Duyệt &amp; Tiêu Đề Trang</span>
            </div>
          }
        >
          <div className="space-y-4">
            {/* Live Browser Tab Preview */}
            <div className="space-y-1.5">
              <label className="text-2xs font-semibold uppercase tracking-wider text-admin-gold block">
                Xem trước trên thanh Tab trình duyệt
              </label>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 pt-2.5 px-3">
                <div className="inline-flex items-center gap-2 max-w-[260px] rounded-t-lg bg-zinc-800/90 border border-b-0 border-zinc-700/80 px-3 py-1.5">
                  {hasCustomFavicon ? (
                    <div className="relative size-4 rounded overflow-hidden shrink-0">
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
                  <span className="text-xs text-zinc-100 font-medium truncate">
                    {brandingConfig.siteTitle}
                  </span>
                  <X size={12} className="text-zinc-400 shrink-0 ml-1" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
              <div className="md:col-span-5">
                <label className="text-2xs font-medium text-admin-text-muted block mb-2">
                  Ảnh Favicon vuông (PNG, SVG, ICO — khuyên dùng 128×128px)
                </label>
                <CdnImageUploadCard
                  imageUrl={brandingConfig.faviconUrl}
                  alt="Storefront Favicon"
                  aspectClass="aspect-square"
                  maxWidthClass="max-w-[160px]"
                  imageFit="contain"
                  emptyText="Đang dùng icon Hanbi mặc định"
                  uploadButtonText="Tải Favicon lên CDN"
                  urlLabel="Hoặc dán URL Favicon:"
                  placeholder="https://res.cloudinary.com/.../favicon.png"
                  isUploading={isUploading}
                  onTriggerUpload={onTriggerUpload}
                  onUrlChange={onUrlInputChange}
                  onRemove={() => onFieldChange('faviconUrl', '')}
                  removeLabel="Dùng lại icon mặc định"
                  onPaste={onInputPaste}
                />
              </div>

              <div className="md:col-span-7 space-y-3">
                <div className="space-y-1">
                  <label className="text-2xs font-medium text-admin-text-muted block">
                    Tiêu đề tab trình duyệt (Site Title)
                  </label>
                  <Input
                    maxLength={120}
                    value={brandingConfig.siteTitle}
                    onChange={(e) => onFieldChange('siteTitle', e.target.value)}
                    placeholder="Hanbi Sushi | Thưởng Thức Sushi Nhật Bản Chuẩn Vị"
                    className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-admin-text"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-2xs font-medium text-admin-text-muted block">
                    Mô tả trang (Meta Description — hiện khi chia sẻ link)
                  </label>
                  <Input.TextArea
                    rows={3}
                    maxLength={300}
                    value={brandingConfig.siteDescription}
                    onChange={(e) =>
                      onFieldChange('siteDescription', e.target.value)
                    }
                    placeholder="Đặt món sushi trực tuyến mang đi (Take Away) nhanh chóng, tiện lợi và tươi ngon mỗi ngày"
                    className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-admin-text"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <Button
                type="primary"
                onClick={() => onChangeEditing(false)}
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
