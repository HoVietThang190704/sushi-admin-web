'use client';

import React, { useState, useEffect } from 'react';
import { SushiFilterDrawer, Select } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';

export interface ProductFilterDrawerProps {
  open: boolean;
  onClose: () => void;
  selectedCategoryId?: string;
  onSelectCategory: (categoryId?: string) => void;
  categoryOptions: Array<{ value: string; label: string }>;
  onReset: () => void;
  totalFilteredCount: number;
}

export function ProductFilterDrawer({
  open,
  onClose,
  selectedCategoryId,
  onSelectCategory,
  categoryOptions,
  onReset,
  totalFilteredCount,
}: ProductFilterDrawerProps) {
  const { t } = useTranslation();
  const [tempCategoryId, setTempCategoryId] = useState<string | undefined>(
    selectedCategoryId,
  );

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTempCategoryId(selectedCategoryId);
  }, [open, selectedCategoryId]);

  const hasActiveFilters = Boolean(tempCategoryId || selectedCategoryId);

  const handleApply = () => {
    onSelectCategory(tempCategoryId);
    onClose();
  };

  const handleReset = () => {
    setTempCategoryId(undefined);
    onReset();
    onClose();
  };

  return (
    <SushiFilterDrawer
      open={open}
      onClose={onClose}
      title={t('dashboard.filterProductsTitle')}
      onApply={handleApply}
      onReset={handleReset}
      resetDisabled={!hasActiveFilters}
      resetLabel={t('dashboard.clearFilter')}
      applyLabel={`${t('dashboard.applyFilter')} (${totalFilteredCount})`}
    >
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-sushi-text-muted block">
          {t('dashboard.productCategoryLabel')}
        </label>
        <Select
          className="w-full h-10"
          placeholder={t('dashboard.allCategoriesFilter')}
          allowClear
          value={tempCategoryId || ''}
          onChange={(val) => setTempCategoryId(val ? String(val) : undefined)}
          options={[
            { value: '', label: t('dashboard.allCategoriesFilter') },
            ...categoryOptions,
          ]}
        />
      </div>
    </SushiFilterDrawer>
  );
}
