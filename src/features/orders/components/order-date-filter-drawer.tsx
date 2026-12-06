'use client';

import React, { useState, useEffect } from 'react';
import { SushiFilterDrawer, DatePicker } from '@/components/ui';
import { CalendarBlank } from '@phosphor-icons/react';
import dayjs, { Dayjs } from 'dayjs';
import { useTranslation } from '@/lib/i18n';

export interface OrderDateFilterDrawerProps {
  open: boolean;
  onClose: () => void;
  startDate?: string;
  endDate?: string;
  title?: string;
  onApply: (filter: { startDate?: string; endDate?: string }) => void;
  onReset: () => void;
}

export function OrderDateFilterDrawer({
  open,
  onClose,
  startDate,
  endDate,
  title,
  onApply,
  onReset,
}: OrderDateFilterDrawerProps) {
  const { t } = useTranslation();
  const [tempStart, setTempStart] = useState<Dayjs | null>(
    startDate ? dayjs(startDate) : null,
  );
  const [tempEnd, setTempEnd] = useState<Dayjs | null>(
    endDate ? dayjs(endDate) : null,
  );

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTempStart(startDate ? dayjs(startDate) : null);
    setTempEnd(endDate ? dayjs(endDate) : null);
  }, [open, startDate, endDate]);

  const hasActiveFilters = Boolean(tempStart || tempEnd || startDate || endDate);

  const handleApply = () => {
    onApply({
      startDate: tempStart ? tempStart.format('YYYY-MM-DD') : undefined,
      endDate: tempEnd ? tempEnd.format('YYYY-MM-DD') : undefined,
    });
    onClose();
  };

  const handleReset = () => {
    setTempStart(null);
    setTempEnd(null);
    onReset();
    onClose();
  };

  const handleQuickSelect = (type: 'today' | '7days' | '30days') => {
    const now = dayjs();
    if (type === 'today') {
      setTempStart(now);
      setTempEnd(now);
    } else if (type === '7days') {
      setTempStart(now.subtract(6, 'day'));
      setTempEnd(now);
    } else if (type === '30days') {
      setTempStart(now.subtract(29, 'day'));
      setTempEnd(now);
    }
  };

  return (
    <SushiFilterDrawer
      open={open}
      onClose={onClose}
      width={480}
      title={title || t('ordersPage.filterModalTitle')}
      onApply={handleApply}
      onReset={handleReset}
      resetDisabled={!hasActiveFilters}
      resetLabel={t('ordersPage.resetBtn')}
      applyLabel={t('ordersPage.applyBtn')}
    >
      {/* Lựa chọn nhanh */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-sushi-text-muted shrink-0">
          {t('ordersPage.quickFilterLabel')}:
        </span>
        <div className="flex items-center gap-1.5 flex-wrap">
          {(
            [
              { key: 'today', label: t('ordersPage.quickToday') },
              { key: '7days', label: t('ordersPage.quick7Days') },
              { key: '30days', label: t('ordersPage.quick30Days') },
            ] as const
          ).map((preset) => (
            <button
              key={preset.key}
              type="button"
              onClick={() => handleQuickSelect(preset.key)}
              className="text-xs px-2.5 py-1 rounded-lg bg-sushi-surface hover:bg-sushi-card-hover text-sushi-text border border-sushi-border transition-colors cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Trường chọn Ngày bắt đầu */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-sushi-text block">
          {t('ordersPage.startDateLabel')}
        </label>
        <DatePicker
          value={tempStart}
          onChange={(val) => setTempStart(val)}
          format="DD/MM/YYYY"
          placeholder={t('ordersPage.startDatePlaceholder')}
          className="w-full h-10 rounded-xl"
          suffixIcon={<CalendarBlank size={16} className="text-sushi-text-muted" />}
        />
      </div>

      {/* Trường chọn Ngày kết thúc */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-sushi-text block">
          {t('ordersPage.endDateLabel')}
        </label>
        <DatePicker
          value={tempEnd}
          onChange={(val) => setTempEnd(val)}
          format="DD/MM/YYYY"
          placeholder={t('ordersPage.endDatePlaceholder')}
          disabledDate={(current) =>
            tempStart ? current && current.isBefore(tempStart, 'day') : false
          }
          className="w-full h-10 rounded-xl"
          suffixIcon={<CalendarBlank size={16} className="text-sushi-text-muted" />}
        />
      </div>
    </SushiFilterDrawer>
  );
}
