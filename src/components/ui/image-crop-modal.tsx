'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Cropper, { type Area } from 'react-easy-crop';
import { Button, Modal } from 'antd';
import { DeviceMobile, ChatCircleDots, Check, ArrowsOutSimple } from '@phosphor-icons/react';

export interface ImageCropPreset {
  key: string;
  label: string;
  hint: string;
  aspect: number;
}

export const IMAGE_CROP_PRESETS: readonly ImageCropPreset[] = [
  { key: '16:9', label: '16:9', hint: 'Banner / Web', aspect: 16 / 9 },
  { key: '1.91:1', label: '1.91:1', hint: 'Share Zalo', aspect: 1.91 },
  { key: '4:3', label: '4:3', hint: 'Món ăn', aspect: 4 / 3 },
  { key: '1:1', label: '1:1', hint: 'Logo / QR', aspect: 1 },
  { key: '3:4', label: '3:4', hint: 'Thẻ Mobile', aspect: 3 / 4 },
];

export interface ImageCropModalProps {
  file: File | null;
  defaultAspect?: number;
  previewTitle?: string;
  onCancel: () => void;
  onConfirm: (file: File) => void | Promise<void>;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

async function renderCroppedCanvas(
  imageSrc: string,
  crop: Area,
  maxWidth: number,
): Promise<HTMLCanvasElement> {
  const image = await loadImage(imageSrc);
  const scale = crop.width > maxWidth ? maxWidth / crop.width : 1;
  const targetWidth = Math.max(1, Math.round(crop.width * scale));
  const targetHeight = Math.max(1, Math.round(crop.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Không thể khởi tạo bộ xử lý ảnh trên trình duyệt');
  }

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

function matchClosestPreset(targetAspect?: number): number {
  if (!targetAspect) return 16 / 9;
  let best = IMAGE_CROP_PRESETS[0].aspect;
  let bestDiff = Math.abs(best - targetAspect);
  for (const preset of IMAGE_CROP_PRESETS) {
    const diff = Math.abs(preset.aspect - targetAspect);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = preset.aspect;
    }
  }
  return best;
}

function ImageCropModalBody({
  file,
  defaultAspect = 16 / 9,
  previewTitle = 'Hanbi Sushi — Tinh hoa ẩm thực Nhật',
  onCancel,
  onConfirm,
}: Omit<ImageCropModalProps, 'file'> & { file: File }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [aspect, setAspect] = useState<number>(() =>
    matchClosestPreset(defaultAspect),
  );
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [imageUrl, setImageUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const objectUrl = URL.createObjectURL(file);
    queueMicrotask(() => {
      if (active) {
        setImageUrl(objectUrl);
      }
    });
    return () => {
      active = false;
      URL.revokeObjectURL(objectUrl);
    };
  }, [file]);

  const handleCropComplete = useCallback(
    (_croppedArea: Area, pixels: Area) => {
      setCroppedAreaPixels(pixels);
    },
    [],
  );

  // Live preview thumbnail for Mobile & Zalo cards
  useEffect(() => {
    if (!imageUrl || !croppedAreaPixels) return;
    let cancelled = false;

    const timer = window.setTimeout(async () => {
      try {
        const canvas = await renderCroppedCanvas(imageUrl, croppedAreaPixels, 420);
        if (!cancelled) {
          setPreviewDataUrl(canvas.toDataURL('image/jpeg', 0.8));
        }
      } catch {
        // Ignore transient preview errors while image is swapping
      }
    }, 80);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [imageUrl, croppedAreaPixels]);

  const handleConfirmCropped = async () => {
    if (!file || !imageUrl || !croppedAreaPixels) return;
    try {
      setSubmitting(true);
      const canvas = await renderCroppedCanvas(imageUrl, croppedAreaPixels, 1440);
      const keepPng = file.type === 'image/png' && aspect === 1;
      const mimeType = keepPng ? 'image/png' : 'image/jpeg';
      const ext = keepPng ? 'png' : 'jpg';
      const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (result) => {
            if (result) resolve(result);
            else reject(new Error('Không thể xuất ảnh đã cắt'));
          },
          mimeType,
          0.88,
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

  return (
    <Modal
      open={Boolean(file)}
      onCancel={submitting ? undefined : onCancel}
      title="Chỉnh kích thước & xem trước hiển thị"
      width={780}
      destroyOnHidden
      mask={{ closable: !submitting }}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <Button
            onClick={() => void handleUseOriginal()}
            disabled={submitting}
            icon={<ArrowsOutSimple size={14} />}
          >
            Dùng ảnh gốc
          </Button>
          <div className="flex items-center gap-2">
            <Button onClick={onCancel} disabled={submitting}>
              Hủy
            </Button>
            <Button
              type="primary"
              loading={submitting}
              disabled={!croppedAreaPixels}
              icon={<Check size={15} weight="bold" />}
              onClick={() => void handleConfirmCropped()}
            >
              Cắt & Tải lên
            </Button>
          </div>
        </div>
      }
    >
      {imageUrl && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-2">
          {/* Left: Interactive Cropper & Aspect Presets */}
          <div className="md:col-span-7 space-y-3">
            <div className="relative w-full h-64 sm:h-72 rounded-xl overflow-hidden bg-zinc-950 border border-admin-border">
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
            <div className="space-y-1.5">
              <div className="text-2xs font-medium text-admin-text-muted">
                Chọn tỷ lệ khung (kéo ảnh hoặc cuộn để căn trọng tâm):
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {IMAGE_CROP_PRESETS.map((preset) => {
                  const active = Math.abs(aspect - preset.aspect) < 0.02;
                  return (
                    <button
                      key={preset.key}
                      type="button"
                      onClick={() => setAspect(preset.aspect)}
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
                        {preset.hint}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Zoom Control */}
            <div className="flex items-center gap-3 px-1">
              <span className="text-2xs text-admin-text-muted shrink-0">
                Thu phóng ({zoom.toFixed(1)}x)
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

          {/* Right: Live Mobile & Zalo Previews */}
          <div className="md:col-span-5 space-y-3">
            {/* 1. Mobile Web Card Preview */}
            <div className="p-2.5 rounded-xl bg-admin-surface/70 border border-admin-border space-y-1.5">
              <div className="flex items-center gap-1.5 text-2xs font-semibold text-admin-text-muted">
                <DeviceMobile size={14} className="text-sky-400" />
                <span>Xem trước trên Điện thoại</span>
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
                    Hiển thị trên trình duyệt mobile
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Zalo Link Share Preview */}
            <div className="p-2.5 rounded-xl bg-admin-surface/70 border border-admin-border space-y-1.5">
              <div className="flex items-center gap-1.5 text-2xs font-semibold text-admin-text-muted">
                <ChatCircleDots size={14} className="text-blue-400" />
                <span>Xem trước khi chia sẻ Zalo</span>
              </div>
              <div className="rounded-lg overflow-hidden border border-blue-500/30 bg-[#1c2331]">
                <div className="w-full aspect-[1.91/1] bg-zinc-950 overflow-hidden">
                  {previewDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={previewDataUrl}
                      alt="Zalo preview"
                      className="w-full h-full object-cover"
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
          </div>
        </div>
      )}
    </Modal>
  );
}

export function ImageCropModal({
  file,
  defaultAspect = 16 / 9,
  previewTitle = 'Hanbi Sushi — Tinh hoa ẩm thực Nhật',
  onCancel,
  onConfirm,
}: ImageCropModalProps) {
  if (!file) return null;
  const fileKey = `${file.name}:${file.size}:${file.lastModified}:${defaultAspect}`;
  return (
    <ImageCropModalBody
      key={fileKey}
      file={file}
      defaultAspect={defaultAspect}
      previewTitle={previewTitle}
      onCancel={onCancel}
      onConfirm={onConfirm}
    />
  );
}
