'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Cropper, { type Area } from 'react-easy-crop';
import { Button, Spin } from 'antd';
import {
  ArrowsOutSimple,
  Check,
  DeviceMobile,
  Globe,
  QrCode,
  ShareNetwork,
} from '@phosphor-icons/react';
import { ResponsiveModalDrawer } from './responsive-modal-drawer';
import { StorefrontProductPreviewPanel } from './storefront-product-card';
import { message } from './index';
import { useTranslation, type TranslationKey } from '@/lib/i18n';

export type ImageCropPreviewMode = 'product' | 'cms' | 'qr' | 'favicon';

export interface ImageCropProductMeta {
  name?: string;
  sellingPrice?: number | string | null;
  description?: string | null;
  categoryName?: string | null;
  isActive?: boolean;
}

export interface ImageCropPreset {
  key: string;
  label: string;
  hintKey: TranslationKey;
  aspect: number;
}

export const IMAGE_CROP_PRESETS: readonly ImageCropPreset[] = [
  {
    key: '4:5',
    label: '4:5',
    hintKey: 'imageCrop.presetProductDesktop',
    aspect: 4 / 5,
  },
  {
    key: '3:4',
    label: '3:4',
    hintKey: 'imageCrop.presetProductMobile',
    aspect: 3 / 4,
  },
  {
    key: '16:9',
    label: '16:9',
    hintKey: 'imageCrop.presetBanner',
    aspect: 16 / 9,
  },
  {
    key: '1.91:1',
    label: '1.91:1',
    hintKey: 'imageCrop.presetZalo',
    aspect: 1.91,
  },
  {
    key: '4:3',
    label: '4:3',
    hintKey: 'imageCrop.presetCategory',
    aspect: 4 / 3,
  },
  {
    key: '1:1',
    label: '1:1',
    hintKey: 'imageCrop.presetSquare',
    aspect: 1,
  },
];

const PRODUCT_CROP_PRESET_KEYS = new Set(['4:5', '3:4']);
const CMS_CROP_PRESET_KEYS = new Set(['16:9', '1.91:1', '4:3', '1:1', '3:4']);
const SQUARE_ONLY_PRESET_KEYS = new Set(['1:1']);

export interface ImageCropModalProps {
  file?: File | null;
  sourceUrl?: string | null;
  defaultAspect?: number;
  previewMode?: ImageCropPreviewMode;
  previewTitle?: string;
  productMeta?: ImageCropProductMeta;
  onCancel: () => void;
  onConfirm: (file: File) => void | Promise<void>;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function renderCroppedCanvas(
  image: HTMLImageElement,
  crop: Area,
  maxWidth: number,
): HTMLCanvasElement {
  const scale = crop.width > maxWidth ? maxWidth / crop.width : 1;
  const targetWidth = Math.max(1, Math.round(crop.width * scale));
  const targetHeight = Math.max(1, Math.round(crop.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  ctx.clearRect(0, 0, targetWidth, targetHeight);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(
    image,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    targetWidth,
    targetHeight,
  );

  return canvas;
}

function getPresetsForMode(
  mode: ImageCropPreviewMode,
): readonly ImageCropPreset[] {
  if (mode === 'product') {
    return IMAGE_CROP_PRESETS.filter((p) => PRODUCT_CROP_PRESET_KEYS.has(p.key));
  }
  if (mode === 'qr' || mode === 'favicon') {
    return IMAGE_CROP_PRESETS.filter((p) => SQUARE_ONLY_PRESET_KEYS.has(p.key));
  }
  return IMAGE_CROP_PRESETS.filter((p) => CMS_CROP_PRESET_KEYS.has(p.key));
}

function matchClosestPreset(
  presets: readonly ImageCropPreset[],
  targetAspect?: number,
): number {
  if (!presets.length) return targetAspect || 16 / 9;
  if (!targetAspect) return presets[0].aspect;
  let best = presets[0].aspect;
  let bestDiff = Math.abs(best - targetAspect);
  for (const preset of presets) {
    const diff = Math.abs(preset.aspect - targetAspect);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = preset.aspect;
    }
  }
  return best;
}

function resolveOutputFormat(sourceMime: string): {
  mimeType: string;
  ext: string;
  preserveAlpha: boolean;
} {
  if (sourceMime === 'image/png') {
    return { mimeType: 'image/png', ext: 'png', preserveAlpha: true };
  }
  if (sourceMime === 'image/webp') {
    return { mimeType: 'image/webp', ext: 'webp', preserveAlpha: true };
  }
  return { mimeType: 'image/jpeg', ext: 'jpg', preserveAlpha: false };
}

function extractBaseName(file?: File | null, sourceUrl?: string | null): string {
  if (file?.name) {
    return file.name.replace(/\.[^.]+$/, '') || 'image';
  }
  if (sourceUrl) {
    const lastSeg = sourceUrl.split('?')[0].split('/').pop() || 'image';
    return lastSeg.replace(/(-cropped)?\.[^.]+$/, '') || 'image';
  }
  return 'image';
}

function ImageCropModalBody({
  file,
  sourceUrl,
  defaultAspect,
  previewMode = 'cms',
  previewTitle = 'Hanbi Sushi — Tinh hoa ẩm thực Nhật',
  productMeta,
  onCancel,
  onConfirm,
}: ImageCropModalProps) {
  const { t } = useTranslation();
  const activePresets = useMemo(
    () => getPresetsForMode(previewMode),
    [previewMode],
  );
  const resolvedDefaultAspect =
    defaultAspect ?? (previewMode === 'product' ? 4 / 5 : 16 / 9);

  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [aspect, setAspect] = useState<number>(() =>
    matchClosestPreset(activePresets, resolvedDefaultAspect),
  );
  const [productViewport, setProductViewport] = useState<'desktop' | 'mobile'>(
    () => (Math.abs(resolvedDefaultAspect - 3 / 4) < 0.03 ? 'mobile' : 'desktop'),
  );
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [sourceMime, setSourceMime] = useState<string>(
    file?.type || 'image/jpeg',
  );
  const [loadingRemote, setLoadingRemote] = useState<boolean>(
    Boolean(!file && sourceUrl),
  );

  const loadedImageRef = useRef<HTMLImageElement | null>(null);
  const previewObjectUrlRef = useRef<string | null>(null);
  const onCancelRef = useRef(onCancel);
  const tRef = useRef(t);

  useEffect(() => {
    onCancelRef.current = onCancel;
    tRef.current = t;
  }, [onCancel, t]);

  useEffect(() => {
    return () => {
      if (previewObjectUrlRef.current) {
        URL.revokeObjectURL(previewObjectUrlRef.current);
        previewObjectUrlRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    let active = true;
    let createdObjectUrl: string | null = null;
    loadedImageRef.current = null;

    if (file) {
      createdObjectUrl = URL.createObjectURL(file);
      const urlToSet = createdObjectUrl;
      loadImage(urlToSet)
        .then((img) => {
          if (!active) return;
          loadedImageRef.current = img;
          setSourceMime(file.type || 'image/jpeg');
          setImageUrl(urlToSet);
          setLoadingRemote(false);
        })
        .catch(() => {
          if (!active) return;
          setLoadingRemote(false);
          message.error(tRef.current('productPreview.recropCorsError'));
          onCancelRef.current();
        });
    } else if (sourceUrl) {
      queueMicrotask(() => {
        if (active) setLoadingRemote(true);
      });
      fetch(sourceUrl, { mode: 'cors' })
        .then(async (res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.blob();
        })
        .then(async (blob) => {
          if (!active) return;
          createdObjectUrl = URL.createObjectURL(blob);
          const img = await loadImage(createdObjectUrl);
          if (!active) return;
          loadedImageRef.current = img;
          setSourceMime(blob.type || 'image/jpeg');
          setImageUrl(createdObjectUrl);
          setLoadingRemote(false);
        })
        .catch(() => {
          if (!active) return;
          setLoadingRemote(false);
          message.error(tRef.current('productPreview.recropCorsError'));
          onCancelRef.current();
        });
    }

    return () => {
      active = false;
      loadedImageRef.current = null;
      if (createdObjectUrl) {
        URL.revokeObjectURL(createdObjectUrl);
      }
    };
  }, [file, sourceUrl]);

  const handleCropComplete = useCallback(
    (_croppedArea: Area, pixels: Area) => {
      setCroppedAreaPixels(pixels);
    },
    [],
  );

  // Live preview thumbnail (reuses decoded HTMLImageElement & async Blob URL)
  useEffect(() => {
    const decodedImg = loadedImageRef.current;
    if (!imageUrl || !decodedImg || !croppedAreaPixels) return;
    let cancelled = false;
    const { preserveAlpha } = resolveOutputFormat(sourceMime);
    const previewMime = preserveAlpha ? 'image/png' : 'image/jpeg';
    const previewQuality = preserveAlpha ? undefined : 0.85;

    const timer = window.setTimeout(() => {
      try {
        const canvas = renderCroppedCanvas(
          decodedImg,
          croppedAreaPixels,
          480,
        );
        canvas.toBlob(
          (blob) => {
            if (cancelled || !blob) return;
            const nextUrl = URL.createObjectURL(blob);
            if (previewObjectUrlRef.current) {
              URL.revokeObjectURL(previewObjectUrlRef.current);
            }
            previewObjectUrlRef.current = nextUrl;
            setPreviewDataUrl(nextUrl);
          },
          previewMime,
          previewQuality,
        );
      } catch {
        // Ignore transient preview errors while image is swapping
      }
    }, 90);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [imageUrl, croppedAreaPixels, sourceMime]);

  const handleSelectAspect = (nextAspect: number) => {
    setAspect(nextAspect);
    if (previewMode === 'product') {
      if (Math.abs(nextAspect - 3 / 4) < 0.02) {
        setProductViewport('mobile');
      } else if (Math.abs(nextAspect - 4 / 5) < 0.02) {
        setProductViewport('desktop');
      }
    }
  };

  const handleProductViewportChange = (nextViewport: 'desktop' | 'mobile') => {
    setProductViewport(nextViewport);
    setAspect(nextViewport === 'mobile' ? 3 / 4 : 4 / 5);
  };

  const handleConfirmCropped = async () => {
    if (!imageUrl || !croppedAreaPixels) return;
    try {
      setSubmitting(true);
      const decodedImg =
        loadedImageRef.current ?? (await loadImage(imageUrl));
      const canvas = renderCroppedCanvas(
        decodedImg,
        croppedAreaPixels,
        1440,
      );
      const { mimeType, ext } = resolveOutputFormat(sourceMime);
      const baseName = extractBaseName(file, sourceUrl);

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (result) => {
            if (result) resolve(result);
            else reject(new Error('Failed to export cropped image'));
          },
          mimeType,
          mimeType === 'image/png' ? undefined : 0.88,
        );
      });

      const croppedFile = new File([blob], `${baseName}-cropped.${ext}`, {
        type: mimeType,
      });
      await onConfirm(croppedFile);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUseOriginal = async () => {
    if (!file) return;
    try {
      setSubmitting(true);
      await onConfirm(file);
    } finally {
      setSubmitting(false);
    }
  };

  const modalTitle =
    previewMode === 'product'
      ? t('imageCrop.modalTitleProduct')
      : t('imageCrop.modalTitle');

  return (
    <ResponsiveModalDrawer
      open={Boolean(file || sourceUrl)}
      onClose={submitting ? undefined : onCancel}
      closable={!submitting}
      maskClosable={!submitting}
      title={modalTitle}
      width="min(1020px, calc(100vw - 48px))"
      destroyOnHidden
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          <div>
            {file && (
              <Button
                onClick={() => void handleUseOriginal()}
                disabled={submitting}
                icon={<ArrowsOutSimple size={14} />}
                className="rounded-xl h-10"
              >
                {t('imageCrop.useOriginalBtn')}
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <Button
              onClick={onCancel}
              disabled={submitting}
              className="rounded-xl h-10 px-4"
            >
              {t('common.cancel')}
            </Button>
            <Button
              type="primary"
              loading={submitting}
              disabled={!croppedAreaPixels || loadingRemote}
              icon={<Check size={15} weight="bold" />}
              onClick={() => void handleConfirmCropped()}
              className="rounded-xl h-10 px-4 font-semibold"
            >
              {t('imageCrop.confirmCropBtn')}
            </Button>
          </div>
        </div>
      }
    >
      {loadingRemote ? (
        <div className="py-16 flex flex-col items-center justify-center gap-3 text-admin-text-muted">
          <Spin />
          <span className="text-xs">{t('imageCrop.loadingRemoteImage')}</span>
        </div>
      ) : (
        imageUrl && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-1">
            {/* Left: Interactive Cropper & Aspect Presets */}
            <div className="md:col-span-7 space-y-3">
              <div className="relative w-full h-64 sm:h-96 rounded-xl overflow-hidden bg-zinc-950 border border-admin-border">
                <Cropper
                  image={imageUrl}
                  crop={crop}
                  zoom={zoom}
                  aspect={aspect}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={handleCropComplete}
                />
              </div>

              {/* Aspect Ratio Presets */}
              {activePresets.length > 1 && (
                <div className="space-y-1.5">
                  <div className="text-2xs font-medium text-admin-text-muted">
                    {t('imageCrop.aspectSectionLabel')}
                  </div>
                  <div
                    className={`grid gap-1.5 ${
                      activePresets.length === 2
                        ? 'grid-cols-2'
                        : activePresets.length <= 4
                          ? 'grid-cols-4'
                          : 'grid-cols-5'
                    }`}
                  >
                    {activePresets.map((preset) => {
                      const active = Math.abs(aspect - preset.aspect) < 0.02;
                      return (
                        <button
                          key={preset.key}
                          type="button"
                          onClick={() => handleSelectAspect(preset.aspect)}
                          className={`px-1.5 py-1.5 rounded-lg border text-center transition-colors cursor-pointer ${
                            active
                              ? 'bg-admin-primary/15 border-admin-primary text-white'
                              : 'bg-admin-surface border-admin-border text-admin-text-muted hover:text-white'
                          }`}
                        >
                          <div className="text-xs font-mono font-semibold leading-tight">
                            {preset.label}
                          </div>
                          <div className="text-[10px] opacity-80 truncate">
                            {t(preset.hintKey)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Zoom Control */}
              <div className="flex items-center gap-3 px-1">
                <span className="text-2xs text-admin-text-muted shrink-0 font-mono">
                  {t('imageCrop.zoomLabel')} ({zoom.toFixed(1)}x)
                </span>
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full accent-red-500 cursor-pointer"
                />
              </div>
            </div>

            {/* Right: Context-Aware Live Preview */}
            <div className="md:col-span-5 space-y-3">
              {previewMode === 'product' && (
                <StorefrontProductPreviewPanel
                  name={productMeta?.name || previewTitle}
                  sellingPrice={productMeta?.sellingPrice}
                  description={productMeta?.description}
                  categoryName={productMeta?.categoryName}
                  isActive={productMeta?.isActive ?? true}
                  imageUrl={previewDataUrl || imageUrl}
                  viewport={productViewport}
                  onViewportChange={handleProductViewportChange}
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
                  {/* 1. Mobile Web Card Preview */}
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

                  {/* 2. Social Link Share Preview */}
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
                          hanbi.vn
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )
      )}
    </ResponsiveModalDrawer>
  );
}

export function ImageCropModal(props: ImageCropModalProps) {
  const { file, sourceUrl, defaultAspect, previewMode = 'cms' } = props;
  if (!file && !sourceUrl) return null;
  const sourceKey = file
    ? `file:${file.name}:${file.size}:${file.lastModified}`
    : `url:${sourceUrl}`;
  const modalKey = `${sourceKey}:${defaultAspect ?? 'auto'}:${previewMode}`;
  return <ImageCropModalBody key={modalKey} {...props} />;
}
