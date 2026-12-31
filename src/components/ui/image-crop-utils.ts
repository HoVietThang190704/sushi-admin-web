import type { Area } from 'react-easy-crop';
import type { TranslationKey } from '@/lib/i18n';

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

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

export function getRadianAngle(degreeValue: number): number {
  return (degreeValue * Math.PI) / 180;
}

export function rotateSize(width: number, height: number, rotation: number) {
  const rotRad = getRadianAngle(rotation);
  return {
    width:
      Math.abs(Math.cos(rotRad) * width) + Math.abs(Math.sin(rotRad) * height),
    height:
      Math.abs(Math.sin(rotRad) * width) + Math.abs(Math.cos(rotRad) * height),
  };
}

export function normalizeRotation(deg: number): number {
  const wrapped = ((((deg + 180) % 360) + 360) % 360) - 180;
  return wrapped === -180 ? 180 : wrapped;
}

export function renderFlippedCanvas(
  rawImg: HTMLImageElement,
  flipH: boolean,
  flipV: boolean,
): HTMLCanvasElement {
  const w = rawImg.naturalWidth || rawImg.width;
  const h = rawImg.naturalHeight || rawImg.height;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  ctx.translate(flipH ? w : 0, flipV ? h : 0);
  ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
  ctx.drawImage(rawImg, 0, 0);
  return canvas;
}

export function renderCroppedCanvas(
  image: HTMLImageElement,
  crop: Area,
  maxWidth: number,
  rotation = 0,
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

  if (rotation % 360 === 0) {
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

  const rotRad = getRadianAngle(rotation);
  const { width: bBoxWidth, height: bBoxHeight } = rotateSize(
    image.naturalWidth || image.width,
    image.naturalHeight || image.height,
    rotation,
  );

  const rotCanvas = document.createElement('canvas');
  rotCanvas.width = Math.max(1, Math.round(bBoxWidth));
  rotCanvas.height = Math.max(1, Math.round(bBoxHeight));
  const rotCtx = rotCanvas.getContext('2d');
  if (!rotCtx) {
    throw new Error('Canvas 2D context unavailable');
  }

  rotCtx.imageSmoothingEnabled = true;
  rotCtx.imageSmoothingQuality = 'high';
  rotCtx.translate(rotCanvas.width / 2, rotCanvas.height / 2);
  rotCtx.rotate(rotRad);
  rotCtx.translate(
    -(image.naturalWidth || image.width) / 2,
    -(image.naturalHeight || image.height) / 2,
  );
  rotCtx.drawImage(image, 0, 0);

  ctx.drawImage(
    rotCanvas,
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

export function getPresetsForMode(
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

export function matchClosestPreset(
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

export function resolveOutputFormat(sourceMime: string): {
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

export function extractBaseName(
  file?: File | null,
  sourceUrl?: string | null,
): string {
  if (file?.name) {
    return file.name.replace(/\.[^.]+$/, '') || 'image';
  }
  if (sourceUrl) {
    const lastSeg = sourceUrl.split('?')[0].split('/').pop() || 'image';
    return lastSeg.replace(/(-cropped)?\.[^.]+$/, '') || 'image';
  }
  return 'image';
}
