'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Cropper, { type Area } from 'react-easy-crop';
import { App, Button, Spin } from 'antd';
import {
  ArrowClockwise,
  ArrowCounterClockwise,
  ArrowsOutSimple,
  Check,
  FlipHorizontal,
  FlipVertical,
} from '@phosphor-icons/react';
import { useTranslation } from '@/lib/i18n';
import { ResponsiveModalDrawer } from './responsive-modal-drawer';
import { ImageCropPreviewColumn } from './image-crop-preview-panel';
import {
  extractBaseName,
  getPresetsForMode,
  IMAGE_CROP_PRESETS,
  loadImage,
  matchClosestPreset,
  normalizeRotation,
  renderCroppedCanvas,
  renderFlippedCanvas,
  resolveOutputFormat,
  type ImageCropPreset,
  type ImageCropPreviewMode,
  type ImageCropProductMeta,
} from './image-crop-utils';

export { IMAGE_CROP_PRESETS };
export type {
  ImageCropPreset,
  ImageCropPreviewMode,
  ImageCropProductMeta,
};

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

function ImageCropModalBody({
  file,
  sourceUrl,
  defaultAspect,
  previewMode = 'cms',
  previewTitle,
  productMeta,
  onCancel,
  onConfirm,
}: ImageCropModalProps) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const resolvedPreviewTitle =
    previewTitle?.trim() || t('imageCrop.defaultPreviewTitle');

  const activePresets = useMemo(
    () => getPresetsForMode(previewMode),
    [previewMode],
  );
  const resolvedDefaultAspect =
    defaultAspect ?? (previewMode === 'product' ? 4 / 5 : 16 / 9);

  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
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

  const rawImageRef = useRef<HTMLImageElement | null>(null);
  const baseImageUrlRef = useRef<string | null>(null);
  const flippedObjectUrlRef = useRef<string | null>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);
  const previewObjectUrlRef = useRef<string | null>(null);

  const onCancelRef = useRef(onCancel);
  const tRef = useRef(t);
  const messageRef = useRef(message);

  useEffect(() => {
    onCancelRef.current = onCancel;
    tRef.current = t;
    messageRef.current = message;
  }, [onCancel, t, message]);

  useEffect(() => {
    return () => {
      if (previewObjectUrlRef.current) {
        URL.revokeObjectURL(previewObjectUrlRef.current);
        previewObjectUrlRef.current = null;
      }
      if (flippedObjectUrlRef.current) {
        URL.revokeObjectURL(flippedObjectUrlRef.current);
        flippedObjectUrlRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    let active = true;
    let createdObjectUrl: string | null = null;
    rawImageRef.current = null;
    baseImageUrlRef.current = null;
    loadedImageRef.current = null;

    if (file) {
      createdObjectUrl = URL.createObjectURL(file);
      const urlToSet = createdObjectUrl;
      loadImage(urlToSet)
        .then((img) => {
          if (!active) return;
          rawImageRef.current = img;
          baseImageUrlRef.current = urlToSet;
          loadedImageRef.current = img;
          setSourceMime(file.type || 'image/jpeg');
          setImageUrl(urlToSet);
          setLoadingRemote(false);
        })
        .catch(() => {
          if (!active) return;
          setLoadingRemote(false);
          messageRef.current.error(tRef.current('productPreview.recropCorsError'));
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
          rawImageRef.current = img;
          baseImageUrlRef.current = createdObjectUrl;
          loadedImageRef.current = img;
          setSourceMime(blob.type || 'image/jpeg');
          setImageUrl(createdObjectUrl);
          setLoadingRemote(false);
        })
        .catch(() => {
          if (!active) return;
          setLoadingRemote(false);
          messageRef.current.error(tRef.current('productPreview.recropCorsError'));
          onCancelRef.current();
        });
    }

    return () => {
      active = false;
      rawImageRef.current = null;
      baseImageUrlRef.current = null;
      loadedImageRef.current = null;
      if (createdObjectUrl) {
        URL.revokeObjectURL(createdObjectUrl);
      }
    };
  }, [file, sourceUrl]);

  useEffect(() => {
    const rawImg = rawImageRef.current;
    const baseUrl = baseImageUrlRef.current;
    if (!rawImg || !baseUrl) return;

    if (!flipH && !flipV) {
      loadedImageRef.current = rawImg;
      setImageUrl(baseUrl);
      return;
    }

    let cancelled = false;
    let canvas: HTMLCanvasElement;
    try {
      canvas = renderFlippedCanvas(rawImg, flipH, flipV);
    } catch {
      return;
    }

    const { mimeType } = resolveOutputFormat(sourceMime);
    canvas.toBlob(
      async (blob) => {
        if (cancelled || !blob) return;
        const nextUrl = URL.createObjectURL(blob);
        try {
          const flippedImg = await loadImage(nextUrl);
          if (cancelled) {
            URL.revokeObjectURL(nextUrl);
            return;
          }
          if (flippedObjectUrlRef.current) {
            URL.revokeObjectURL(flippedObjectUrlRef.current);
          }
          flippedObjectUrlRef.current = nextUrl;
          loadedImageRef.current = flippedImg;
          setImageUrl(nextUrl);
        } catch {
          URL.revokeObjectURL(nextUrl);
        }
      },
      mimeType,
      mimeType === 'image/png' ? undefined : 0.95,
    );

    return () => {
      cancelled = true;
    };
  }, [flipH, flipV, sourceMime]);

  const handleCropComplete = useCallback(
    (_croppedArea: Area, pixels: Area) => {
      setCroppedAreaPixels(pixels);
    },
    [],
  );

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
          rotation,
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
  }, [imageUrl, croppedAreaPixels, sourceMime, rotation]);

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
        rotation,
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
            <div className="md:col-span-7 space-y-3">
              <div className="relative w-full h-64 sm:h-96 rounded-xl overflow-hidden bg-zinc-950 border border-admin-border">
                <Cropper
                  image={imageUrl}
                  crop={crop}
                  zoom={zoom}
                  rotation={rotation}
                  aspect={aspect}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onRotationChange={setRotation}
                  onCropComplete={handleCropComplete}
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setRotation((prev) => normalizeRotation(prev - 90))
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-admin-border bg-admin-surface text-admin-text-muted hover:text-white text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ArrowCounterClockwise size={14} />
                  <span>{t('imageCrop.rotateLeftBtn')}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setRotation((prev) => normalizeRotation(prev + 90))
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-admin-border bg-admin-surface text-admin-text-muted hover:text-white text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ArrowClockwise size={14} />
                  <span>{t('imageCrop.rotateRightBtn')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFlipH((prev) => !prev)}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    flipH
                      ? 'bg-admin-primary/15 border-admin-primary text-white'
                      : 'border-admin-border bg-admin-surface text-admin-text-muted hover:text-white'
                  }`}
                >
                  <FlipHorizontal size={14} />
                  <span>{t('imageCrop.flipHorizontalBtn')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFlipV((prev) => !prev)}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    flipV
                      ? 'bg-admin-primary/15 border-admin-primary text-white'
                      : 'border-admin-border bg-admin-surface text-admin-text-muted hover:text-white'
                  }`}
                >
                  <FlipVertical size={14} />
                  <span>{t('imageCrop.flipVerticalBtn')}</span>
                </button>
                {(rotation !== 0 || flipH || flipV) && (
                  <button
                    type="button"
                    onClick={() => {
                      setRotation(0);
                      setFlipH(false);
                      setFlipV(false);
                    }}
                    className="ml-auto px-2.5 py-1.5 rounded-lg border border-admin-border bg-admin-card text-admin-gold hover:border-admin-gold/50 text-xs transition-colors cursor-pointer"
                  >
                    {t('imageCrop.resetTransformBtn')}
                  </button>
                )}
              </div>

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

              <div className="space-y-2 px-1">
                <div className="flex items-center gap-3">
                  <span className="text-2xs text-admin-text-muted shrink-0 font-mono w-28">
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
                <div className="flex items-center gap-3">
                  <span className="text-2xs text-admin-text-muted shrink-0 font-mono w-28">
                    {t('imageCrop.rotationLabel')} ({rotation}°)
                  </span>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    step={1}
                    value={rotation}
                    onChange={(e) => setRotation(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <ImageCropPreviewColumn
              previewMode={previewMode}
              previewTitle={resolvedPreviewTitle}
              productMeta={productMeta}
              previewDataUrl={previewDataUrl}
              fallbackImageUrl={imageUrl}
              aspect={aspect}
              productViewport={productViewport}
              onProductViewportChange={handleProductViewportChange}
            />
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
