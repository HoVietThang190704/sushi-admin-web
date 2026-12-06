'use client';

import React from 'react';
import { CalendarBlank, Check, X } from '@phosphor-icons/react';
import { ResponsiveModalDrawer } from './responsive-modal-drawer';
import { SushiModalFooter } from './sushi-data-display';

// =============================================================================
// 1. SushiDateRangeChip — Nhãn hiển thị khoảng ngày đang lọc kèm nút xóa nhanh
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
// 2. SushiFilterDrawer & SushiFilterOptionCards — Drawer lọc dữ liệu dùng chung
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
