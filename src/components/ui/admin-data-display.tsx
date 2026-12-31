'use client';

import React from 'react';
import { Button } from 'antd';
import { FileXls } from '@phosphor-icons/react';
import { ADMIN_COLORS } from '@/lib/theme';

// =============================================================================
// 1. AdminMetricGrid — Lưới thẻ chỉ số KPI chuẩn kiến trúc Ledger 1px
// =============================================================================

export interface AdminMetricItem {
  key?: string;
  label: React.ReactNode;
  value: React.ReactNode;
  valueClassName?: string;
  topRight?: React.ReactNode;
  subLeft?: React.ReactNode;
  subRight?: React.ReactNode;
}

export interface AdminMetricGridProps {
  items: AdminMetricItem[];
  columns?: 2 | 3 | 4;
  className?: string;
}

export function AdminMetricGrid({
  items,
  columns = 4,
  className = '',
}: AdminMetricGridProps) {
  const colClass =
    columns === 2
      ? 'grid-cols-1 sm:grid-cols-2'
      : columns === 3
        ? 'grid-cols-1 sm:grid-cols-3'
        : 'grid-cols-2 lg:grid-cols-4';

  return (
    <div
      className={`grid ${colClass} gap-px bg-admin-border border border-admin-border rounded-xl overflow-hidden ${className}`}
    >
      {items.map((item, idx) => {
        const hasStackedFooter = Boolean(item.subLeft);
        return (
          <div
            key={item.key ?? idx}
            className="bg-admin-card p-3.5 sm:p-4 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[11px] font-mono uppercase tracking-wider text-admin-text-muted">
                {item.label}
              </span>
              {item.topRight}
            </div>

            {hasStackedFooter ? (
              <>
                <div
                  className={`mt-2 text-lg sm:text-2xl font-semibold font-mono tracking-tight ${
                    item.valueClassName || 'text-admin-text'
                  }`}
                >
                  {item.value}
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] font-mono text-admin-text-dim">
                  <span>{item.subLeft}</span>
                  {item.subRight && <span>{item.subRight}</span>}
                </div>
              </>
            ) : (
              <div className="mt-2 flex items-baseline justify-between gap-2">
                <span
                  className={`text-xl sm:text-2xl font-semibold font-mono tracking-tight ${
                    item.valueClassName || 'text-admin-text'
                  }`}
                >
                  {item.value}
                </span>
                {item.subRight && (
                  <span className="text-2xs font-mono text-admin-text-dim truncate">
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
// 2. AdminExportButton — Nút Xuất Excel chuẩn màu Emerald dùng chung
// =============================================================================

export interface AdminExportButtonProps {
  onClick: () => void;
  label?: React.ReactNode;
  disabled?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}

export function AdminExportButton({
  onClick,
  label = 'Xuất Excel',
  disabled = false,
  size = 'md',
  className = '',
}: AdminExportButtonProps) {
  const sizeClass =
    size === 'sm' ? 'h-8 px-3 rounded-lg' : 'h-9 px-3 rounded-xl';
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
// 3. AdminDataPanel — Khung Panel chuẩn bọc Toolbar + Bảng / Mobile Card List
// =============================================================================

export interface AdminDataPanelProps {
  toolbar?: React.ReactNode;
  toolbarClassName?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function AdminDataPanel({
  toolbar,
  toolbarClassName = '',
  footer,
  children,
  className = '',
}: AdminDataPanelProps) {
  return (
    <div
      className={`rounded-xl bg-admin-card border border-admin-border overflow-hidden ${className}`}
    >
      {toolbar && (
        <div
          className={`p-3 sm:px-4 border-b border-admin-border ${toolbarClassName}`}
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
// 4. AdminModalFooter — Bộ nút Hủy / Lưu chuẩn cho Modal & Drawer
// =============================================================================

export interface AdminModalFooterProps {
  onCancel?: () => void;
  onSubmit?: () => void;
  hideCancel?: boolean;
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

export function AdminModalFooter({
  onCancel,
  onSubmit,
  hideCancel = false,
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
}: AdminModalFooterProps) {
  return (
    <div
      className={`${
        hideCancel
          ? 'flex justify-end'
          : 'grid grid-cols-2 gap-3 sm:flex sm:justify-end'
      } ${className}`}
    >
      {!hideCancel && (
        <Button
          onClick={onCancel}
          disabled={loading || cancelDisabled}
          className="w-full sm:w-auto h-10 sm:h-9 rounded-xl font-medium"
        >
          {cancelText}
        </Button>
      )}
      <Button
        type="primary"
        htmlType={submitHtmlType}
        form={submitForm}
        loading={loading}
        disabled={disabled}
        icon={submitIcon}
        onClick={onSubmit}
        style={{
          background: ADMIN_COLORS.primary,
          borderColor: ADMIN_COLORS.primaryHover,
          boxShadow:
            'inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 1px 2px rgba(0, 0, 0, 0.4)',
          color: '#ffffff',
        }}
        className={`w-full sm:w-auto h-10 sm:h-9 px-5 rounded-xl font-semibold transition-all duration-150 cursor-pointer ${submitClassName}`}
      >
        {submitText}
      </Button>
    </div>
  );
}

// =============================================================================
// 5. AdminStatusBadge — Huy hiệu trạng thái đồng bộ (Active/Inactive/Safe/Low/Out)
// =============================================================================

export type AdminStatusVariant =
  | 'success'
  | 'neutral'
  | 'warning'
  | 'danger'
  | 'info';

export interface AdminStatusBadgeProps {
  variant: AdminStatusVariant;
  label: React.ReactNode;
  pulse?: boolean;
  size?: 'xs' | 'sm';
  className?: string;
}

const STATUS_BADGE_STYLES: Record<
  AdminStatusVariant,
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

export function AdminStatusBadge({
  variant,
  label,
  pulse = false,
  size = 'sm',
  className = '',
}: AdminStatusBadgeProps) {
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
          <span
            className={`relative inline-flex rounded-full h-1.5 w-1.5 ${palette.dot}`}
          />
        </span>
      ) : (
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${palette.dot}`} />
      )}
      <span>{label}</span>
    </span>
  );
}
