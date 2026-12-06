'use client';

import React from 'react';
import Image from 'next/image';
import { Button, Input, Switch } from 'antd';
import {
  ArrowCounterClockwise,
  CalendarBlank,
  Check,
  DotsSixVertical,
  FileXls,
  Images,
  LinkSimple,
  PencilSimple,
  Spinner,
  Trash,
  UploadSimple,
  X,
} from '@phosphor-icons/react';
import { SUSHICOLORS } from '@/lib/theme';
import { ResponsiveModalDrawer } from './responsive-modal-drawer';

// =============================================================================
// 1. SushiSectionCard — Khung Card cấu hình chuẩn (Icon vàng + Title + Actions)
// =============================================================================

export interface SushiSectionCardProps {
  icon: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  onRestoreDefault?: () => void;
  restoreLabel?: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function SushiSectionCard({
  icon,
  title,
  description,
  onRestoreDefault,
  restoreLabel = 'Khôi phục mặc định',
  headerRight,
  children,
  className = '',
}: SushiSectionCardProps) {
  return (
    <div
      className={`p-4 sm:p-5 rounded-2xl bg-sushi-card border border-sushi-border/80 shadow-sm space-y-4 ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-sushi-border/60">
        <div className="flex items-start gap-2.5 min-w-0">
          <span className="text-sushi-gold shrink-0 mt-0.5 flex items-center">
            {icon}
          </span>
          <div className="min-w-0">
            <span className="font-semibold text-sm text-sushi-text block">
              {title}
            </span>
            {description && (
              <span className="text-2xs text-sushi-text-muted leading-relaxed block mt-0.5">
                {description}
              </span>
            )}
          </div>
        </div>

        {(onRestoreDefault || headerRight) && (
          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
            {onRestoreDefault && (
              <Button
                size="small"
                onClick={onRestoreDefault}
                className="flex-1 sm:flex-initial justify-center h-8 rounded-lg border-sushi-border text-sushi-text-muted hover:text-white text-2xs flex items-center gap-1"
              >
                <ArrowCounterClockwise size={13} />
                <span>{restoreLabel}</span>
              </Button>
            )}
            {headerRight}
          </div>
        )}
      </div>

      {children}
    </div>
  );
}

// =============================================================================
// 2. SushiCmsItemRow — Hàng danh sách mục CMS (Hỗ trợ Drag & Drop, Switch, Edit)
// =============================================================================

export interface SushiCmsItemRowProps {
  badge: string;
  title: React.ReactNode;
  titleBadges?: React.ReactNode;
  subtitle?: React.ReactNode;
  thumbnail?: React.ReactNode;
  isEditing?: boolean;
  isActive?: boolean;
  isDragging?: boolean;
  isDragOver?: boolean;
  onClick: () => void;
  editLabel?: string;
  switchConfig?: {
    checked: boolean;
    onChange: (checked: boolean) => void;
    checkedLabel?: string;
    uncheckedLabel?: string;
  };
  onDelete?: () => void;
  deleteTitle?: string;
  onPointerDragStart?: (e: React.PointerEvent<HTMLDivElement>) => void;
  dndItemProps?: React.HTMLAttributes<HTMLDivElement> & {
    'data-dnd-list'?: string;
    'data-dnd-index'?: number;
  };
}

export function SushiCmsItemRow({
  badge,
  title,
  titleBadges,
  subtitle,
  thumbnail,
  isEditing = false,
  isActive = true,
  isDragging = false,
  isDragOver = false,
  onClick,
  editLabel = 'Chỉnh sửa',
  switchConfig,
  onDelete,
  deleteTitle = 'Xóa mục này',
  onPointerDragStart,
  dndItemProps,
}: SushiCmsItemRowProps) {
  const stateClasses = isDragging
    ? 'border-sushi-gold bg-sushi-gold/10 shadow-lg ring-2 ring-sushi-gold/60 scale-[1.01] z-10 relative'
    : isDragOver
      ? 'border-sushi-gold bg-sushi-gold/10 shadow-lg ring-2 ring-sushi-gold/50'
      : isEditing
        ? 'bg-zinc-900/80 border-sushi-gold/50 shadow-md ring-1 ring-sushi-gold/30'
        : isActive
          ? 'bg-zinc-900/50 border-sushi-border/70 hover:border-zinc-700'
          : 'bg-zinc-950/40 border-zinc-800/60 opacity-65';

  return (
    <div
      {...dndItemProps}
      className={`rounded-xl border transition-all overflow-hidden ${stateClasses}`}
    >
      <div
        onClick={onClick}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 px-3.5 py-3 cursor-pointer select-none hover:bg-white/[0.02] transition-colors"
      >
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          {onPointerDragStart && (
            <div
              title="Chạm giữ và kéo để thay đổi thứ tự hiển thị"
              onClick={(e) => e.stopPropagation()}
              onPointerDown={onPointerDragStart}
              style={{ touchAction: 'none' }}
              className="p-2 -ml-1.5 rounded-lg cursor-grab active:cursor-grabbing text-zinc-400 hover:text-sushi-gold active:text-sushi-gold hover:bg-white/5 active:bg-sushi-gold/15 transition-colors shrink-0 touch-none select-none"
            >
              <DotsSixVertical size={20} weight="bold" />
            </div>
          )}

          <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-md text-2xs font-bold bg-sushi-gold/15 text-sushi-gold border border-sushi-gold/30 shrink-0">
            {badge}
          </span>

          {thumbnail}

          <div className="min-w-0 flex-1">
            <div className="flex items-center flex-wrap gap-1.5">
              <span className="text-xs sm:text-sm font-semibold text-sushi-text line-clamp-1">
                {title}
              </span>
              {titleBadges}
            </div>
            {subtitle && (
              <span className="text-2xs text-sushi-text-muted line-clamp-1 block mt-0.5">
                {subtitle}
              </span>
            )}
          </div>
        </div>

        <div
          className={`flex items-center ${
            switchConfig ? 'justify-between sm:justify-end' : 'justify-end'
          } gap-2 pt-2 sm:pt-0 border-t border-zinc-800/70 sm:border-t-0 shrink-0`}
          onClick={(e) => e.stopPropagation()}
        >
          {switchConfig && (
            <div className="flex items-center gap-1.5">
              <Switch
                size="small"
                checked={switchConfig.checked}
                onChange={switchConfig.onChange}
                checkedChildren={switchConfig.checkedLabel}
                unCheckedChildren={switchConfig.uncheckedLabel}
              />
            </div>
          )}

          <div className="flex items-center gap-1.5">
            <Button
              size="small"
              onClick={onClick}
              className="rounded-lg text-2xs flex items-center gap-1 px-2.5 border-zinc-700 text-sushi-text-muted hover:text-white hover:border-sushi-gold/60"
            >
              <PencilSimple size={13} />
              <span>{editLabel}</span>
            </Button>
            {onDelete && (
              <button
                type="button"
                onClick={onDelete}
                title={deleteTitle}
                className="p-1.5 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors cursor-pointer"
              >
                <Trash size={15} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================================================
// 3. CdnImageUploadCard — Khung xem trước ảnh + nút Upload Cloudinary + ô URL
// =============================================================================

export interface CdnImageUploadCardProps {
  imageUrl: string;
  alt: string;
  aspectClass?: string;
  maxWidthClass?: string;
  imageFit?: 'cover' | 'contain';
  emptyText?: string;
  uploadButtonText?: string;
  urlLabel?: string;
  placeholder?: string;
  hideUrlInput?: boolean;
  isUploading?: boolean;
  onTriggerUpload: () => void;
  onUrlChange?: (url: string) => void;
  onRemove?: () => void;
  removeLabel?: string;
  onPaste?: (e: React.ClipboardEvent<HTMLInputElement>) => void;
}

export function isRenderableImageUrl(url?: string | null): boolean {
  if (!url) return false;
  return (
    url.startsWith('/') ||
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('data:image/')
  );
}

export function CdnImageUploadCard({
  imageUrl,
  alt,
  aspectClass = 'aspect-[16/10]',
  maxWidthClass = '',
  imageFit = 'cover',
  emptyText = 'Chưa có ảnh',
  uploadButtonText = 'Tải ảnh từ máy lên Cloudinary CDN',
  urlLabel = 'Hoặc dán trực tiếp URL ảnh CDN:',
  placeholder = 'https://res.cloudinary.com/...',
  hideUrlInput = false,
  isUploading = false,
  onTriggerUpload,
  onUrlChange,
  onRemove,
  removeLabel = 'Xóa ảnh',
  onPaste,
}: CdnImageUploadCardProps) {
  const valid = isRenderableImageUrl(imageUrl);

  return (
    <div className="space-y-2.5">
      <div
        onClick={!valid && !isUploading ? onTriggerUpload : undefined}
        className={`relative w-full ${aspectClass} ${maxWidthClass} rounded-xl overflow-hidden border ${
          valid
            ? 'border-sushi-border bg-zinc-950'
            : 'border-dashed border-zinc-700/80 hover:border-sushi-primary/60 bg-zinc-950/70 cursor-pointer transition-colors'
        } flex items-center justify-center`}
      >
        {valid ? (
          <Image
            src={imageUrl}
            alt={alt}
            fill
            unoptimized
            className={imageFit === 'contain' ? 'object-contain p-2' : 'object-cover'}
          />
        ) : (
          <div className="text-center p-4 space-y-1">
            <Images size={28} className="text-zinc-600 mx-auto" />
            <p className="text-2xs text-zinc-500">{emptyText}</p>
          </div>
        )}
        {isUploading && (
          <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center gap-1.5 text-sushi-gold">
            <Spinner size={22} className="animate-spin" />
            <span className="text-2xs font-medium">Đang tải lên CDN...</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Button
          onClick={onTriggerUpload}
          disabled={isUploading}
          className="flex-1 h-9 rounded-xl border-sushi-border text-sushi-text hover:text-white flex items-center justify-center gap-1.5 text-xs font-medium"
        >
          <UploadSimple size={15} />
          <span>{uploadButtonText}</span>
        </Button>

        {valid && onRemove && (
          <Button
            danger
            onClick={onRemove}
            disabled={isUploading}
            title={removeLabel}
            aria-label={removeLabel}
            icon={<Trash size={14} />}
            className="h-9 px-3 rounded-xl shrink-0"
          />
        )}
      </div>

      {!hideUrlInput && onUrlChange && (
        <div className="space-y-1">
          <span className="text-2xs text-sushi-text-muted flex items-center gap-1">
            <LinkSimple size={12} />
            <span>{urlLabel}</span>
          </span>
          <Input
            size="middle"
            value={imageUrl}
            onChange={(e) => onUrlChange(e.target.value)}
            onPaste={onPaste}
            placeholder={placeholder}
            className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-sushi-text font-mono"
          />
        </div>
      )}
    </div>
  );
}

// =============================================================================
// 4. CdnUrlUploadBox — Hộp gọn Tải ảnh nền CDN + Input URL + Các tùy chọn con
// =============================================================================

export interface CdnUrlUploadBoxProps {
  title: string;
  hint?: string;
  url: string;
  placeholder?: string;
  isUploading?: boolean;
  onTriggerUpload: () => void;
  onUrlChange: (url: string) => void;
  onPaste?: (e: React.ClipboardEvent<HTMLInputElement>) => void;
  children?: React.ReactNode;
}

export function CdnUrlUploadBox({
  title,
  hint,
  url,
  placeholder = 'https://res.cloudinary.com/... hoặc dán trực tiếp ảnh / URL ảnh nền',
  isUploading = false,
  onTriggerUpload,
  onUrlChange,
  onPaste,
  children,
}: CdnUrlUploadBoxProps) {
  return (
    <div className="p-3.5 rounded-xl bg-zinc-900/80 border border-zinc-800 space-y-3.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold text-sushi-gold block">
            {title}
          </span>
          {hint && (
            <span className="text-[11px] text-sushi-text-muted">{hint}</span>
          )}
        </div>
        <Button
          size="small"
          onClick={onTriggerUpload}
          disabled={isUploading}
          className="h-8 rounded-lg border-sushi-border text-sushi-text hover:text-white flex items-center gap-1.5 text-2xs shrink-0"
        >
          {isUploading ? (
            <Spinner size={14} className="animate-spin" />
          ) : (
            <UploadSimple size={14} />
          )}
          <span>{isUploading ? 'Đang tải lên CDN...' : 'Chọn ảnh từ máy'}</span>
        </Button>
      </div>

      <Input
        value={url}
        onChange={(e) => onUrlChange(e.target.value)}
        onPaste={onPaste}
        placeholder={placeholder}
        prefix={
          <LinkSimple size={14} className="text-sushi-text-muted mr-1" />
        }
        className="rounded-lg bg-zinc-950 border-zinc-700 text-xs text-sushi-text"
      />

      {children}
    </div>
  );
}

// =============================================================================
// 5. SettingRangeSlider — Thanh trượt thông số (%, px) kèm 3 nhãn mốc gợi ý
// =============================================================================

export interface SettingRangeSliderProps {
  label: string;
  value: number;
  unit?: string;
  min: number;
  max: number;
  step?: number;
  marks?: [string, string, string];
  onChange: (val: number) => void;
}

export function SettingRangeSlider({
  label,
  value,
  unit = '%',
  min,
  max,
  step = 1,
  marks,
  onChange,
}: SettingRangeSliderProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-2xs font-medium text-sushi-text-muted">
          {label}
        </label>
        <span className="text-xs font-bold text-sushi-gold">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-amber-500 cursor-pointer"
      />
      {marks && (
        <div className="flex justify-between text-[10px] text-sushi-text-muted">
          <span>{marks[0]}</span>
          <span>{marks[1]}</span>
          <span>{marks[2]}</span>
        </div>
      )}
    </div>
  );
}

// =============================================================================
// 6. SushiMetricGrid — Lưới thẻ chỉ số KPI chuẩn kiến trúc Ledger 1px
// =============================================================================

export interface SushiMetricItem {
  key?: string;
  label: React.ReactNode;
  value: React.ReactNode;
  valueClassName?: string;
  topRight?: React.ReactNode;
  subLeft?: React.ReactNode;
  subRight?: React.ReactNode;
}

export interface SushiMetricGridProps {
  items: SushiMetricItem[];
  columns?: 2 | 3 | 4;
  className?: string;
}

export function SushiMetricGrid({
  items,
  columns = 4,
  className = '',
}: SushiMetricGridProps) {
  const colClass =
    columns === 2
      ? 'grid-cols-1 sm:grid-cols-2'
      : columns === 3
        ? 'grid-cols-1 sm:grid-cols-3'
        : 'grid-cols-2 lg:grid-cols-4';

  return (
    <div
      className={`grid ${colClass} gap-px bg-sushi-border border border-sushi-border rounded-xl overflow-hidden ${className}`}
    >
      {items.map((item, idx) => {
        const hasStackedFooter = Boolean(item.subLeft);
        return (
          <div
            key={item.key ?? idx}
            className="bg-sushi-card p-3.5 sm:p-4 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[11px] font-mono uppercase tracking-wider text-sushi-text-muted">
                {item.label}
              </span>
              {item.topRight}
            </div>

            {hasStackedFooter ? (
              <>
                <div
                  className={`mt-2 text-lg sm:text-2xl font-semibold font-mono tracking-tight ${
                    item.valueClassName || 'text-sushi-text'
                  }`}
                >
                  {item.value}
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] font-mono text-sushi-text-dim">
                  <span>{item.subLeft}</span>
                  {item.subRight && <span>{item.subRight}</span>}
                </div>
              </>
            ) : (
              <div className="mt-2 flex items-baseline justify-between gap-2">
                <span
                  className={`text-xl sm:text-2xl font-semibold font-mono tracking-tight ${
                    item.valueClassName || 'text-sushi-text'
                  }`}
                >
                  {item.value}
                </span>
                {item.subRight && (
                  <span className="text-2xs font-mono text-sushi-text-dim truncate">
                    {item.subRight}
                  </span>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// =============================================================================
// 7. SushiExportButton — Nút Xuất Excel chuẩn màu Emerald dùng chung
// =============================================================================

export interface SushiExportButtonProps {
  onClick: () => void;
  label?: React.ReactNode;
  disabled?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}

export function SushiExportButton({
  onClick,
  label = 'Xuất Excel',
  disabled = false,
  size = 'md',
  className = '',
}: SushiExportButtonProps) {
  const sizeClass = size === 'sm' ? 'h-8 px-3 rounded-lg' : 'h-9 px-3 rounded-xl';
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`${sizeClass} bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 hover:bg-emerald-500/25 disabled:opacity-40 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 ${className}`}
    >
      <FileXls size={15} weight="bold" className="shrink-0" />
      <span className="truncate">{label}</span>
    </button>
  );
}

// =============================================================================
// 8. SushiDataPanel — Khung Panel chuẩn bọc Toolbar + Bảng / Mobile Card List
// =============================================================================

export interface SushiDataPanelProps {
  toolbar?: React.ReactNode;
  toolbarClassName?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function SushiDataPanel({
  toolbar,
  toolbarClassName = '',
  footer,
  children,
  className = '',
}: SushiDataPanelProps) {
  return (
    <div
      className={`rounded-xl bg-sushi-card border border-sushi-border overflow-hidden ${className}`}
    >
      {toolbar && (
        <div
          className={`p-3 sm:px-4 border-b border-sushi-border ${toolbarClassName}`}
        >
          {toolbar}
        </div>
      )}
      {children}
      {footer}
    </div>
  );
}

// =============================================================================
// 9. SushiModalFooter — Bộ nút Hủy / Lưu chuẩn cho Modal & Drawer
// =============================================================================

export interface SushiModalFooterProps {
  onCancel: () => void;
  onSubmit?: () => void;
  cancelText?: React.ReactNode;
  submitText?: React.ReactNode;
  submitIcon?: React.ReactNode;
  submitHtmlType?: 'button' | 'submit' | 'reset';
  submitForm?: string;
  loading?: boolean;
  disabled?: boolean;
  cancelDisabled?: boolean;
  className?: string;
  submitClassName?: string;
}

export function SushiModalFooter({
  onCancel,
  onSubmit,
  cancelText = 'Hủy',
  submitText = 'Lưu',
  submitIcon,
  submitHtmlType = 'button',
  submitForm,
  loading = false,
  disabled = false,
  cancelDisabled = false,
  className = '',
  submitClassName = '',
}: SushiModalFooterProps) {
  return (
    <div className={`grid grid-cols-2 gap-3 sm:flex sm:justify-end ${className}`}>
      <Button
        onClick={onCancel}
        disabled={loading || cancelDisabled}
        className="w-full sm:w-auto h-10 sm:h-9 rounded-xl font-medium"
      >
        {cancelText}
      </Button>
      <Button
        type="primary"
        htmlType={submitHtmlType}
        form={submitForm}
        loading={loading}
        disabled={disabled}
        icon={submitIcon}
        onClick={onSubmit}
        style={{
          background: SUSHICOLORS.primary,
          borderColor: SUSHICOLORS.primaryHover,
          boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 1px 2px rgba(0, 0, 0, 0.4)',
          color: '#ffffff',
        }}
        className={`w-full sm:w-auto h-10 sm:h-9 rounded-xl font-semibold transition-all duration-150 cursor-pointer ${submitClassName}`}
      >
        {submitText}
      </Button>
    </div>
  );
}

// =============================================================================
// 10. SushiStatusBadge — Huy hiệu trạng thái đồng bộ (Active/Inactive/Safe/Low/Out)
// =============================================================================

export type SushiStatusVariant = 'success' | 'neutral' | 'warning' | 'danger' | 'info';

export interface SushiStatusBadgeProps {
  variant: SushiStatusVariant;
  label: React.ReactNode;
  pulse?: boolean;
  size?: 'xs' | 'sm';
  className?: string;
}

const STATUS_BADGE_STYLES: Record<
  SushiStatusVariant,
  { wrap: string; dot: string }
> = {
  success: {
    wrap: 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400',
    dot: 'bg-emerald-500',
  },
  neutral: {
    wrap: 'bg-zinc-500/10 border-zinc-500/25 text-zinc-400',
    dot: 'bg-zinc-500',
  },
  warning: {
    wrap: 'bg-amber-500/15 border-amber-500/35 text-amber-400',
    dot: 'bg-amber-500',
  },
  danger: {
    wrap: 'bg-rose-500/15 border-rose-500/35 text-rose-400',
    dot: 'bg-rose-500',
  },
  info: {
    wrap: 'bg-blue-500/10 border-blue-500/25 text-blue-400',
    dot: 'bg-blue-500',
  },
};

export function SushiStatusBadge({
  variant,
  label,
  pulse = false,
  size = 'sm',
  className = '',
}: SushiStatusBadgeProps) {
  const palette = STATUS_BADGE_STYLES[variant];
  const sizeClasses =
    size === 'xs'
      ? 'px-2 py-0.5 text-3xs gap-1'
      : 'px-2.5 py-0.5 text-2xs gap-1.5';

  return (
    <span
      className={`inline-flex items-center rounded-full font-medium border ${sizeClasses} ${palette.wrap} ${className}`}
    >
      {pulse ? (
        <span className="relative flex h-1.5 w-1.5 shrink-0">
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${palette.dot}`}
          />
          <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${palette.dot}`} />
        </span>
      ) : (
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${palette.dot}`} />
      )}
      <span>{label}</span>
    </span>
  );
}

// =============================================================================
// 11. SushiDateRangeChip — Nhãn hiển thị khoảng ngày đang lọc kèm nút xóa nhanh
// =============================================================================

export interface SushiDateRangeChipProps {
  label: string;
  startText: string;
  endText: string;
  clearTitle?: string;
  onClear: () => void;
  className?: string;
}

export function SushiDateRangeChip({
  label,
  startText,
  endText,
  clearTitle = 'Xóa bộ lọc ngày',
  onClear,
  className = '',
}: SushiDateRangeChipProps) {
  return (
    <div
      className={`flex items-center gap-2 text-2xs font-mono bg-sushi-surface text-sushi-text border border-sushi-border px-3 py-1.5 rounded-lg w-fit ${className}`}
    >
      <CalendarBlank size={13} className="text-sushi-text-muted shrink-0" />
      <span>
        {label}: {startText} {' → '} {endText}
      </span>
      <button
        type="button"
        onClick={onClear}
        className="hover:text-white p-0.5 rounded cursor-pointer text-sushi-text-dim transition-colors"
        title={clearTitle}
        aria-label={clearTitle}
      >
        <X size={13} weight="bold" />
      </button>
    </div>
  );
}

// =============================================================================
// 12. SushiFilterDrawer — Drawer / Modal bộ lọc chuẩn hóa dùng chung toàn Admin
// =============================================================================

export interface SushiFilterOptionCardItem<T extends string> {
  value: T;
  label: React.ReactNode;
  description?: React.ReactNode;
  badge?: React.ReactNode;
}

export interface SushiFilterDrawerProps {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  onApply: () => void;
  onReset: () => void;
  resetDisabled?: boolean;
  resetLabel?: React.ReactNode;
  applyLabel?: React.ReactNode;
  width?: number;
  children: React.ReactNode;
}

export function SushiFilterDrawer({
  open,
  onClose,
  title,
  onApply,
  onReset,
  resetDisabled = false,
  resetLabel = 'Xóa lọc',
  applyLabel = 'Áp dụng',
  width = 480,
  children,
}: SushiFilterDrawerProps) {
  return (
    <ResponsiveModalDrawer
      open={open}
      onClose={onClose}
      destroyOnHidden
      width={width}
      title={title}
      footer={
        <SushiModalFooter
          onCancel={onReset}
          cancelDisabled={resetDisabled}
          cancelText={resetLabel}
          submitText={applyLabel}
          submitIcon={<Check size={15} weight="bold" />}
          onSubmit={onApply}
        />
      }
    >
      <div className="space-y-4">{children}</div>
    </ResponsiveModalDrawer>
  );
}

export function SushiFilterOptionCards<T extends string>({
  sectionLabel,
  value,
  onChange,
  options,
}: {
  sectionLabel?: React.ReactNode;
  value: T;
  onChange: (next: T) => void;
  options: SushiFilterOptionCardItem<T>[];
}) {
  return (
    <div className="space-y-3">
      {sectionLabel && (
        <label className="text-xs font-semibold uppercase tracking-wider text-sushi-text-muted block">
          {sectionLabel}
        </label>
      )}
      <div className="grid grid-cols-1 gap-2.5">
        {options.map((item) => {
          const isSelected = value === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => onChange(item.value)}
              className={`p-3.5 rounded-xl text-xs border text-left flex items-start justify-between transition-all cursor-pointer ${
                isSelected
                  ? 'border-sushi-primary/70 bg-sushi-primary/10 text-sushi-text shadow-xs'
                  : 'border-sushi-border bg-sushi-surface/50 text-sushi-text-muted hover:text-white hover:bg-sushi-surface'
              }`}
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-sm text-sushi-text">
                    {item.label}
                  </span>
                  {item.badge}
                </div>
                {item.description && (
                  <p className="text-2xs text-sushi-text-dim leading-relaxed">
                    {item.description}
                  </p>
                )}
              </div>
              {isSelected && (
                <Check
                  size={18}
                  weight="bold"
                  className="text-sushi-primary shrink-0 ml-2 mt-0.5"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
