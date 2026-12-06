'use client';

import React, { useState, useEffect } from 'react';
import { SushiFilterDrawer, SushiFilterOptionCards } from '@/components/ui';
import { CheckCircle, WarningCircle } from '@phosphor-icons/react';
import { useTranslation } from '@/lib/i18n';

export interface RecipeFilterDrawerProps {
  open: boolean;
  onClose: () => void;
  filterStatus: 'ALL' | 'CONFIGURED' | 'MISSING';
  onSelectFilterStatus: (status: 'ALL' | 'CONFIGURED' | 'MISSING') => void;
  onReset: () => void;
  totalFilteredCount?: number;
}

export function RecipeFilterDrawer({
  open,
  onClose,
  filterStatus,
  onSelectFilterStatus,
  onReset,
  totalFilteredCount,
}: RecipeFilterDrawerProps) {
  const { t } = useTranslation();
  const [tempStatus, setTempStatus] = useState<'ALL' | 'CONFIGURED' | 'MISSING'>(
    filterStatus,
  );

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTempStatus(filterStatus);
  }, [open, filterStatus]);

  const hasActiveFilters = tempStatus !== 'ALL' || filterStatus !== 'ALL';

  const handleApply = () => {
    onSelectFilterStatus(tempStatus);
    onClose();
  };

  const handleReset = () => {
    setTempStatus('ALL');
    onReset();
    onClose();
  };

  return (
    <SushiFilterDrawer
      open={open}
      onClose={onClose}
      title={t('dashboard.filterRecipesTitle')}
      onApply={handleApply}
      onReset={handleReset}
      resetDisabled={!hasActiveFilters}
      resetLabel={t('dashboard.clearFilter')}
      applyLabel={
        typeof totalFilteredCount === 'number'
          ? `${t('dashboard.applyFilter')} (${totalFilteredCount})`
          : t('dashboard.applyFilter')
      }
    >
      <SushiFilterOptionCards
        sectionLabel={t('recipeView.colStatus')}
        value={tempStatus}
        onChange={setTempStatus}
        options={[
          {
            value: 'ALL',
            label: t('dashboard.recipeFilterAll'),
            description: t('dashboard.recipeFilterAllDesc'),
          },
          {
            value: 'CONFIGURED',
            label: t('dashboard.recipeFilterConfigured'),
            description: t('dashboard.recipeFilterConfiguredDesc'),
            badge: (
              <CheckCircle
                size={14}
                weight="fill"
                className="text-emerald-400"
              />
            ),
          },
          {
            value: 'MISSING',
            label: t('dashboard.recipeFilterMissing'),
            description: t('dashboard.recipeFilterMissingDesc'),
            badge: (
              <WarningCircle
                size={14}
                weight="fill"
                className="text-rose-400"
              />
            ),
          },
        ]}
      />
    </SushiFilterDrawer>
  );
}
