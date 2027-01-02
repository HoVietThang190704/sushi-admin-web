'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import dayjs from 'dayjs';
import { useQuery } from '@tanstack/react-query';
import {
  AdminPageHeader,
  AdminSaveBar,
  AdminExportButton,
  Select,
  Spin,
  ArrowsClockwise,
} from '@/components/ui';
import {
  DownloadSimple,
  FileXls,
  CalendarBlank,
  ArrowUpRight,
} from '@phosphor-icons/react';
import { useAnalyticsReport } from '../hooks/use-reports';
import { fetchBranches } from '@/features/shipping/api/shipping.api';
import { OrderDateFilterDrawer } from '@/features/orders/components/order-date-filter-drawer';
import { useAuth } from '@/features/auth';
import { useTranslation } from '@/lib/i18n';
import {
  exportAccountingCsv,
  exportAccountingExcel,
} from '../utils/accounting-export';
import { AccountingKpiGrid } from './accounting-kpi-grid';
import { AccountingDailyChart } from './accounting-daily-chart';
import { AccountingFinanceCharts } from './accounting-finance-charts';
import { AccountingShipperCodCard } from './accounting-shipper-cod-card';
import { AccountingExpensesCard } from './accounting-expenses-card';
import { AccountingBreakdownGrid } from './accounting-breakdown-grid';
import { AccountingDailyLedger } from './accounting-daily-ledger';

type QuickRangePreset = 'today' | '7days' | '30days' | 'thisMonth' | 'custom';

export function AccountingReportsView() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  const [preset, setPreset] = useState<QuickRangePreset>('7days');
  const [startDate, setStartDate] = useState<string>(() =>
    dayjs().subtract(6, 'day').format('YYYY-MM-DD'),
  );
  const [endDate, setEndDate] = useState<string>(() =>
    dayjs().format('YYYY-MM-DD'),
  );
  const [selectedBranchId, setSelectedBranchId] = useState<string | undefined>(
    undefined,
  );
  const [isDateDrawerOpen, setIsDateDrawerOpen] = useState(false);

  const { data: branches = [] } = useQuery({
    queryKey: ['shipping', 'branches', 'public'],
    queryFn: fetchBranches,
    enabled: isSuperAdmin,
  });

  const {
    data: report,
    isLoading,
    isFetching,
    refetch,
  } = useAnalyticsReport({
    startDate,
    endDate,
    branchId: isSuperAdmin ? selectedBranchId : undefined,
  });

  const handleSelectPreset = (nextPreset: QuickRangePreset) => {
    const now = dayjs();
    setPreset(nextPreset);
    if (nextPreset === 'today') {
      const d = now.format('YYYY-MM-DD');
      setStartDate(d);
      setEndDate(d);
    } else if (nextPreset === '7days') {
      setStartDate(now.subtract(6, 'day').format('YYYY-MM-DD'));
      setEndDate(now.format('YYYY-MM-DD'));
    } else if (nextPreset === '30days') {
      setStartDate(now.subtract(29, 'day').format('YYYY-MM-DD'));
      setEndDate(now.format('YYYY-MM-DD'));
    } else if (nextPreset === 'thisMonth') {
      setStartDate(now.startOf('month').format('YYYY-MM-DD'));
      setEndDate(now.format('YYYY-MM-DD'));
    }
  };

  const summary = report?.summary;
  const previous = report?.previous;
  const dailyList = useMemo(() => {
    if (!report?.daily) return [];
    return [...report.daily].reverse();
  }, [report]);

  const maxDailyRevenue = useMemo(() => {
    if (!report?.daily || report.daily.length === 0) return 1;
    return Math.max(...report.daily.map((d) => Math.max(d.revenue, d.cogs)), 1);
  }, [report]);

  const maxProductRevenue = useMemo(() => {
    if (!report?.topProducts || report.topProducts.length === 0) return 1;
    return Math.max(...report.topProducts.map((p) => p.revenue), 1);
  }, [report]);

  const foodCostPct = useMemo(() => {
    if (!summary || summary.revenue <= 0) return null;
    return Math.round((summary.cogs / summary.revenue) * 1000) / 10;
  }, [summary]);

  const handleExportExcel = () => {
    if (!report || !summary) return;
    exportAccountingExcel({
      report,
      branches,
      selectedBranchId,
      foodCostPct,
    });
  };

  const handleExportCsv = () => {
    if (!report) return;
    exportAccountingCsv(report, t);
  };

  const missingBomOrdersCount = summary
    ? Math.max(0, summary.completedOrders - summary.completedOrdersWithCost)
    : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-admin-border">
        <AdminPageHeader
          bordered={false}
          title={t('accountingPage.title')}
          subtitle={t('accountingPage.subtitle')}
        />

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2">
          <div className="inline-flex items-center p-0.5 rounded-lg bg-admin-surface border border-admin-border">
            {(
              [
                { key: 'today', label: t('ordersPage.quickToday') },
                { key: '7days', label: '7D' },
                { key: '30days', label: '30D' },
                { key: 'thisMonth', label: t('accountingPage.presetThisMonth') },
              ] as const
            ).map((item) => {
              const active = preset === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleSelectPreset(item.key)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-admin-card text-white shadow-2xs border border-admin-border'
                      : 'text-admin-text-dim hover:text-admin-text border border-transparent'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setIsDateDrawerOpen(true)}
            className={`h-8 px-2.5 rounded-lg border text-xs font-mono inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              preset === 'custom'
                ? 'border-admin-text/40 bg-admin-surface text-white'
                : 'border-admin-border bg-admin-card text-admin-text-muted hover:text-white'
            }`}
          >
            <CalendarBlank size={13} className="text-admin-text-dim" />
            <span>
              {dayjs(startDate).format('DD/MM')} –{' '}
              {dayjs(endDate).format('DD/MM/YY')}
            </span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              title={t('ordersPage.refresh')}
              className="w-8 h-8 rounded-lg border border-admin-border bg-admin-card text-admin-text-muted hover:text-white hover:bg-admin-surface inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
            >
              <ArrowsClockwise
                size={14}
                className={isFetching ? 'animate-spin' : ''}
              />
            </button>

            <div className="flex items-center gap-1.5 md:hidden">
              <AdminExportButton
                size="sm"
                onClick={handleExportExcel}
                disabled={!report || !summary}
              />

              <button
                type="button"
                onClick={handleExportCsv}
                disabled={!report || report.daily.length === 0}
                className="h-8 px-2.5 rounded-lg border border-admin-border bg-admin-card text-admin-text-muted hover:text-white hover:bg-admin-surface disabled:opacity-40 text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <DownloadSimple size={13} weight="bold" />
                <span>CSV</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {(isSuperAdmin || missingBomOrdersCount > 0) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          {isSuperAdmin ? (
            <div className="w-full sm:w-60">
              <Select
                className="w-full h-8.5 text-xs"
                placeholder={t('accountingPage.allBranches')}
                allowClear
                value={selectedBranchId || ''}
                onChange={(val) =>
                  setSelectedBranchId(val ? String(val) : undefined)
                }
                options={[
                  { value: '', label: t('accountingPage.allBranches') },
                  ...branches.map((b) => ({
                    value: b.id,
                    label: `${b.name} (${b.code})`,
                  })),
                ]}
              />
            </div>
          ) : (
            <div />
          )}

          {missingBomOrdersCount > 0 && (
            <div className="px-3 py-1.5 rounded-lg bg-admin-card border border-admin-border border-l-2 border-l-amber-500 flex items-center justify-between gap-3 text-2xs text-admin-text-muted">
              <span>
                <strong className="text-amber-400 font-mono">
                  {summary?.completedOrdersWithCost ?? 0}/
                  {summary?.completedOrders ?? 0}
                </strong>{' '}
                đơn hoàn thành đã gắn định mức giá vốn (BOM).
              </span>
              <Link
                href="/dashboard/inventory"
                className="text-admin-text hover:underline font-medium inline-flex items-center gap-0.5 shrink-0"
              >
                <span>Cấu hình BOM</span>
                <ArrowUpRight size={12} />
              </Link>
            </div>
          )}
        </div>
      )}

      {isLoading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-2.5">
          <Spin />
          <span className="text-2xs text-admin-text-dim font-mono">
            {t('common.loading')}
          </span>
        </div>
      ) : summary && report ? (
        <>
          <AccountingKpiGrid
            summary={summary}
            previous={previous}
            foodCostPct={foodCostPct}
          />
          <AccountingFinanceCharts report={report} />
          <AccountingDailyChart
            daily={report.daily}
            maxDailyRevenue={maxDailyRevenue}
          />
          <AccountingShipperCodCard byShipper={report.byShipper ?? []} />
          <AccountingExpensesCard
            startDate={startDate}
            endDate={endDate}
            branchId={isSuperAdmin ? selectedBranchId : undefined}
            branches={branches}
            isSuperAdmin={isSuperAdmin}
            grossProfit={summary.grossProfit}
            operatingExpenses={summary.operatingExpenses ?? 0}
            netProfit={summary.netProfit ?? summary.grossProfit}
            netMarginPct={summary.netMarginPct ?? summary.marginPct}
          />
          <AccountingBreakdownGrid
            report={report}
            maxProductRevenue={maxProductRevenue}
          />
          <AccountingDailyLedger dailyList={dailyList} />
        </>
      ) : null}

      <AdminSaveBar
        desktopOnly
        enableShortcut={false}
        onSave={handleExportExcel}
        saveLabel="Xuất Excel Báo Cáo"
        icon={<FileXls size={16} weight="bold" />}
        disabled={!report}
        extra={
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={!report}
            className="h-9 rounded-xl px-3 bg-zinc-800/80 border border-zinc-700 text-admin-text hover:text-white disabled:opacity-40 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <DownloadSimple size={15} />
            <span>Xuất CSV</span>
          </button>
        }
      />

      <OrderDateFilterDrawer
        open={isDateDrawerOpen}
        onClose={() => setIsDateDrawerOpen(false)}
        startDate={startDate}
        endDate={endDate}
        onApply={({ startDate: s, endDate: e }) => {
          if (s && e) {
            setPreset('custom');
            setStartDate(s);
            setEndDate(e);
          }
        }}
        onReset={() => handleSelectPreset('7days')}
      />
    </div>
  );
}
