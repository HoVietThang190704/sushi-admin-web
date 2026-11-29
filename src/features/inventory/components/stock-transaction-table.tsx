'use client';

import React, { useState, useMemo } from 'react';
import dayjs from 'dayjs';
import {
  Table,
  Tag,
  Typography,
  Receipt,
  Plus,
  ArrowRight,
  Input,
  Select,
  MagnifyingGlass,
  Funnel,
  SushiMobileCardList,
  SushiCardItem,
  SushiEmptyState,
} from '@/components/ui';
import { FileXls, X, CalendarBlank } from '@phosphor-icons/react';
import { OrderDateFilterDrawer } from '@/features/orders/components/order-date-filter-drawer';
import { InventoryTransaction, TransactionReason } from '../types';
import { useTranslation } from '@/lib/i18n';
import { useFormatCurrency } from '@/lib/hooks/use-format-currency';
import { exportToExcelWorkbook } from '@/lib/excel-export';

const { Text } = Typography;

interface StockTransactionTableProps {
  transactions: InventoryTransaction[];
  loading?: boolean;
  transactionType?: 'IN' | 'OUT';
}

export function StockTransactionTable({
  transactions,
  loading,
  transactionType,
}: StockTransactionTableProps) {
  const { t } = useTranslation();
  const { formatCurrency } = useFormatCurrency();

  const [search, setSearch] = useState('');
  const [reasonFilter, setReasonFilter] = useState<'ALL' | TransactionReason>('ALL');
  const [filterDateRange, setFilterDateRange] = useState<{
    startDate?: string;
    endDate?: string;
  }>({});
  const [isDateFilterOpen, setIsDateFilterOpen] = useState(false);

  const hasDateFilter = Boolean(
    filterDateRange.startDate || filterDateRange.endDate,
  );

  const getReasonLabel = (reason: string) => {
    switch (reason) {
      case 'PURCHASE':
        return t('dashboard.reasonPurchase');
      case 'KITCHEN_USAGE':
        return t('dashboard.reasonKitchenUsage');
      case 'DISCARD_WASTE':
        return t('dashboard.reasonDiscardWaste');
      case 'INITIAL_STOCK':
        return t('dashboard.reasonInitialStock');
      default:
        return t('dashboard.reasonAdjustment');
    }
  };

  const reasonOptions = useMemo(() => {
    const base: Array<{ value: 'ALL' | TransactionReason; label: string }> = [
      { value: 'ALL', label: 'Tất cả lý do' },
      { value: 'PURCHASE', label: t('dashboard.reasonPurchase') },
      { value: 'INITIAL_STOCK', label: t('dashboard.reasonInitialStock') },
      { value: 'KITCHEN_USAGE', label: t('dashboard.reasonKitchenUsage') },
      { value: 'DISCARD_WASTE', label: t('dashboard.reasonDiscardWaste') },
      { value: 'ADJUSTMENT', label: t('dashboard.reasonAdjustment') },
    ];
    return base;
  }, [t]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (reasonFilter !== 'ALL' && tx.reason !== reasonFilter) {
        return false;
      }

      if (filterDateRange.startDate || filterDateRange.endDate) {
        const txDate = dayjs(tx.createdAt);
        if (
          filterDateRange.startDate &&
          txDate.isBefore(dayjs(filterDateRange.startDate).startOf('day'))
        ) {
          return false;
        }
        if (
          filterDateRange.endDate &&
          txDate.isAfter(dayjs(filterDateRange.endDate).endOf('day'))
        ) {
          return false;
        }
      }

      if (search.trim()) {
        const q = search.toLowerCase().trim();
        const matchCode =
          tx.code?.toLowerCase().includes(q) || tx.id.toLowerCase().includes(q);
        const matchIngName = tx.ingredient?.name?.toLowerCase().includes(q);
        const matchIngCode = tx.ingredient?.code?.toLowerCase().includes(q);
        const matchNote = tx.note?.toLowerCase().includes(q);
        return Boolean(matchCode || matchIngName || matchIngCode || matchNote);
      }

      return true;
    });
  }, [transactions, reasonFilter, filterDateRange, search]);

  const totalFilteredAmount = useMemo(() => {
    return filteredTransactions.reduce(
      (sum, tx) => sum + Number(tx.totalAmount || 0),
      0,
    );
  }, [filteredTransactions]);

  const hasActiveFilters =
    Boolean(search.trim()) || reasonFilter !== 'ALL' || hasDateFilter;

  const handleResetFilters = () => {
    setSearch('');
    setReasonFilter('ALL');
    setFilterDateRange({});
  };

  const handleExportExcel = () => {
    if (filteredTransactions.length === 0) return;
    const isStockOut =
      transactionType === 'OUT' ||
      (filteredTransactions[0]?.type === 'OUT' && transactionType !== 'IN');
    const titleLabel = isStockOut
      ? 'BÁO CÁO LỊCH SỬ XUẤT KHO NGUYÊN LIỆU (PXK)'
      : 'BÁO CÁO LỊCH SỬ NHẬP KHO NGUYÊN LIỆU (PNK)';
    const filePrefix = isStockOut ? 'lich-su-xuat-kho-pxk' : 'lich-su-nhap-kho-pnk';

    exportToExcelWorkbook({
      fileName: `${filePrefix}-${dayjs().format('YYYY-MM-DD')}.xls`,
      sheets: [
        {
          name: isStockOut ? 'Lich_Su_Xuat_Kho' : 'Lich_Su_Nhap_Kho',
          title: `${titleLabel} — HANBI SUSHI`,
          subtitle: `Ngày xuất báo cáo: ${dayjs().format('DD/MM/YYYY HH:mm')} | Tổng số phiếu: ${filteredTransactions.length}`,
          columns: [
            { header: 'Mã phiếu', width: 145 },
            { header: 'Loại phiếu', width: 95, align: 'Center' },
            { header: 'Mã NL', width: 110 },
            { header: 'Tên nguyên liệu', width: 210 },
            { header: 'Số lượng', width: 105 },
            { header: 'ĐVT', width: 75, align: 'Center' },
            { header: 'Đơn giá (VNĐ)', width: 130, isCurrency: true },
            { header: 'Thành tiền (VNĐ)', width: 145, isCurrency: true },
            { header: 'Lý do', width: 175 },
            { header: 'Ghi chú', width: 190 },
            { header: 'Thời gian', width: 145, align: 'Center' },
          ],
          rows: filteredTransactions.map((tx) => [
            tx.code || tx.id.slice(0, 8).toUpperCase(),
            tx.type === 'IN' ? 'Nhập kho' : 'Xuất kho',
            tx.ingredient?.code || '',
            tx.ingredient?.name || 'N/A',
            Number(tx.quantity || 0),
            tx.ingredient?.unit || '',
            Number(tx.unitPrice || 0),
            Number(tx.totalAmount || 0),
            getReasonLabel(tx.reason),
            tx.note || '',
            dayjs(tx.createdAt).format('DD/MM/YYYY HH:mm'),
          ]),
          summaryRow: [
            'TỔNG CỘNG',
            `${filteredTransactions.length} phiếu`,
            '',
            '',
            '',
            '',
            '',
            totalFilteredAmount,
            '',
            '',
            '',
          ],
        },
      ],
    });
  };

  const columns = [
    {
      title: t('dashboard.transactionCode'),
      dataIndex: 'code',
      key: 'code',
      width: 170,
      render: (code: string) => (
        <span className="px-2.5 py-1 rounded-md bg-sushi-surface border border-sushi-border text-sushi-text-muted text-xs font-mono font-semibold">
          {code}
        </span>
      ),
    },
    {
      title: t('dashboard.transactionType'),
      dataIndex: 'type',
      key: 'type',
      width: 120,
      render: (type: string) => (
        <Tag
          color={type === 'IN' ? 'success' : 'warning'}
          className="text-2xs font-mono font-semibold"
        >
          {type === 'IN' ? t('dashboard.stockIn') : t('dashboard.stockOut')}
        </Tag>
      ),
    },
    {
      title: t('dashboard.ingredientName'),
      key: 'ingredient',
      render: (_: unknown, record: InventoryTransaction) => (
        <div>
          <Text strong className="text-sushi-text block text-sm font-sans">
            {record.ingredient?.name || 'N/A'}
          </Text>
          <span className="text-2xs text-sushi-text-dim font-mono">
            {record.ingredient?.code}
          </span>
        </div>
      ),
    },
    {
      title: t('dashboard.quantity'),
      dataIndex: 'quantity',
      key: 'quantity',
      width: 140,
      render: (qty: number, record: InventoryTransaction) => (
        <span
          className={`font-mono text-sm font-bold ${
            record.type === 'IN' ? 'text-emerald-400' : 'text-amber-400'
          }`}
        >
          {record.type === 'IN' ? '+' : '-'}
          {qty} {record.ingredient?.unit}
        </span>
      ),
    },
    {
      title: t('dashboard.totalAmount'),
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      width: 140,
      render: (amount: number) => (
        <span className="text-sushi-text font-bold font-mono text-xs">
          {formatCurrency(amount)}
        </span>
      ),
    },
    {
      title: t('dashboard.reason'),
      dataIndex: 'reason',
      key: 'reason',
      width: 170,
      render: (reason: string) => (
        <span className="text-xs text-sushi-text-muted font-medium">
          {getReasonLabel(reason)}
        </span>
      ),
    },
    {
      title: t('dashboard.transactionDate'),
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
      render: (dateStr: string) => {
        const date = new Date(dateStr);
        return (
          <span className="text-2xs text-sushi-text-dim font-mono">
            {date.toLocaleString()}
          </span>
        );
      },
    },
  ];

  return (
    <div className="space-y-3">
      {/* Thanh Tìm kiếm, Bộ lọc Lý do, Nút Lọc Ngày (Modal/Drawer) & Xuất Excel */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 pb-3 border-b border-sushi-border">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1">
          <div className="flex-1 sm:max-w-xs min-w-0">
            <Input
              prefix={
                <MagnifyingGlass
                  size={15}
                  className="text-sushi-text-dim mr-1 shrink-0"
                />
              }
              placeholder="Tìm mã phiếu, tên/mã nguyên liệu, ghi chú..."
              allowClear
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg h-9 w-full text-xs"
            />
          </div>

          <div className="flex items-center gap-2">
            <Select
              className="flex-1 sm:w-52 h-9 text-xs"
              value={reasonFilter}
              onChange={(val) => setReasonFilter(val)}
              options={reasonOptions}
            />

            <button
              type="button"
              onClick={() => setIsDateFilterOpen(true)}
              title={t('ordersPage.filterDate')}
              aria-label={t('ordersPage.filterDate')}
              className={`relative h-9 px-3 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
                hasDateFilter
                  ? 'border-sushi-text/40 bg-sushi-surface text-white'
                  : 'border-sushi-border bg-sushi-card text-sushi-text-muted hover:text-white hover:bg-sushi-surface'
              }`}
            >
              <Funnel
                size={15}
                weight={hasDateFilter ? 'fill' : 'regular'}
                className="shrink-0"
              />
              <span>{t('ordersPage.filterDate')}</span>
              {hasDateFilter && (
                <span className="w-1.5 h-1.5 rounded-full bg-sushi-primary" />
              )}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2.5 shrink-0">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-2xs text-sushi-text-muted hover:text-white hover:underline inline-flex items-center gap-1 cursor-pointer font-sans"
            >
              <X size={12} />
              <span>{t('dashboard.clearFilter')}</span>
            </button>
          )}

          <div className="text-2xs font-mono text-sushi-text-dim flex items-center gap-2">
            <span>
              {filteredTransactions.length}/{transactions.length} phiếu
            </span>
            <span>•</span>
            <span className="text-sushi-text font-semibold">
              {formatCurrency(totalFilteredAmount)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleExportExcel}
            disabled={filteredTransactions.length === 0}
            className="h-8 px-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 hover:bg-emerald-500/25 disabled:opacity-40 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <FileXls size={14} weight="bold" />
            <span>Xuất Excel</span>
          </button>
        </div>
      </div>

      {/* Hiển thị chip khoảng ngày đang lọc (giống trang Đơn hàng) */}
      {hasDateFilter && (
        <div className="flex items-center gap-2 text-2xs font-mono bg-sushi-surface text-sushi-text border border-sushi-border px-3 py-1.5 rounded-lg w-fit">
          <CalendarBlank size={13} className="text-sushi-text-muted shrink-0" />
          <span>
            {t('ordersPage.filterDate')}:{' '}
            {filterDateRange.startDate
              ? dayjs(filterDateRange.startDate).format('DD/MM/YYYY')
              : '...'}
            {' → '}
            {filterDateRange.endDate
              ? dayjs(filterDateRange.endDate).format('DD/MM/YYYY')
              : '...'}
          </span>
          <button
            type="button"
            onClick={() => setFilterDateRange({})}
            className="hover:text-white p-0.5 rounded cursor-pointer text-sushi-text-dim"
            title={t('ordersPage.clearDateFilter')}
          >
            <X size={13} weight="bold" />
          </button>
        </div>
      )}

      {/* 1. Giao diện Mobile Card List (< md) */}
      <SushiMobileCardList
        items={filteredTransactions}
        pageSize={8}
        loading={loading}
        emptyState={
          <SushiEmptyState
            isCard
            icon={<Receipt size={24} />}
            title={t('dashboard.noDataTitle')}
            description={
              hasActiveFilters
                ? t('dashboard.noSearchResultDesc')
                : t('dashboard.noTransactionsDesc')
            }
          />
        }
        renderItem={(tx) => {
          const isStockIn = tx.type === 'IN';
          const date = new Date(tx.createdAt);

          return (
            <SushiCardItem>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center space-x-2.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${
                      isStockIn
                        ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                        : 'bg-amber-500/10 border-amber-500/25 text-amber-400'
                    }`}
                  >
                    {isStockIn ? (
                      <Plus size={16} weight="bold" />
                    ) : (
                      <ArrowRight size={16} weight="bold" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-sushi-text truncate">
                      {tx.ingredient?.name || 'N/A'}
                    </h4>
                    <div className="text-2xs text-sushi-text-dim font-mono">
                      {tx.ingredient?.code} · {getReasonLabel(tx.reason)}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div
                    className={`font-mono text-sm font-bold ${
                      isStockIn ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  >
                    {isStockIn ? '+' : '-'}
                    {tx.quantity} {tx.ingredient?.unit}
                  </div>
                  <div className="text-2xs text-sushi-text font-mono font-medium">
                    {formatCurrency(tx.totalAmount)}
                  </div>
                </div>
              </div>

              <div className="mt-2.5 pt-2 border-t border-sushi-border/60 flex items-center justify-between text-3xs text-sushi-text-dim font-mono">
                <span>
                  {t('dashboard.codeShort')}: {tx.code || `${tx.id.slice(0, 8)}...`}
                </span>
                <span>
                  {date.toLocaleDateString()}{' '}
                  {date.toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </SushiCardItem>
          );
        }}
      />

      {/* 2. Giao diện Desktop Table (>= md) */}
      <div className="hidden md:block">
        <Table
          loading={loading}
          dataSource={filteredTransactions}
          columns={columns}
          rowKey="id"
          pagination={{
            pageSize: 8,
            showSizeChanger: false,
            className: 'py-3 px-4',
          }}
          scroll={{ x: 'max-content' }}
          className="border border-sushi-border rounded-2xl overflow-hidden shadow-sm"
          locale={{
            emptyText: (
              <SushiEmptyState
                icon={<Receipt size={26} />}
                title={t('dashboard.noDataTitle')}
                description={
                  hasActiveFilters
                    ? t('dashboard.noSearchResultDesc')
                    : t('dashboard.noTransactionsDesc')
                }
              />
            ),
          }}
        />
      </div>

      {/* Modal / Bottom Sheet Bộ lọc ngày xuất nhập kho */}
      <OrderDateFilterDrawer
        open={isDateFilterOpen}
        onClose={() => setIsDateFilterOpen(false)}
        startDate={filterDateRange.startDate}
        endDate={filterDateRange.endDate}
        title={
          transactionType === 'OUT'
            ? 'BỘ LỌC NGÀY XUẤT KHO'
            : transactionType === 'IN'
              ? 'BỘ LỌC NGÀY NHẬP KHO'
              : 'BỘ LỌC NGÀY GIAO DỊCH'
        }
        onApply={(range) => setFilterDateRange(range)}
        onReset={() => setFilterDateRange({})}
      />
    </div>
  );
}
