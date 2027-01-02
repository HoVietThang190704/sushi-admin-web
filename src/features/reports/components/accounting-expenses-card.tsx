'use client';

import React, { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import {
  App,
  AdminDataPanel,
  AdminEmptyState,
  AdminModalFooter,
  ArrowsClockwise,
  Button,
  Input,
  Plus,
  Popconfirm,
  Receipt,
  ResponsiveModalDrawer,
  Select,
  Trash,
} from '@/components/ui';
import { useFormatCurrency } from '@/lib/hooks/use-format-currency';
import { useTranslation } from '@/lib/i18n';
import {
  useCreateOperatingExpense,
  useDeleteOperatingExpense,
  useOperatingExpenses,
} from '../hooks/use-reports';
import { RecurringExpensesModal } from './recurring-expenses-modal';
import type { ExpenseCategory } from '../types';

interface BranchOption {
  id: string;
  name: string;
}

interface AccountingExpensesCardProps {
  startDate: string;
  endDate: string;
  branchId?: string;
  branches: BranchOption[];
  isSuperAdmin: boolean;
  grossProfit: number;
  operatingExpenses: number;
  netProfit: number;
  netMarginPct: number | null;
}

const EXPENSE_CATEGORY_KEYS: Record<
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

const EXPENSE_CATEGORY_STYLE: Record<ExpenseCategory, string> = {
  RENT: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  UTILITIES: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  SALARY: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  PACKAGING: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  MARKETING: 'bg-pink-500/15 text-pink-300 border-pink-500/30',
  OTHER: 'bg-zinc-500/15 text-zinc-300 border-zinc-500/30',
};

export function AccountingExpensesCard({
  startDate,
  endDate,
  branchId,
  branches,
  isSuperAdmin,
  grossProfit,
  operatingExpenses,
  netProfit,
  netMarginPct,
}: AccountingExpensesCardProps) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { formatCurrency } = useFormatCurrency();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isRecurringOpen, setIsRecurringOpen] = useState(false);
  const [category, setCategory] = useState<ExpenseCategory>('UTILITIES');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [expenseDate, setExpenseDate] = useState(() =>
    dayjs().format('YYYY-MM-DD'),
  );
  const [formBranchId, setFormBranchId] = useState<string | undefined>(
    branchId,
  );
  const [note, setNote] = useState('');

  const { data: expensesData, isLoading } = useOperatingExpenses({
    startDate,
    endDate,
    branchId: isSuperAdmin ? branchId : undefined,
  });

  const createMutation = useCreateOperatingExpense();
  const deleteMutation = useDeleteOperatingExpense();

  const branchNameMap = useMemo(
    () => new Map(branches.map((b) => [b.id, b.name])),
    [branches],
  );

  const items = expensesData?.items ?? [];

  const handleOpenModal = () => {
    setFormBranchId(branchId);
    setExpenseDate(dayjs().format('YYYY-MM-DD'));
    setTitle('');
    setAmount('');
    setNote('');
    setIsModalOpen(true);
  };

  const handleCreate = async () => {
    const numericAmount = Number(amount.replace(/[^\d.]/g, ''));
    if (!title.trim()) {
      message.warning(t('accountingExpenses.titleRequired'));
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      message.warning(t('accountingExpenses.amountRequired'));
      return;
    }

    try {
      await createMutation.mutateAsync({
        category,
        title: title.trim(),
        amount: numericAmount,
        expenseDate,
        branchId: isSuperAdmin ? formBranchId : undefined,
        note: note.trim() || undefined,
      });
      message.success(t('accountingExpenses.toastCreated'));
      setIsModalOpen(false);
    } catch (err: unknown) {
      message.error(
        err instanceof Error
          ? err.message
          : t('accountingExpenses.toastFailed'),
      );
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      message.success(t('accountingExpenses.toastDeleted'));
    } catch (err: unknown) {
      message.error(
        err instanceof Error
          ? err.message
          : t('accountingExpenses.toastFailed'),
      );
    }
  };

  return (
    <>
      <AdminDataPanel
        toolbarClassName="py-2.5 flex flex-wrap items-center justify-between gap-2"
        toolbar={
          <>
            <div className="flex items-center gap-2">
              <Receipt size={16} className="text-admin-gold shrink-0" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-admin-text font-mono">
                {t('accountingExpenses.title')}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="small"
                icon={<ArrowsClockwise size={13} />}
                onClick={() => setIsRecurringOpen(true)}
                className="rounded-lg text-xs"
              >
                {t('accountingExpenses.recurringBtn')}
              </Button>
              <Button
                type="primary"
                size="small"
                icon={<Plus size={14} weight="bold" />}
                onClick={handleOpenModal}
                className="rounded-lg text-xs font-semibold"
              >
                {t('accountingExpenses.addBtn')}
              </Button>
            </div>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-admin-border border-b border-admin-border">
          <div className="bg-admin-card px-4 py-3">
            <div className="text-[11px] font-mono uppercase tracking-wider text-admin-text-muted">
              {t('accountingExpenses.grossProfitLabel')}
            </div>
            <div className="mt-1 text-lg font-mono font-semibold text-admin-text">
              {formatCurrency(grossProfit)}
            </div>
          </div>
          <div className="bg-admin-card px-4 py-3">
            <div className="text-[11px] font-mono uppercase tracking-wider text-admin-text-muted">
              {t('accountingExpenses.totalOpexLabel')}
            </div>
            <div className="mt-1 text-lg font-mono font-semibold text-amber-400">
              -{formatCurrency(operatingExpenses)}
            </div>
          </div>
          <div className="bg-admin-card px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-admin-text-muted">
                {t('accountingExpenses.netProfitLabel')}
              </span>
              {netMarginPct !== null && (
                <span className="text-[11px] font-mono text-admin-text-dim">
                  {netMarginPct}%
                </span>
              )}
            </div>
            <div
              className={`mt-1 text-lg font-mono font-bold ${
                netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {formatCurrency(netProfit)}
            </div>
          </div>
        </div>

        {!isLoading && items.length === 0 ? (
          <AdminEmptyState
            icon={<Receipt size={20} />}
            title={t('accountingExpenses.emptyTitle')}
            description={t('accountingExpenses.emptyDesc')}
          />
        ) : (
          <div className="divide-y divide-admin-border/60">
            {items.map((item) => (
              <div
                key={item.id}
                className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 hover:bg-admin-surface/40 transition-colors"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-md border text-[10px] font-mono font-semibold ${EXPENSE_CATEGORY_STYLE[item.category]}`}
                    >
                      {t(EXPENSE_CATEGORY_KEYS[item.category])}
                    </span>
                    <span className="text-xs sm:text-sm font-medium text-admin-text truncate">
                      {item.title}
                    </span>
                    {item.recurringId && (
                      <span className="px-1.5 py-0.5 rounded bg-admin-gold/15 border border-admin-gold/30 text-admin-gold text-[10px] font-mono">
                        {t('accountingExpenses.autoBadge')}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-mono text-admin-text-dim flex flex-wrap items-center gap-2">
                    <span>{dayjs(item.expenseDate).format('DD/MM/YYYY')}</span>
                    <span>
                      ·{' '}
                      {item.branchId
                        ? branchNameMap.get(item.branchId) || item.branchId
                        : t('accountingExpenses.allBranches')}
                    </span>
                    {item.note && (
                      <span className="truncate max-w-[260px]">
                        · {item.note}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-sm font-bold text-rose-400">
                    -{formatCurrency(item.amount)}
                  </span>
                  <Popconfirm
                    title={t('accountingExpenses.deleteConfirm')}
                    onConfirm={() => void handleDelete(item.id)}
                    okText={t('common.delete')}
                    cancelText={t('common.cancel')}
                  >
                    <button
                      type="button"
                      disabled={deleteMutation.isPending}
                      className="p-1.5 rounded-lg text-admin-text-dim hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    >
                      <Trash size={15} />
                    </button>
                  </Popconfirm>
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminDataPanel>

      <ResponsiveModalDrawer
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={t('accountingExpenses.modalTitle')}
        width={480}
        footer={
          <AdminModalFooter
            onCancel={() => setIsModalOpen(false)}
            onSubmit={() => void handleCreate()}
            submitText={t('accountingExpenses.saveBtn')}
            loading={createMutation.isPending}
          />
        }
      >
        <div className="space-y-3 pt-1">
          <div className="space-y-1">
            <label className="text-2xs font-medium text-admin-text-muted block">
              {t('accountingExpenses.categoryLabel')}
            </label>
            <Select
              value={category}
              onChange={(val) => setCategory(val as ExpenseCategory)}
              className="w-full"
              options={(Object.keys(EXPENSE_CATEGORY_KEYS) as ExpenseCategory[]).map(
                (key) => ({
                  value: key,
                  label: t(EXPENSE_CATEGORY_KEYS[key]),
                }),
              )}
            />
          </div>

          <div className="space-y-1">
            <label className="text-2xs font-medium text-admin-text-muted block">
              {t('accountingExpenses.titleLabel')}
            </label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t('accountingExpenses.titlePlaceholder')}
              maxLength={180}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-2xs font-medium text-admin-text-muted block">
                {t('accountingExpenses.amountLabel')}
              </label>
              <Input
                type="number"
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="500000"
              />
            </div>

            <div className="space-y-1">
              <label className="text-2xs font-medium text-admin-text-muted block">
                {t('accountingExpenses.dateLabel')}
              </label>
              <Input
                type="date"
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
              />
            </div>
          </div>

          {isSuperAdmin && (
            <div className="space-y-1">
              <label className="text-2xs font-medium text-admin-text-muted block">
                {t('accountingExpenses.branchLabel')}
              </label>
              <Select
                allowClear
                value={formBranchId}
                onChange={(val) => setFormBranchId(val)}
                placeholder={t('accountingExpenses.allBranches')}
                className="w-full"
                options={branches.map((b) => ({ value: b.id, label: b.name }))}
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="text-2xs font-medium text-admin-text-muted block">
              {t('accountingExpenses.noteLabel')}
            </label>
            <Input.TextArea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={500}
            />
          </div>
        </div>
      </ResponsiveModalDrawer>
      <RecurringExpensesModal
        open={isRecurringOpen}
        onClose={() => setIsRecurringOpen(false)}
        branchId={branchId}
        branches={branches}
        isSuperAdmin={isSuperAdmin}
      />
    </>
  );
}
