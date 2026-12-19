'use client';

import React, { useMemo } from 'react';
import dayjs from 'dayjs';
import {
  SushiDataPanel,
  Table,
  SushiMobileCardList,
  SushiCardItem,
  SushiEmptyState,
  Receipt,
} from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import { useFormatCurrency } from '@/lib/hooks/use-format-currency';
import type { AnalyticsDailyPoint } from '../types';
import { AccountingTripleMetrics } from './accounting-triple-metrics';

interface AccountingDailyLedgerProps {
  dailyList: AnalyticsDailyPoint[];
}

export function AccountingDailyLedger({ dailyList }: AccountingDailyLedgerProps) {
  const { t } = useTranslation();
  const { formatCurrency } = useFormatCurrency();

  const dailyColumns = useMemo(
    () => [
      {
        title: t('accountingPage.colDate'),
        dataIndex: 'date',
        key: 'date',
        render: (date: string) => (
          <span className="font-mono font-medium text-sushi-text text-xs">
            {dayjs(date).format('DD/MM/YYYY')}
          </span>
        ),
      },
      {
        title: t('accountingPage.colCompletedOrders'),
        key: 'orders',
        align: 'center' as const,
        render: (_: unknown, row: AnalyticsDailyPoint) => (
          <span className="font-mono text-xs text-sushi-text-muted">
            <strong className="text-sushi-text">{row.completedOrders}</strong>/
            {row.orders}
          </span>
        ),
      },
      {
        title: t('accountingPage.colNetRevenue'),
        dataIndex: 'revenue',
        key: 'revenue',
        align: 'right' as const,
        render: (rev: number) => (
          <span className="font-mono font-semibold text-sushi-text text-xs">
            {formatCurrency(rev)}
          </span>
        ),
      },
      {
        title: t('accountingPage.colCogs'),
        dataIndex: 'cogs',
        key: 'cogs',
        align: 'right' as const,
        render: (cogs: number) => (
          <span className="font-mono text-sushi-text-muted text-xs">
            {formatCurrency(cogs)}
          </span>
        ),
      },
      {
        title: t('accountingPage.colGrossProfit'),
        key: 'grossProfit',
        align: 'right' as const,
        render: (_: unknown, row: AnalyticsDailyPoint) => {
          const gp = row.revenue - row.cogs;
          return (
            <span
              className={`font-mono font-semibold text-xs ${
                gp >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {formatCurrency(gp)}
            </span>
          );
        },
      },
      {
        title: t('accountingPage.colMarginPct'),
        key: 'margin',
        align: 'right' as const,
        render: (_: unknown, row: AnalyticsDailyPoint) => {
          if (row.revenue <= 0) {
            return (
              <span className="text-2xs font-mono text-sushi-text-dim">—</span>
            );
          }
          const gp = row.revenue - row.cogs;
          const pct = Math.round((gp / row.revenue) * 1000) / 10;
          return (
            <span
              className={`inline-flex items-center px-1.5 py-0.5 rounded text-2xs font-mono font-medium ${
                pct >= 50
                  ? 'bg-emerald-500/10 text-emerald-400'
                  : pct >= 30
                    ? 'bg-amber-500/10 text-amber-400'
                    : 'bg-rose-500/10 text-rose-400'
              }`}
            >
              {pct}%
            </span>
          );
        },
      },
    ],
    [formatCurrency, t],
  );

  return (
    <SushiDataPanel
      toolbarClassName="flex items-center justify-between"
      toolbar={
        <>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-sushi-text font-mono">
            {t('accountingPage.dailyLedgerTitle')}
          </h3>
          <span className="text-2xs font-mono text-sushi-text-dim">
            {dailyList.length} {t('accountingPage.daysUnit')}
          </span>
        </>
      }
    >
      <div className="md:hidden">
        <SushiMobileCardList
          items={dailyList}
          pageSize={7}
          keyExtractor={(item) => item.date}
          className="p-3"
          emptyState={
            <SushiEmptyState
              icon={<Receipt size={20} />}
              title={t('dashboard.noDataTitle')}
              description={t('accountingPage.emptyPeriodDesc')}
            />
          }
          renderItem={(row) => (
              <SushiCardItem>
                <div className="flex items-center justify-between pb-2 border-b border-sushi-border/60">
                  <span className="font-mono font-semibold text-xs text-sushi-text">
                    {dayjs(row.date).format('DD/MM/YYYY')}
                  </span>
                  <span className="text-2xs font-mono text-sushi-text-dim">
                    {row.completedOrders}/{row.orders}{' '}
                    {t('dashboard.ordersCountUnit')}
                  </span>
                </div>
                <AccountingTripleMetrics
                  revenue={row.revenue}
                  cogs={row.cogs}
                  showMarginWhenZeroRevenue={false}
                  className="mt-2"
                />
              </SushiCardItem>
          )}
        />
      </div>

      <div className="hidden md:block">
        <Table
          dataSource={dailyList}
          columns={dailyColumns}
          rowKey="date"
          pagination={{ pageSize: 15, showSizeChanger: false }}
          scroll={{ x: 'max-content' }}
        />
      </div>
    </SushiDataPanel>
  );
}
