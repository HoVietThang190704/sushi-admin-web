'use client';

import React, { useState, useMemo } from 'react';
import dayjs from 'dayjs';
import {
  SushiPageHeader,
  SushiDataPanel,
  SushiButton,
  SushiSaveBar,
  SushiMetricGrid,
  SushiExportButton,
  Button,
  Plus,
  ArrowRight,
  CookingPot,
  Package,
  Input,
  MagnifyingGlass,
  Tabs,
  Select,
  Funnel,
} from '@/components/ui';
import { X } from '@phosphor-icons/react';
import { exportToExcelWorkbook, ExcelSheetData } from '@/lib/excel-export';
import {
  Ingredient,
  TransactionType,
  Recipe,
  useIngredients,
  useRecipes,
  useInventoryTransactions,
  useCreateIngredient,
  useCreateTransaction,
  StockBalanceTable,
  StockTransactionTable,
  CreateIngredientModal,
  CreateTransactionModal,
  RecipeManagementView,
  WarehouseStockView,
  IngredientFilterDrawer,
  getTransactionReasonLabel,
  buildBomExcelSheet,
} from '@/features/inventory';
import { useProducts } from '@/features/catalog';
import { useTranslation } from '@/lib/i18n';

export default function InventoryPage() {
  const { t } = useTranslation();

  const [isIngredientModalOpen, setIsIngredientModalOpen] = useState(false);
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [transactionType, setTransactionType] = useState<TransactionType>('IN');
  const [selectedIngredient, setSelectedIngredient] = useState<Ingredient | null>(null);

  const [activeTab, setActiveTab] = useState<string>('balance');
  const [search, setSearch] = useState('');
  const [alertFilter, setAlertFilter] = useState<'ALL' | 'ALERTS'>('ALL');
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  const hasActiveFilters = alertFilter !== 'ALL';
  const handleResetFilters = () => {
    setAlertFilter('ALL');
  };

  const { data: ingredients = [], isLoading: ingredientsLoading } = useIngredients();
  const { data: stockInTransactions = [], isLoading: inLoading } = useInventoryTransactions('IN');
  const { data: stockOutTransactions = [], isLoading: outLoading } = useInventoryTransactions('OUT');
  const { data: products = [] } = useProducts();
  const { data: recipes = [] } = useRecipes();

  const recipeMap = useMemo(() => {
    const map = new Map<string, Recipe>();
    for (const r of recipes) {
      map.set(r.productId, r);
    }
    return map;
  }, [recipes]);

  const createIngredientMutation = useCreateIngredient();
  const createTransactionMutation = useCreateTransaction();

  const filteredIngredients = useMemo(() => {
    return ingredients.filter((item) => {
      if (alertFilter === 'ALERTS' && !item.isAlert) {
        return false;
      }

      if (search.trim()) {
        const query = search.toLowerCase().trim();
        const matchCode = item.code.toLowerCase().includes(query);
        const matchName = item.name.toLowerCase().includes(query);
        return matchCode || matchName;
      }

      return true;
    });
  }, [ingredients, alertFilter, search]);

  const alertCount = useMemo(() => {
    return ingredients.filter((item) => item.isAlert).length;
  }, [ingredients]);

  const handleOpenStockIn = (ingredient?: Ingredient) => {
    setSelectedIngredient(ingredient || null);
    setTransactionType('IN');
    setIsTransactionModalOpen(true);
  };

  const handleOpenStockOut = (ingredient?: Ingredient) => {
    setSelectedIngredient(ingredient || null);
    setTransactionType('OUT');
    setIsTransactionModalOpen(true);
  };

  const buildStockBalanceSheet = (items: Ingredient[]): ExcelSheetData => {
    const totalValuation = items.reduce(
      (sum, item) =>
        sum + Number(item.currentStock || 0) * Number(item.costPrice || 0),
      0,
    );
    return {
      name: 'Ton_Kho_Nguyen_Lieu',
      title: 'BÁO CÁO TỒN KHO NGUYÊN VẬT LIỆU & HÀNG HÓA — HANBI SUSHI',
      subtitle: `Ngày xuất: ${dayjs().format('DD/MM/YYYY HH:mm')} | Tổng mặt hàng: ${items.length} | Cảnh báo tồn: ${items.filter((i) => i.isAlert).length}`,
      columns: [
        { header: 'Mã NL', width: 120 },
        { header: 'Tên nguyên liệu / Hàng hóa', width: 230 },
        { header: 'ĐVT', width: 80, align: 'Center' },
        { header: 'Tồn hiện tại', width: 125 },
        { header: 'Ngưỡng tối thiểu', width: 125 },
        { header: 'Giá nhập đơn vị (VNĐ)', width: 150, isCurrency: true },
        { header: 'Giá trị tồn kho (VNĐ)', width: 165, isCurrency: true },
        { header: 'Trạng thái', width: 130, align: 'Center' },
      ],
      rows: items.map((item) => {
        const stockVal =
          Number(item.currentStock || 0) * Number(item.costPrice || 0);
        const statusLabel =
          item.status === 'OUT_OF_STOCK'
            ? t('dashboard.alertOut')
            : item.status === 'LOW_STOCK'
              ? t('dashboard.alertLow')
              : t('dashboard.alertSafe');
        return [
          item.code,
          item.name,
          item.unit,
          Number(item.currentStock || 0),
          Number(item.minStock || 0),
          Number(item.costPrice || 0),
          stockVal,
          statusLabel,
        ];
      }),
      summaryRow: [
        'TỔNG GIÁ TRỊ TỒN',
        `${items.length} mặt hàng`,
        '',
        '',
        '',
        '',
        totalValuation,
        '',
      ],
    };
  };

  const handleExportBalanceExcel = () => {
    if (filteredIngredients.length === 0) return;
    exportToExcelWorkbook({
      fileName: `ton-kho-nguyen-lieu-${dayjs().format('YYYY-MM-DD')}.xls`,
      sheets: [buildStockBalanceSheet(filteredIngredients)],
    });
  };

  const handleExportFullInventoryWorkbook = () => {
    const inSheet: ExcelSheetData = {
      name: 'Lich_Su_Nhap_PNK',
      title: 'LỊCH SỬ PHIẾU NHẬP KHO (PNK) — HANBI SUSHI',
      subtitle: `Tổng số phiếu nhập: ${stockInTransactions.length}`,
      columns: [
        { header: 'Mã phiếu', width: 145 },
        { header: 'Mã NL', width: 110 },
        { header: 'Tên nguyên liệu', width: 210 },
        { header: 'Số lượng', width: 105 },
        { header: 'ĐVT', width: 75, align: 'Center' },
        { header: 'Đơn giá (VNĐ)', width: 135, isCurrency: true },
        { header: 'Thành tiền (VNĐ)', width: 150, isCurrency: true },
        { header: 'Lý do', width: 175 },
        { header: 'Thời gian', width: 145, align: 'Center' },
      ],
      rows: stockInTransactions.map((tx) => [
        tx.code || tx.id.slice(0, 8).toUpperCase(),
        tx.ingredient?.code || '',
        tx.ingredient?.name || 'N/A',
        Number(tx.quantity || 0),
        tx.ingredient?.unit || '',
        Number(tx.unitPrice || 0),
        Number(tx.totalAmount || 0),
        getTransactionReasonLabel(tx.reason, t),
        dayjs(tx.createdAt).format('DD/MM/YYYY HH:mm'),
      ]),
    };

    const outSheet: ExcelSheetData = {
      name: 'Lich_Su_Xuat_PXK',
      title: 'LỊCH SỬ PHIẾU XUẤT KHO (PXK) — HANBI SUSHI',
      subtitle: `Tổng số phiếu xuất: ${stockOutTransactions.length}`,
      columns: [
        { header: 'Mã phiếu', width: 145 },
        { header: 'Mã NL', width: 110 },
        { header: 'Tên nguyên liệu', width: 210 },
        { header: 'Số lượng', width: 105 },
        { header: 'ĐVT', width: 75, align: 'Center' },
        { header: 'Đơn giá (VNĐ)', width: 135, isCurrency: true },
        { header: 'Thành tiền (VNĐ)', width: 150, isCurrency: true },
        { header: 'Lý do', width: 175 },
        { header: 'Thời gian', width: 145, align: 'Center' },
      ],
      rows: stockOutTransactions.map((tx) => [
        tx.code || tx.id.slice(0, 8).toUpperCase(),
        tx.ingredient?.code || '',
        tx.ingredient?.name || 'N/A',
        Number(tx.quantity || 0),
        tx.ingredient?.unit || '',
        Number(tx.unitPrice || 0),
        Number(tx.totalAmount || 0),
        getTransactionReasonLabel(tx.reason, t),
        dayjs(tx.createdAt).format('DD/MM/YYYY HH:mm'),
      ]),
    };

    exportToExcelWorkbook({
      fileName: `so-kho-tong-hop-${dayjs().format('YYYY-MM-DD')}.xls`,
      sheets: [
        buildStockBalanceSheet(ingredients),
        buildBomExcelSheet(products, recipeMap),
        inSheet,
        outSheet,
      ],
    });
  };

  return (
    <div className="space-y-4">
      {/* 1. Header & Action Bar */}
      <SushiPageHeader
        title={t('dashboard.inventoryTitle')}
        subtitle={t('dashboard.inventorySubtitle')}
        extra={
          <div className="grid grid-cols-2 sm:flex md:hidden w-full sm:w-auto items-center gap-1.5 sm:gap-2">
            <SushiExportButton
              onClick={handleExportFullInventoryWorkbook}
              label="Xuất Excel Kho"
              className="px-2.5 rounded-lg"
            />

            <Button
              icon={<ArrowRight size={14} className="shrink-0" />}
              onClick={() => handleOpenStockOut()}
              className="h-9 rounded-lg px-2.5 text-xs font-medium flex items-center justify-center"
            >
              <span className="truncate">{t('dashboard.stockOut')}</span>
            </Button>

            <Button
              icon={<CookingPot size={14} className="shrink-0" />}
              onClick={() => setIsIngredientModalOpen(true)}
              className="h-9 rounded-lg px-2.5 text-xs font-medium flex items-center justify-center"
            >
              <span className="truncate sm:hidden">{t('dashboard.addIngredientShort')}</span>
              <span className="hidden sm:inline">{t('dashboard.addIngredient')}</span>
            </Button>

            <SushiButton
              type="primary"
              icon={<Plus size={14} weight="bold" className="shrink-0" />}
              onClick={() => handleOpenStockIn()}
              className="h-9 rounded-lg px-3 text-xs font-semibold flex items-center justify-center"
            >
              <span className="truncate">{t('dashboard.stockIn')}</span>
            </SushiButton>
          </div>
        }
      />

      {/* 2. Architectural Metric Ledger Grid */}
      <SushiMetricGrid
        items={[
          {
            key: 'total-ingredients',
            label: t('dashboard.totalIngredients'),
            value: ingredients.length,
            subRight: 'SKU',
          },
          {
            key: 'alert-items',
            label: t('dashboard.alertItemsCount'),
            value: alertCount,
            valueClassName: alertCount > 0 ? 'text-rose-400' : 'text-emerald-400',
            topRight: (
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  alertCount > 0 ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'
                }`}
              />
            ),
            subRight:
              alertCount > 0
                ? t('dashboard.alertNeedRestock')
                : t('dashboard.alertSafe'),
          },
          {
            key: 'stock-in',
            label: t('dashboard.totalStockInCount'),
            value: stockInTransactions.length,
            subRight: t('dashboard.stockInSlips'),
          },
          {
            key: 'stock-out',
            label: t('dashboard.totalStockOutCount'),
            value: stockOutTransactions.length,
            subRight: t('dashboard.stockOutSlips'),
          },
        ]}
      />

      {/* 3. Unified Inventory Workspace */}
      <SushiDataPanel className="p-3 sm:p-4 space-y-3">
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          animated={{ inkBar: true, tabPane: false }}
          items={[
            {
              key: 'warehouse-stocks',
              label: (
                <span className="flex items-center gap-1.5 text-xs font-medium">
                  <Package size={15} />
                  <span>{t('dashboard.tabBranchStock')}</span>
                </span>
              ),
              children: (
                <div className="pt-2">
                  <WarehouseStockView />
                </div>
              ),
            },
            {
              key: 'recipes',
              label: (
                <span className="flex items-center gap-1.5 text-xs font-medium">
                  <CookingPot size={15} />
                  <span>{t('dashboard.tabRecipesBom')}</span>
                </span>
              ),
              children: (
                <div className="pt-2">
                  <RecipeManagementView />
                </div>
              ),
            },
            {
              key: 'balance',
              label: (
                <span className="flex items-center gap-1.5 text-xs font-medium">
                  <span>
                    {t('dashboard.tabStockBalance')} {t('dashboard.tabTotalSuffix')}
                  </span>
                  {alertCount > 0 && (
                    <span className="px-1.5 py-0.2 rounded text-3xs font-mono font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                      {alertCount}
                    </span>
                  )}
                </span>
              ),
              children: (
                <div className="pt-2 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-sushi-border">
                    <div className="flex items-center gap-2 flex-1 w-full">
                      <div className="flex-1 sm:w-72 min-w-0">
                        <Input
                          id="inventory-search-input"
                          name="search"
                          prefix={<MagnifyingGlass size={15} className="text-sushi-text-dim mr-1 shrink-0" />}
                          placeholder={t('dashboard.searchIngredientPlaceholder')}
                          allowClear
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          className="rounded-lg h-9 w-full text-xs"
                        />
                      </div>

                      <div className="sm:hidden shrink-0">
                        <Button
                          icon={
                            <Funnel
                              size={15}
                              weight={hasActiveFilters ? 'fill' : 'regular'}
                            />
                          }
                          onClick={() => setIsFilterDrawerOpen(true)}
                          className="h-9 rounded-lg px-2.5 flex items-center justify-center"
                        />
                      </div>

                      <div className="hidden sm:block sm:w-44">
                        <Select
                          className="w-full h-9"
                          value={alertFilter}
                          onChange={(val) => setAlertFilter(val)}
                          options={[
                            { value: 'ALL', label: t('dashboard.filterAlertAll') },
                            { value: 'ALERTS', label: t('dashboard.filterAlertOnly') },
                          ]}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2.5 text-2xs font-mono text-sushi-text-dim shrink-0">
                      {hasActiveFilters && (
                        <button
                          type="button"
                          onClick={handleResetFilters}
                          className="sm:hidden text-2xs text-sushi-text hover:underline flex items-center gap-1 cursor-pointer font-sans"
                        >
                          <X size={12} />
                          <span>{t('dashboard.clearFilter')}</span>
                        </button>
                      )}
                      <span>
                        {filteredIngredients.length}/{ingredients.length} {t('common.itemsCount')}
                      </span>
                      <SushiExportButton
                        size="sm"
                        onClick={handleExportBalanceExcel}
                        disabled={filteredIngredients.length === 0}
                      />
                    </div>
                  </div>

                  <StockBalanceTable
                    ingredients={filteredIngredients}
                    loading={ingredientsLoading}
                    onStockIn={(item) => handleOpenStockIn(item)}
                    onStockOut={(item) => handleOpenStockOut(item)}
                  />
                </div>
              ),
            },
            {
              key: 'in',
              label: <span className="text-xs font-medium">{t('dashboard.tabStockInHistory')}</span>,
              children: (
                <div className="pt-2">
                  <StockTransactionTable
                    transactions={stockInTransactions}
                    loading={inLoading}
                    transactionType="IN"
                  />
                </div>
              ),
            },
            {
              key: 'out',
              label: <span className="text-xs font-medium">{t('dashboard.tabStockOutHistory')}</span>,
              children: (
                <div className="pt-2">
                  <StockTransactionTable
                    transactions={stockOutTransactions}
                    loading={outLoading}
                    transactionType="OUT"
                  />
                </div>
              ),
            },
          ]}
        />
      </SushiDataPanel>

      <CreateIngredientModal
        open={isIngredientModalOpen}
        onClose={() => setIsIngredientModalOpen(false)}
        onSubmit={async (dto) => {
          await createIngredientMutation.mutateAsync(dto);
        }}
      />

      <CreateTransactionModal
        open={isTransactionModalOpen}
        defaultType={transactionType}
        selectedIngredient={selectedIngredient}
        ingredients={ingredients}
        onClose={() => setIsTransactionModalOpen(false)}
        onSubmit={async (dto) => {
          await createTransactionMutation.mutateAsync(dto);
        }}
      />

      <IngredientFilterDrawer
        open={isFilterDrawerOpen}
        onClose={() => setIsFilterDrawerOpen(false)}
        alertFilter={alertFilter}
        onSelectAlertFilter={(val) => setAlertFilter(val)}
        onReset={handleResetFilters}
        totalFilteredCount={filteredIngredients.length}
        alertCount={alertCount}
      />

      <SushiSaveBar
        desktopOnly
        enableShortcut={false}
        onSave={() => handleOpenStockIn()}
        saveLabel={t('dashboard.stockIn')}
        icon={<Plus size={15} weight="bold" />}
        extra={
          <div className="flex items-center gap-2">
            <SushiExportButton
              onClick={handleExportFullInventoryWorkbook}
              label="Xuất Excel Kho"
            />
            <Button
              icon={<ArrowRight size={14} />}
              onClick={() => handleOpenStockOut()}
              className="h-9 rounded-xl px-3 text-xs font-medium inline-flex items-center"
            >
              {t('dashboard.stockOut')}
            </Button>
            <Button
              icon={<CookingPot size={14} />}
              onClick={() => setIsIngredientModalOpen(true)}
              className="h-9 rounded-xl px-3 text-xs font-medium inline-flex items-center"
            >
              {t('dashboard.addIngredient')}
            </Button>
          </div>
        }
      />
    </div>
  );
}
