'use client';

import React, { useState, useEffect } from 'react';
import { SushiFilterDrawer, SushiFilterOptionCards } from '@/components/ui';
import { WarningCircle } from '@phosphor-icons/react';
import { useTranslation } from '@/lib/i18n';

export interface IngredientFilterDrawerProps {
  open: boolean;
  onClose: () => void;
  alertFilter: 'ALL' | 'ALERTS';
  onSelectAlertFilter: (filter: 'ALL' | 'ALERTS') => void;
  onReset: () => void;
  totalFilteredCount: number;
  alertCount: number;
}

export function IngredientFilterDrawer({
  open,
  onClose,
  alertFilter,
  onSelectAlertFilter,
  onReset,
  totalFilteredCount,
  alertCount,
}: IngredientFilterDrawerProps) {
  const { t } = useTranslation();
  const [tempFilter, setTempFilter] = useState<'ALL' | 'ALERTS'>(alertFilter);

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTempFilter(alertFilter);
  }, [open, alertFilter]);

  const hasActiveFilters = tempFilter !== 'ALL' || alertFilter !== 'ALL';

  const handleApply = () => {
    onSelectAlertFilter(tempFilter);
    onClose();
  };

  const handleReset = () => {
    setTempFilter('ALL');
    onReset();
    onClose();
  };

  return (
    <SushiFilterDrawer
      open={open}
      onClose={onClose}
      title={t('dashboard.filterIngredientsTitle')}
      onApply={handleApply}
      onReset={handleReset}
      resetDisabled={!hasActiveFilters}
      resetLabel={t('dashboard.clearFilter')}
      applyLabel={`${t('dashboard.applyFilter')} (${totalFilteredCount})`}
    >
      <SushiFilterOptionCards
        sectionLabel={t('common.status')}
        value={tempFilter}
        onChange={setTempFilter}
        options={[
          {
            value: 'ALL',
            label: t('dashboard.filterAlertAll'),
            description: t('dashboard.filterAlertAllDesc'),
          },
          {
            value: 'ALERTS',
            label: t('dashboard.filterAlertOnly'),
            description: t('dashboard.filterAlertOnlyDesc'),
            badge:
              alertCount > 0 ? (
                <span className="px-2 py-0.5 rounded-full text-3xs font-mono font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30 inline-flex items-center gap-1">
                  <WarningCircle size={12} weight="fill" />
                  <span>
                    {alertCount} {t('common.itemsCount')}
                  </span>
                </span>
              ) : undefined,
          },
        ]}
      />
    </SushiFilterDrawer>
  );
}
