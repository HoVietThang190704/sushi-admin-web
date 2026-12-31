'use client';

import React from 'react';
import {
  DeviceMobile,
  Globe,
  QrCode,
  ShareNetwork,
} from '@phosphor-icons/react';
import { useTranslation } from '@/lib/i18n';
import { StorefrontProductPreviewPanel } from './storefront-product-card';
import type {
  ImageCropPreviewMode,
  ImageCropProductMeta,
} from './image-crop-utils';

export interface ImageCropPreviewColumnProps {
  previewMode: ImageCropPreviewMode;
  previewTitle: string;
  productMeta?: ImageCropProductMeta;
  previewDataUrl: string | null;
  fallbackImageUrl: string;
  aspect: number;
  productViewport: 'desktop' | 'mobile';
  onProductViewportChange: (viewport: 'desktop' | 'mobile') => void;
}

export function ImageCropPreviewColumn({
  previewMode,
  previewTitle,
  productMeta,
  previewDataUrl,
  fallbackImageUrl,
  aspect,
  productViewport,
  onProductViewportChange,
}: ImageCropPreviewColumnProps) {
  const { t } = useTranslation();

  return (
    <div className="md:col-span-5 space-y-3">
      {previewMode === 'product' && (
        <StorefrontProductPreviewPanel
          name={productMeta?.name || previewTitle}
          sellingPrice={productMeta?.sellingPrice}
          description={productMeta?.description}
          categoryName={productMeta?.categoryName}
          isActive={productMeta?.isActive ?? true}
          imageUrl={previewDataUrl || fallbackImageUrl}
          viewport={productViewport}
          onViewportChange={onProductViewportChange}
          compact
        />
      )}

      {(previewMode === 'qr' || previewMode === 'favicon') && (
        <div className="p-3 rounded-2xl bg-admin-surface/60 border border-admin-border/80 space-y-2.5">
          <div className="flex items-center gap-1.5 text-2xs font-bold uppercase tracking-wider text-admin-text">
            {previewMode === 'qr' ? (
              <QrCode size={15} className="text-admin-gold shrink-0" />
            ) : (
              <Globe size={15} className="text-admin-gold shrink-0" />
            )}
            <span>{t('imageCrop.squarePreviewTitle')}</span>
          </div>

          <div className="rounded-xl border border-admin-border/70 bg-[#0e0f12] p-4 flex flex-col items-center justify-center gap-2.5">
            <div
              className={`overflow-hidden rounded-xl border border-admin-border ${
                previewMode === 'qr'
                  ? 'w-44 h-44 bg-white p-2'
                  : 'w-24 h-24 bg-zinc-900 p-2'
              } flex items-center justify-center`}
            >
              {previewDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewDataUrl}
                  alt={previewTitle}
                  className="w-full h-full object-contain"
                />
              ) : null}
            </div>
            <div className="text-xs font-semibold text-admin-text text-center truncate max-w-full">
              {previewTitle}
            </div>
          </div>

          <p className="text-[11px] text-admin-text-dim leading-snug">
            {previewMode === 'qr'
              ? t('imageCrop.qrPreviewSub')
              : t('imageCrop.faviconPreviewSub')}
          </p>
        </div>
      )}

      {previewMode === 'cms' && (
        <>
          <div className="p-2.5 rounded-xl bg-admin-surface/70 border border-admin-border space-y-1.5">
            <div className="flex items-center gap-1.5 text-2xs font-semibold text-admin-text-muted">
              <DeviceMobile size={14} className="text-sky-400" />
              <span>{t('imageCrop.mobilePreviewTitle')}</span>
            </div>
            <div className="max-w-[190px] mx-auto rounded-lg overflow-hidden border border-admin-border bg-zinc-900">
              <div
                className="w-full bg-zinc-950 overflow-hidden"
                style={{ aspectRatio: String(aspect) }}
              >
                {previewDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewDataUrl}
                    alt="Mobile preview"
                    className="w-full h-full object-cover"
                  />
                ) : null}
              </div>
              <div className="p-2 space-y-0.5">
                <div className="text-[11px] font-semibold text-admin-text truncate">
                  {previewTitle}
                </div>
                <div className="text-[10px] text-admin-text-dim">
                  {t('imageCrop.mobilePreviewSub')}
                </div>
              </div>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-admin-surface/70 border border-admin-border space-y-1.5">
            <div className="flex items-center gap-1.5 text-2xs font-semibold text-admin-text-muted">
              <ShareNetwork size={14} className="text-sky-400" weight="bold" />
              <span>{t('imageCrop.zaloPreviewTitle')}</span>
            </div>
            <div className="rounded-lg overflow-hidden border border-sky-500/25 bg-[#1c2331]">
              <div
                className="w-full bg-zinc-950 overflow-hidden relative"
                style={{ aspectRatio: '1.91 / 1' }}
              >
                {previewDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewDataUrl}
                    alt="Social preview"
                    className="absolute inset-0 w-full h-full object-cover block"
                  />
                ) : null}
              </div>
              <div className="p-2 space-y-0.5">
                <div className="text-[11px] font-semibold text-white truncate">
                  {previewTitle}
                </div>
                <div className="text-[10px] text-blue-300/80 truncate">
                  {t('imageCrop.defaultDomainPreview')}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
