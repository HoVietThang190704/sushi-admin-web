'use client';

import React, { useState } from 'react';
import {
  Desktop,
  DeviceMobile,
  EyeSlash,
  ForkKnife,
  Plus,
  ShareNetwork,
  Storefront,
} from '@phosphor-icons/react';
import { isRenderableImageUrl } from './cms-controls';
import { useTranslation } from '@/lib/i18n';

export type StorefrontCardViewport = 'desktop' | 'mobile' | 'responsive';
export type StorefrontPreviewTab = 'desktop' | 'mobile' | 'share';

export interface StorefrontProductCardProps {
  name?: string;
  sellingPrice?: number | string | null;
  imageUrl?: string | null;
  categoryName?: string | null;
  isActive?: boolean;
  viewport?: StorefrontCardViewport;
  onClick?: () => void;
  actionOverlay?: React.ReactNode;
  className?: string;
}

function formatStorefrontVnd(amount?: number | string | null): string {
  const num =
    typeof amount === 'number'
      ? Number.isFinite(amount)
        ? amount
        : 0
      : typeof amount === 'string'
        ? Number.isFinite(parseFloat(amount))
          ? parseFloat(amount)
          : 0
        : 0;

  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(num);
}

/**
 * Thẻ sản phẩm tái hiện chính xác 1:1 giao diện MenuProductCard bên sushi-storefront:
 * - Khung dọc 3:4 (Mobile) & 4:5 (Desktop), nền sơn mài #161310
 * - Ảnh tràn viền object-cover + lớp phủ đen gradient 64% ở đáy
 * - Viền mảnh kiểu Nhật inset bên trong (border-amber-100/30)
 * - Tag danh mục góc trái trên, Tên món font Serif (Lora) 2 dòng, Giá vàng #f5ce69 & nút + đỏ chu sa
 */
export function StorefrontProductCard({
  name,
  sellingPrice,
  imageUrl,
  categoryName,
  isActive = true,
  viewport = 'desktop',
  onClick,
  actionOverlay,
  className = '',
}: StorefrontProductCardProps) {
  const { t } = useTranslation();
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const trimmedUrl = imageUrl?.trim() || '';
  const hasValidImage =
    isRenderableImageUrl(trimmedUrl) && failedSrc !== trimmedUrl;
  const displayTitle =
    name?.trim() || t('productPreview.fallbackDishName');
  const aspectClass =
    viewport === 'mobile'
      ? 'aspect-[3/4]'
      : viewport === 'desktop'
        ? 'aspect-[4/5]'
        : 'aspect-[3/4] sm:aspect-[4/5]';
  const aspectRatioStyle =
    viewport === 'mobile'
      ? '3 / 4'
      : viewport === 'desktop'
        ? '4 / 5'
        : undefined;

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      style={aspectRatioStyle ? { aspectRatio: aspectRatioStyle } : undefined}
      className={`group relative flex flex-col justify-end ${aspectClass} overflow-hidden rounded-md bg-[#161310] shadow-md shadow-black/30 select-none transition-all duration-300 ${
        onClick
          ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/45'
          : ''
      } ${!isActive ? 'opacity-80' : ''} ${className}`}
    >
      {/* 1. Full-bleed Photo / Storefront Fallback */}
      <div className="absolute inset-0 z-0">
        {hasValidImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={trimmedUrl}
            alt={displayTitle}
            onError={() => setFailedSrc(trimmedUrl)}
            className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex w-full h-full flex-col items-center justify-center bg-gradient-to-br from-[#2b241e] via-[#1c1714] to-[#120f0d] pb-14">
            <div className="flex w-11 h-11 items-center justify-center rounded-[4px] border border-amber-200/20 bg-white/5 text-amber-200/75 transition-transform duration-300 group-hover:scale-105">
              <ForkKnife size={20} />
            </div>
          </div>
        )}
      </div>

      {/* 2. Smooth dark lacquer bottom scrim (64% height) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[64%] z-[1] bg-gradient-to-t from-[#100d0b]/96 via-[#100d0b]/68 to-transparent" />

      {/* 3. Thin Japanese frame border inset around card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 z-10 rounded-[3px] border border-amber-100/30 transition-colors duration-500 group-hover:border-amber-200/55"
      />

      {/* 4. Category tag (top-left inside frame) */}
      {categoryName?.trim() && (
        <div className="pointer-events-none absolute left-3.5 top-3.5 z-20 max-w-[65%]">
          <span className="inline-block truncate max-w-full rounded-[2px] border border-amber-100/25 bg-black/60 px-2 py-0.5 text-[10px] font-medium tracking-[0.06em] text-amber-100/90">
            {categoryName.trim()}
          </span>
        </div>
      )}

      {/* 5. Inactive / Hidden indicator or Quick Admin Actions (top-right inside frame) */}
      {(actionOverlay || !isActive) && (
        <div
          className="absolute right-3 top-3 z-20 flex items-center gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          {!isActive && (
            <span className="inline-flex items-center gap-1 rounded-[2px] border border-zinc-400/30 bg-zinc-950/80 px-1.5 py-0.5 text-[10px] font-medium text-zinc-300 backdrop-blur-xs">
              <EyeSlash size={11} />
              <span>{t('productPreview.hiddenBadge')}</span>
            </span>
          )}
          {actionOverlay}
        </div>
      )}

      {/* 6. Bottom Caption (Dish Name + Gold Price + Vermilion Add Button) */}
      <div className="relative z-20 px-3.5 pb-3.5 pt-5 space-y-1.5 pointer-events-none">
        <h3 className="font-serif text-[15px] font-semibold leading-[1.3] text-stone-50 line-clamp-2 drop-shadow-[0_1px_2px_rgba(0,0,0,0.75)] transition-colors group-hover:text-amber-100">
          {displayTitle}
        </h3>

        <div className="flex items-center justify-between gap-2 min-w-0">
          <span className="min-w-0 truncate font-serif text-[14.5px] font-semibold tracking-[0.01em] text-[#f5ce69] tabular-nums">
            {formatStorefrontVnd(sellingPrice)}
          </span>

          <span
            aria-hidden="true"
            className="flex w-7.5 h-7.5 items-center justify-center rounded-[4px] border border-amber-100/75 bg-[#c53022] text-[#fdfaf5] shadow-[0_4px_12px_rgba(0,0,0,0.4)] shrink-0"
          >
            <Plus size={14} weight="bold" />
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * Thẻ OpenGraph khi chia sẻ liên kết chi tiết món ăn (/menu/[slug]) qua Zalo / Messenger / Facebook / Telegram:
 * Khớp 1:1 với generateMetadata() bên sushi-storefront/src/app/menu/[slug]/page.tsx
 */
export function StorefrontProductShareCard({
  name,
  sellingPrice,
  description,
  imageUrl,
}: {
  name?: string;
  sellingPrice?: number | string | null;
  description?: string | null;
  imageUrl?: string | null;
}) {
  const { t } = useTranslation();
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const trimmedUrl = imageUrl?.trim() || '';
  const hasValidImage =
    isRenderableImageUrl(trimmedUrl) && failedSrc !== trimmedUrl;
  const displayTitle =
    name?.trim() || t('productPreview.fallbackDishName');
  const priceFormatted = formatStorefrontVnd(sellingPrice);
  const ogTitle = `${displayTitle} - ${priceFormatted} | Hanbi Sushi`;
  const trimmedDesc = description?.trim();
  const ogDescription =
    trimmedDesc ||
    t('productPreview.shareOgDescFallback').replace('{name}', displayTitle);

  return (
    <div className="w-full rounded-lg overflow-hidden border border-sky-500/25 bg-[#1c2331] shadow-sm select-none">
      {/* Inline aspectRatio đảm bảo khung ảnh 1.91:1 luôn hiển thị đúng chiều cao, không bao giờ bị co về 0px */}
      <div
        className="w-full bg-[#161310] overflow-hidden relative shrink-0"
        style={{ aspectRatio: '1.91 / 1' }}
      >
        {hasValidImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={trimmedUrl}
            alt={ogTitle}
            onError={() => setFailedSrc(trimmedUrl)}
            className="absolute inset-0 w-full h-full object-cover object-center block"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col w-full h-full items-center justify-center gap-1.5 bg-gradient-to-br from-[#2b241e] via-[#1c1714] to-[#120f0d]">
            <div className="flex w-9 h-9 items-center justify-center rounded-[4px] border border-amber-200/20 bg-white/5 text-amber-200/75">
              <ForkKnife size={17} />
            </div>
            <span className="text-[10px] text-amber-100/50 font-medium">
              {t('productPreview.noShareImage')}
            </span>
          </div>
        )}
      </div>
      <div className="p-2.5 space-y-1">
        <div className="text-[11.5px] font-semibold text-white line-clamp-1">
          {ogTitle}
        </div>
        <div className="text-[10.5px] text-slate-300/85 line-clamp-2 leading-snug">
          {ogDescription}
        </div>
        <div className="text-[10px] text-sky-300/80 truncate pt-0.5">
          hanbi.vn
        </div>
      </div>
    </div>
  );
}

export interface StorefrontProductPreviewPanelProps {
  name?: string;
  sellingPrice?: number | string | null;
  description?: string | null;
  imageUrl?: string | null;
  categoryName?: string | null;
  isActive?: boolean;
  viewport?: 'desktop' | 'mobile';
  onViewportChange?: (viewport: 'desktop' | 'mobile') => void;
  defaultViewport?: 'desktop' | 'mobile';
  showSharePreview?: boolean;
  sideBySide?: boolean;
  size?: 'default' | 'lg';
  hint?: string;
  compact?: boolean;
  extraAction?: React.ReactNode;
}

/**
 * Khung Panel Xem trước gọn gàng:
 * - Ở cột hẹp (Form Tạo/Sửa & Modal Cắt ảnh): 3 tab chuyển tức thì [Web 4:5] | [Mobile 3:4] | [Chia sẻ]
 * - Ở khung rộng (Chi tiết món sideBySide): Hiển thị song song 2 cột Card Web/Mobile và Thẻ Chia sẻ liên kết.
 */
export function StorefrontProductPreviewPanel({
  name,
  sellingPrice,
  description,
  imageUrl,
  categoryName,
  isActive = true,
  viewport: controlledViewport,
  onViewportChange,
  defaultViewport = 'desktop',
  showSharePreview = true,
  sideBySide = false,
  size = 'default',
  hint,
  compact = false,
  extraAction,
}: StorefrontProductPreviewPanelProps) {
  const { t } = useTranslation();
  const isLarge = size === 'lg';
  const [internalTab, setInternalTab] = useState<StorefrontPreviewTab>(
    defaultViewport,
  );
  const [shareActiveInControlled, setShareActiveInControlled] = useState(false);

  const activeTab: StorefrontPreviewTab = sideBySide
    ? (controlledViewport ?? (internalTab === 'share' ? 'desktop' : internalTab))
    : controlledViewport
      ? shareActiveInControlled
        ? 'share'
        : controlledViewport
      : internalTab;

  const handleSelectTab = (next: StorefrontPreviewTab) => {
    setInternalTab(next);
    if (next === 'share') {
      setShareActiveInControlled(true);
    } else {
      setShareActiveInControlled(false);
      onViewportChange?.(next);
    }
  };

  return (
    <div
      className={`${
        isLarge ? 'p-4 sm:p-5 space-y-3.5' : 'p-3 space-y-2.5'
      } rounded-2xl bg-admin-surface/60 border border-admin-border/80`}
    >
      {/* Header & Compact Mode Tabs */}
      <div className={isLarge ? 'space-y-2.5' : 'space-y-2'}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <Storefront
              size={isLarge ? 17 : 15}
              className="text-admin-gold shrink-0"
              weight="fill"
            />
            <span
              className={`${
                isLarge ? 'text-xs' : 'text-2xs'
              } font-bold uppercase tracking-wider text-admin-text truncate`}
            >
              {t('productPreview.panelTitle')}
            </span>
          </div>

          {sideBySide && (
            <div className="inline-flex items-center rounded-lg border border-admin-border bg-admin-card p-0.5 shrink-0">
              <button
                type="button"
                onClick={() => handleSelectTab('desktop')}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-semibold transition-colors cursor-pointer ${
                  activeTab === 'desktop'
                    ? 'bg-admin-surface text-admin-gold border border-admin-gold/30'
                    : 'text-admin-text-muted hover:text-white border border-transparent'
                }`}
              >
                <Desktop size={12} />
                <span>Web 4:5</span>
              </button>
              <button
                type="button"
                onClick={() => handleSelectTab('mobile')}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-semibold transition-colors cursor-pointer ${
                  activeTab === 'mobile'
                    ? 'bg-admin-surface text-admin-gold border border-admin-gold/30'
                    : 'text-admin-text-muted hover:text-white border border-transparent'
                }`}
              >
                <DeviceMobile size={12} />
                <span>Mobile 3:4</span>
              </button>
            </div>
          )}
        </div>

        {!sideBySide && (
          <div
            className={`grid ${
              showSharePreview ? 'grid-cols-3' : 'grid-cols-2'
            } gap-1 rounded-xl border border-admin-border bg-admin-card p-1`}
          >
            <button
              type="button"
              onClick={() => handleSelectTab('desktop')}
              className={`inline-flex items-center justify-center gap-1.5 ${
                isLarge ? 'py-2 px-2 text-xs' : 'py-1.5 px-1.5 text-[10.5px]'
              } rounded-lg font-semibold transition-colors cursor-pointer ${
                activeTab === 'desktop'
                  ? 'bg-admin-surface text-admin-gold border border-admin-gold/30'
                  : 'text-admin-text-muted hover:text-white border border-transparent'
              }`}
            >
              <Desktop size={isLarge ? 14 : 12} className="shrink-0" />
              <span className="truncate">Web 4:5</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('mobile')}
              className={`inline-flex items-center justify-center gap-1.5 ${
                isLarge ? 'py-2 px-2 text-xs' : 'py-1.5 px-1.5 text-[10.5px]'
              } rounded-lg font-semibold transition-colors cursor-pointer ${
                activeTab === 'mobile'
                  ? 'bg-admin-surface text-admin-gold border border-admin-gold/30'
                  : 'text-admin-text-muted hover:text-white border border-transparent'
              }`}
            >
              <DeviceMobile size={isLarge ? 14 : 12} className="shrink-0" />
              <span className="truncate">Mobile 3:4</span>
            </button>
            {showSharePreview && (
              <button
                type="button"
                onClick={() => handleSelectTab('share')}
                className={`inline-flex items-center justify-center gap-1.5 ${
                  isLarge ? 'py-2 px-2 text-xs' : 'py-1.5 px-1.5 text-[10.5px]'
                } rounded-lg font-semibold transition-colors cursor-pointer ${
                  activeTab === 'share'
                    ? 'bg-sky-500/15 text-sky-300 border border-sky-400/35'
                    : 'text-admin-text-muted hover:text-white border border-transparent'
                }`}
              >
                <ShareNetwork size={isLarge ? 14 : 12} className="shrink-0" weight="bold" />
                <span className="truncate">
                  {t('productPreview.shareTabLabel')}
                </span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Preview Body */}
      {sideBySide && showSharePreview ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-stretch">
          <div className="rounded-xl border border-admin-border/70 bg-[#0e0f12] p-3 flex flex-col items-center justify-center">
            <div
              className={`w-full transition-all duration-200 ${
                activeTab === 'mobile' ? 'max-w-[178px]' : 'max-w-[196px]'
              }`}
            >
              <StorefrontProductCard
                name={name}
                sellingPrice={sellingPrice}
                imageUrl={imageUrl}
                categoryName={categoryName}
                isActive={isActive}
                viewport={activeTab === 'mobile' ? 'mobile' : 'desktop'}
              />
            </div>
          </div>

          <div className="rounded-xl border border-admin-border/70 bg-[#0e0f12] p-2.5 flex flex-col justify-center space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-admin-text-muted px-0.5">
              <ShareNetwork
                size={14}
                className="text-sky-400 shrink-0"
                weight="bold"
              />
              <span className="truncate">
                {t('productPreview.sharePreviewTitle')}
              </span>
            </div>
            <StorefrontProductShareCard
              name={name}
              sellingPrice={sellingPrice}
              description={description}
              imageUrl={imageUrl}
            />
          </div>
        </div>
      ) : activeTab === 'share' ? (
        <div
          className={`rounded-xl border border-admin-border/70 bg-[#0e0f12] ${
            isLarge ? 'p-4 sm:p-5 min-h-[365px]' : 'p-3 min-h-[250px]'
          } flex flex-col justify-center space-y-2.5`}
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-300/90 px-0.5">
            <ShareNetwork size={14} className="text-sky-400 shrink-0" weight="bold" />
            <span className="truncate">
              {t('productPreview.sharePreviewTitle')}
            </span>
          </div>
          <StorefrontProductShareCard
            name={name}
            sellingPrice={sellingPrice}
            description={description}
            imageUrl={imageUrl}
          />
        </div>
      ) : (
        <div
          className={`rounded-xl border border-admin-border/70 bg-[#0e0f12] ${
            isLarge ? 'p-4 sm:p-5 min-h-[365px]' : 'p-3'
          } flex flex-col items-center justify-center`}
        >
          <div
            className={`w-full transition-all duration-200 ${
              activeTab === 'mobile'
                ? isLarge
                  ? 'max-w-[234px]'
                  : compact
                    ? 'max-w-[172px]'
                    : 'max-w-[184px]'
                : isLarge
                  ? 'max-w-[256px]'
                  : compact
                    ? 'max-w-[188px]'
                    : 'max-w-[198px]'
            }`}
          >
            <StorefrontProductCard
              name={name}
              sellingPrice={sellingPrice}
              imageUrl={imageUrl}
              categoryName={categoryName}
              isActive={isActive}
              viewport={activeTab}
            />
          </div>
        </div>
      )}

      {/* Inactive notice or safe-zone caption */}
      {!isActive && (
        <div className="px-2.5 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/25 text-[11px] text-amber-300 leading-snug">
          {t('productPreview.inactiveNotice')}
        </div>
      )}

      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] text-admin-text-dim leading-snug flex-1">
          {hint || t('productPreview.safeZoneHint')}
        </p>
        {extraAction}
      </div>
    </div>
  );
}
