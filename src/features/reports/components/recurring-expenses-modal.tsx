'use client';

import React, { useMemo, useState } from 'react';
import {
  App,
  AdminEmptyState,
  Button,
  Input,
  Plus,
  Popconfirm,
  ResponsiveModalDrawer,
  Select,
  Switch,
  Trash,
  ArrowsClockwise,
} from '@/components/ui';
import { useFormatCurrency } from '@/lib/hooks/use-format-currency';
import { useTranslation } from '@/lib/i18n';
import {
  useCreateRecurringExpense,
  useDeleteRecurringExpense,
  useRecurringExpenses,
  useUpdateRecurringExpense,
} from '../hooks/use-reports';
import type { ExpenseCategory } from '../types';

interface BranchOption {
  id: string;
  name: string;
}

interface RecurringExpensesModalProps {
  open: boolean;
  onClose: () => void;
  branchId?: string;
  branches: BranchOption[];
  isSuperAdmin: boolean;
}

const CATEGORY_KEYS: Record<
  ExpenseCategory,
  | 'accountingExpenses.catRent'
  | 'accountingExpenses.catUtilities'
  | 'accountingExpenses.catSalary'
  | 'accountingExpenses.catPackaging'
  | 'accountingExpenses.catMarketing'
  | 'accountingExpenses.catOther'
> = {
  RENT: 'accountingExpenses.catRent',
  UTILITIES: 'accountingExpenses.catUtilities',
  SALARY: 'accountingExpenses.catSalary',
  PACKAGING: 'accountingExpenses.catPackaging',
  MARKETING: 'accountingExpenses.catMarketing',
  OTHER: 'accountingExpenses.catOther',
};

function RecurringExpensesModalBody({
  open,
  onClose,
  branchId,
  branches,
  isSuperAdmin,
}: RecurringExpensesModalProps) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { formatCurrency } = useFormatCurrency();

  const [category, setCategory] = useState<ExpenseCategory>('RENT');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [billingDay, setBillingDay] = useState('1');
  const [formBranchId, setFormBranchId] = useState<string | undefined>(
    branchId,
  );

  const { data } = useRecurringExpenses(isSuperAdmin ? branchId : undefined);
  const createMutation = useCreateRecurringExpense();
  const updateMutation = useUpdateRecurringExpense();
  const deleteMutation = useDeleteRecurringExpense();

  const branchNameMap = useMemo(
    () => new Map(branches.map((b) => [b.id, b.name])),
    [branches],
  );

  const items = data?.items ?? [];

  const handleAdd = async () => {
    const numericAmount = Number(amount.replace(/[^\d.]/g, ''));
    const numericDay = Math.trunc(Number(billingDay));
    if (!title.trim()) {
      message.warning(t('accountingExpenses.titleRequired'));
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      message.warning(t('accountingExpenses.amountRequired'));
      return;
    }
    if (!Number.isFinite(numericDay) || numericDay < 1 || numericDay > 28) {
      message.warning(t('accountingExpenses.billingDayInvalid'));
      return;
    }

    try {
      await createMutation.mutateAsync({
        category,
        title: title.trim(),
        amount: numericAmount,
        billingDay: numericDay,
        branchId: isSuperAdmin ? formBranchId : undefined,
      });
      message.success(t('accountingExpenses.recurringCreated'));
      setTitle('');
      setAmount('');
    } catch (err: unknown) {
      message.error(
        err instanceof Error ? err.message : t('accountingExpenses.toastFailed'),
      );
    }
  };

  const handleToggle = async (id: string, isActive: boolean) => {
    try {
      await updateMutation.mutateAsync({ id, input: { isActive } });
    } catch (err: unknown) {
      message.error(
        err instanceof Error ? err.message : t('accountingExpenses.toastFailed'),
      );
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      message.success(t('accountingExpenses.toastDeleted'));
    } catch (err: unknown) {
      message.error(
        err instanceof Error ? err.message : t('accountingExpenses.toastFailed'),
      );
    }
  };

  return (
    <ResponsiveModalDrawer
      open={open}
      onClose={onClose}
      title={t('accountingExpenses.recurringModalTitle')}
      width={600}
      footer={null}
    >
      <div className="space-y-4 pt-1">
        <p className="text-xs text-admin-text-muted leading-relaxed">
          {t('accountingExpenses.recurringHint')}
        </p>

        {/* Quick Add Form */}
        <div className="p-3 rounded-xl bg-admin-surface border border-admin-border/80 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <Select
              value={category}
              onChange={(val) => setCategory(val as ExpenseCategory)}
              className="w-full"
              options={(Object.keys(CATEGORY_KEYS) as ExpenseCategory[]).map(
                (key) => ({
                  value: key,
                  label: t(CATEGORY_KEYS[key]),
                }),
              )}
            />
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t('accountingExpenses.recurringTitlePlaceholder')}
              maxLength={180}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <Input
              type="number"
              min={1}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={t('accountingExpenses.amountLabel')}
            />
            <Input
              type="number"
              min={1}
              max={28}
              value={billingDay}
              onChange={(e) => setBillingDay(e.target.value)}
              placeholder={t('accountingExpenses.billingDayLabel')}
            />
            {isSuperAdmin && (
              <Select
                allowClear
                value={formBranchId}
                onChange={(val) => setFormBranchId(val)}
                placeholder={t('accountingExpenses.allBranches')}
                className="w-full col-span-2 sm:col-span-1"
                options={branches.map((b) => ({ value: b.id, label: b.name }))}
              />
            )}
          </div>

          <div className="flex justify-end">
            <Button
              type="primary"
              size="small"
              icon={<Plus size={14} weight="bold" />}
              loading={createMutation.isPending}
              onClick={() => void handleAdd()}
              className="rounded-lg text-xs font-semibold"
            >
              {t('accountingExpenses.addRecurringBtn')}
            </Button>
          </div>
        </div>

        {/* List of Recurring Templates */}
        {items.length === 0 ? (
          <AdminEmptyState
            icon={<ArrowsClockwise size={20} />}
            title={t('accountingExpenses.recurringEmptyTitle')}
            description={t('accountingExpenses.recurringEmptyDesc')}
          />
        ) : (
          <div className="divide-y divide-admin-border/60 rounded-xl border border-admin-border overflow-hidden">
            {items.map((item) => (
              <div
                key={item.id}
                className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 bg-admin-card"
              >
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-semibold text-admin-text truncate">
                    {item.title}
                  </div>
                  <div className="text-[11px] font-mono text-admin-text-dim">
                    {t(CATEGORY_KEYS[item.category])} ·{' '}
                    {t('accountingExpenses.billingDayPrefix')} {item.billingDay}{' '}
                    {t('accountingExpenses.billingDaySuffix')} ·{' '}
                    {item.branchId
                      ? branchNameMap.get(item.branchId) || item.branchId
                      : t('accountingExpenses.allBranches')}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-xs font-bold text-amber-400">
                    {formatCurrency(item.amount)}
                  </span>
                  <Switch
                    size="small"
                    checked={item.isActive}
                    onChange={(checked) => void handleToggle(item.id, checked)}
                  />
                  <Popconfirm
                    title={t('accountingExpenses.deleteConfirm')}
                    onConfirm={() => void handleDelete(item.id)}
                    okText={t('common.delete')}
                    cancelText={t('common.cancel')}
                  >
                    <button
                      type="button"
                      className="p-1 rounded-md text-admin-text-dim hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                    >
                      <Trash size={14} />
                    </button>
                  </Popconfirm>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </ResponsiveModalDrawer>
  );
}

export function RecurringExpensesModal(props: RecurringExpensesModalProps) {
  if (!props.open) return null;
  return (
    <RecurringExpensesModalBody
      key={props.branchId ?? 'all'}
      {...props}
    />
  );
}
