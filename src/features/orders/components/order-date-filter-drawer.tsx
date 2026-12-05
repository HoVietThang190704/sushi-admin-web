'use client';

import React, { useState } from 'react';
import { ResponsiveModalDrawer, Button, DatePicker } from '@/components/ui';
import { CalendarBlank } from '@phosphor-icons/react';
import dayjs, { Dayjs } from 'dayjs';
import { useTranslation } from '@/lib/i18n';

interface OrderDateFilterDrawerProps {
  open: boolean;
  onClose: () => void;
  startDate?: string;
  endDate?: string;
  title?: string;
  onApply: (filter: { startDate?: string; endDate?: string }) => void;
  onReset: () => void;
}

function FilterForm({
  startDate,
  endDate,
  onClose,
  onApply,
  onReset,
}: {
  startDate?: string;
  endDate?: string;
  onClose: () => void;
  onApply: (filter: { startDate?: string; endDate?: string }) => void;
  onReset: () => void;
}) {
  const { t } = useTranslation();
  const [tempStart, setTempStart] = useState<Dayjs | null>(
    startDate ? dayjs(startDate) : null,
  );
  const [tempEnd, setTempEnd] = useState<Dayjs | null>(
    endDate ? dayjs(endDate) : null,
  );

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
    <div className="space-y-5 max-w-lg mx-auto">
      {/* Lựa chọn nhanh */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-sushi-text-muted shrink-0">{t('ordersPage.quickFilterLabel')}:</span>
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => handleQuickSelect('today')}
            className="text-xs px-2.5 py-1 rounded-lg bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 border border-sushi-border transition-colors cursor-pointer"
          >
            {t('ordersPage.quickToday')}
          </button>
          <button
            type="button"
            onClick={() => handleQuickSelect('7days')}
            className="text-xs px-2.5 py-1 rounded-lg bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 border border-sushi-border transition-colors cursor-pointer"
          >
            {t('ordersPage.quick7Days')}
          </button>
          <button
            type="button"
            onClick={() => handleQuickSelect('30days')}
            className="text-xs px-2.5 py-1 rounded-lg bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 border border-sushi-border transition-colors cursor-pointer"
          >
            {t('ordersPage.quick30Days')}
          </button>
        </div>
      </div>

      {/* Trường chọn Ngày bắt đầu */}
      <div className="space-y-1.5">
        <label className="text-sm font-semibold text-sushi-text block">
          {t('ordersPage.startDateLabel')}
        </label>
        <DatePicker
          value={tempStart}
          onChange={(val) => setTempStart(val)}
          format="DD/MM/YYYY"
          placeholder={t('ordersPage.startDatePlaceholder')}
          className="w-full h-11 rounded-xl bg-sushi-surface border-sushi-border text-sushi-text placeholder:text-zinc-500 font-sans"
          suffixIcon={<CalendarBlank size={18} className="text-sushi-text-muted" />}
        />
      </div>

      {/* Trường chọn Ngày kết thúc */}
      <div className="space-y-1.5">
        <label className="text-sm font-semibold text-sushi-text block">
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
          className="w-full h-11 rounded-xl bg-sushi-surface border-sushi-border text-sushi-text placeholder:text-zinc-500 font-sans"
          suffixIcon={<CalendarBlank size={18} className="text-sushi-text-muted" />}
        />
      </div>

      {/* Cụm nút hành động dưới cùng */}
      <div className="grid grid-cols-2 gap-3 pt-2">
        <Button
          size="large"
          onClick={handleReset}
          className="h-12 rounded-xl font-semibold border-sushi-border text-sushi-text hover:bg-zinc-800"
        >
          {t('ordersPage.resetBtn')}
        </Button>
        <Button
          size="large"
          type="primary"
          onClick={handleApply}
          className="h-12 rounded-xl font-semibold bg-sushi-gold hover:opacity-90 text-black border-none shadow-md"
        >
          {t('ordersPage.applyBtn')}
        </Button>
      </div>
    </div>
  );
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

  return (
    <ResponsiveModalDrawer
      open={open}
      onClose={onClose}
      width={480}
      title={
        <span className="text-sm sm:text-base font-bold uppercase tracking-wider text-sushi-text font-sans">
          {title || t('ordersPage.filterModalTitle')}
        </span>
      }
    >
      {open && (
        <FilterForm
          key={`${startDate || ''}-${endDate || ''}`}
          startDate={startDate}
          endDate={endDate}
          onClose={onClose}
          onApply={onApply}
          onReset={onReset}
        />
      )}
    </ResponsiveModalDrawer>
  );
}
