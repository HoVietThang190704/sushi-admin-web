'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import dayjs from 'dayjs';
import { useRouter } from 'next/navigation';
import {
  SushiPageHeader,
  SquaresFour,
  ForkKnife,
  Package,
  CookingPot,
  ArrowRight,
  ChartBar,
  CheckCircle,
  WarningCircle,
} from '@/components/ui';
import { useCategories, useProducts } from '@/features/catalog';
import { useIngredients, useInventoryAlerts } from '@/features/inventory';
import { useOrders, OrderStatusBadge } from '@/features/orders';
import { useTranslation } from '@/lib/i18n';
import { useFormatCurrency } from '@/lib/hooks/use-format-currency';

export default function DashboardOverviewPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const { data: categories = [] } = useCategories();
  const { data: products = [] } = useProducts();
  const { data: ingredients = [] } = useIngredients();
  const { data: alerts = [] } = useInventoryAlerts();
  const { data: ordersData } = useOrders({ page: 1, limit: 50 });
  const { formatCurrency } = useFormatCurrency();

  const recentOrders = useMemo(() => ordersData?.items ?? [], [ordersData]);
  const totalOrders = ordersData?.total ?? 0;

  const orderStats = useMemo(() => {
    let pending = 0;
    let preparing = 0;
    let delivering = 0;
    let completed = 0;
    let completedRevenue = 0;

    for (const o of recentOrders) {
      if (o.status === 'PENDING') pending += 1;
      else if (o.status === 'CONFIRMED' || o.status === 'PREPARING')
        preparing += 1;
      else if (o.status === 'READY_FOR_PICKUP' || o.status === 'DELIVERING')
        delivering += 1;
      else if (o.status === 'COMPLETED') {
        completed += 1;
        completedRevenue += Number(o.totalAmount || 0);
      }
    }

    return { pending, preparing, delivering, completed, completedRevenue };
  }, [recentOrders]);

  const activeProductsCount = useMemo(
    () => products.filter((p) => p.isActive).length,
    [products],
  );

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* 1. Header */}
      <div className="pb-3 border-b border-sushi-border flex items-center justify-between gap-3">
        <SushiPageHeader
          title={t('dashboard.overviewTitle')}
          subtitle={t('dashboard.overviewSubtitle')}
        />
        <Link
          href="/dashboard/reports"
          className="h-8 px-3 rounded-lg bg-sushi-surface border border-sushi-border hover:border-zinc-600 text-xs font-medium text-sushi-text inline-flex items-center gap-1.5 shrink-0 transition-colors"
        >
          <ChartBar size={14} className="text-sushi-text-muted" />
          <span>{t('dashboard.accountingReports')}</span>
        </Link>
      </div>

      {/* 2. Architectural Metric Ledger Grid (1px Divided) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-sushi-border border border-sushi-border rounded-xl overflow-hidden">
        {/* Metric 1: Orders & Pending Queue */}
        <div className="bg-sushi-card p-3.5 sm:p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] font-mono uppercase tracking-wider text-sushi-text-muted">
              {t('dashboard.ordersTitle')}
            </span>
            {orderStats.pending > 0 && (
              <span className="px-1.5 py-0.2 rounded text-3xs font-mono font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                {orderStats.pending} {t('dashboard.pendingApprovalCount')}
              </span>
            )}
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl sm:text-2xl font-semibold font-mono text-sushi-text tracking-tight">
              {totalOrders}
            </span>
            <span className="text-2xs text-sushi-text-dim font-mono">
              {orderStats.completed} hoàn thành
            </span>
          </div>
        </div>

        {/* Metric 2: Menu Products (Active / Total) */}
        <div className="bg-sushi-card p-3.5 sm:p-4 flex flex-col justify-between">
          <span className="text-[11px] font-mono uppercase tracking-wider text-sushi-text-muted">
            {t('dashboard.totalProducts')}
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl sm:text-2xl font-semibold font-mono text-sushi-text tracking-tight">
              {activeProductsCount}
              <span className="text-sm text-sushi-text-dim font-normal">
                /{products.length}
              </span>
            </span>
            <span className="text-2xs text-sushi-text-dim font-mono">
              {categories.length} {t('dashboard.groupsCountUnit')}
            </span>
          </div>
        </div>

        {/* Metric 3: Ingredients */}
        <div className="bg-sushi-card p-3.5 sm:p-4 flex flex-col justify-between">
          <span className="text-[11px] font-mono uppercase tracking-wider text-sushi-text-muted">
            {t('dashboard.totalIngredients')}
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl sm:text-2xl font-semibold font-mono text-sushi-text tracking-tight">
              {ingredients.length}
            </span>
            <span className="text-2xs text-sushi-text-dim font-mono">
              {t('dashboard.menuInventory')}
            </span>
          </div>
        </div>

        {/* Metric 4: Stock Alerts */}
        <div className="bg-sushi-card p-3.5 sm:p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] font-mono uppercase tracking-wider text-sushi-text-muted">
              {t('dashboard.alertItemsCount')}
            </span>
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                alerts.length > 0 ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'
              }`}
            />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span
              className={`text-xl sm:text-2xl font-semibold font-mono tracking-tight ${
                alerts.length > 0 ? 'text-rose-400' : 'text-emerald-400'
              }`}
            >
              {alerts.length}
            </span>
            <span className="text-2xs text-sushi-text-dim font-mono">
              {alerts.length > 0 ? t('dashboard.alertLow') : t('dashboard.alertSafe')}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Operations Quick-Access Strip */}
      <div className="rounded-xl bg-sushi-card border border-sushi-border overflow-hidden">
        <div className="px-4 py-2.5 border-b border-sushi-border flex items-center justify-between">
          <h2 className="text-2xs font-mono font-semibold uppercase tracking-wider text-sushi-text-muted">
            {t('dashboard.actionHubTitle')}
          </h2>
          <span className="text-2xs font-mono text-sushi-text-dim hidden sm:inline">
            {t('dashboard.actionHubSubtitle')}
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-sushi-border">
          {[
            {
              path: '/dashboard/orders',
              icon: Package,
              title: t('dashboard.ordersTitle'),
              meta:
                orderStats.pending > 0
                  ? `${orderStats.pending} ${t('dashboard.pendingApprovalCount')}`
                  : `${totalOrders} ${t('dashboard.ordersCountUnit')}`,
              highlight: orderStats.pending > 0,
            },
            {
              path: '/dashboard/products',
              icon: ForkKnife,
              title: t('dashboard.productsTitle'),
              meta: `${products.length} ${t('common.itemsCount')}`,
              highlight: false,
            },
            {
              path: '/dashboard/inventory',
              icon: CookingPot,
              title: t('dashboard.menuInventory'),
              meta:
                alerts.length > 0
                  ? `${alerts.length} mặt hàng cần nhập`
                  : `${ingredients.length} ${t('common.itemsCount')}`,
              highlight: alerts.length > 0,
            },
            {
              path: '/dashboard/categories',
              icon: SquaresFour,
              title: t('dashboard.categoriesTitle'),
              meta: `${categories.length} ${t('dashboard.groupsCountUnit')}`,
              highlight: false,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => router.push(item.path)}
                className="bg-sushi-card hover:bg-sushi-surface/80 p-3.5 sm:p-4 text-left transition-colors cursor-pointer group flex flex-col justify-between gap-2.5"
              >
                <div className="flex items-center justify-between w-full">
                  <Icon
                    size={16}
                    className="text-sushi-text-dim group-hover:text-sushi-text transition-colors"
                  />
                  <ArrowRight
                    size={13}
                    className="text-sushi-text-dim group-hover:text-white group-hover:translate-x-0.5 transition-all"
                  />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-semibold text-sushi-text truncate">
                    {item.title}
                  </div>
                  <div
                    className={`text-2xs font-mono mt-0.5 truncate ${
                      item.highlight ? 'text-amber-400 font-medium' : 'text-sushi-text-dim'
                    }`}
                  >
                    {item.meta}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Live Operational Split: Recent Orders Pipeline & Low-Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left (7 cols): Recent Orders & Kitchen Status Pipeline */}
        <div className="lg:col-span-7 rounded-xl bg-sushi-card border border-sushi-border overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-sushi-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-sushi-text font-mono">
                ĐƠN HÀNG GẦN ĐÂY & TIẾN ĐỘ BẾP
              </h3>
            </div>
            <Link
              href="/dashboard/orders"
              className="text-2xs font-mono text-sushi-text-muted hover:text-white flex items-center gap-1 transition-colors"
            >
              <span>Xem tất cả đơn</span>
              <ArrowRight size={11} />
            </Link>
          </div>

          {/* Pipeline Mini Counters */}
          <div className="grid grid-cols-4 gap-px bg-sushi-border border-b border-sushi-border text-center">
            <div className="bg-sushi-surface/40 py-2 px-2">
              <div className="text-3xs font-mono uppercase text-sushi-text-dim">
                Chờ duyệt
              </div>
              <div
                className={`text-sm font-mono font-semibold mt-0.5 ${
                  orderStats.pending > 0 ? 'text-amber-400' : 'text-sushi-text'
                }`}
              >
                {orderStats.pending}
              </div>
            </div>
            <div className="bg-sushi-surface/40 py-2 px-2">
              <div className="text-3xs font-mono uppercase text-sushi-text-dim">
                Chế biến
              </div>
              <div className="text-sm font-mono font-semibold text-sushi-text mt-0.5">
                {orderStats.preparing}
              </div>
            </div>
            <div className="bg-sushi-surface/40 py-2 px-2">
              <div className="text-3xs font-mono uppercase text-sushi-text-dim">
                Giao nhận
              </div>
              <div className="text-sm font-mono font-semibold text-sushi-text mt-0.5">
                {orderStats.delivering}
              </div>
            </div>
            <div className="bg-sushi-surface/40 py-2 px-2">
              <div className="text-3xs font-mono uppercase text-sushi-text-dim">
                Hoàn thành
              </div>
              <div className="text-sm font-mono font-semibold text-emerald-400 mt-0.5">
                {orderStats.completed}
              </div>
            </div>
          </div>

          {recentOrders.length === 0 ? (
            <div className="py-10 text-center text-xs text-sushi-text-dim">
              Chưa có đơn hàng nào phát sinh.
            </div>
          ) : (
            <div className="divide-y divide-sushi-border/60">
              {recentOrders.slice(0, 5).map((order) => (
                <Link
                  key={order.id}
                  href="/dashboard/orders"
                  className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-sushi-surface/40 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-semibold text-sushi-text">
                        {order.code}
                      </span>
                      <OrderStatusBadge status={order.status} />
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-2xs text-sushi-text-dim font-mono truncate">
                      <span className="font-sans text-sushi-text-muted truncate">
                        {order.customerName}
                      </span>
                      <span>·</span>
                      <span>{order.customerPhone}</span>
                      <span>·</span>
                      <span>{dayjs(order.createdAt).format('HH:mm DD/MM')}</span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs font-mono font-semibold text-sushi-text block">
                      {formatCurrency(order.totalAmount)}
                    </span>
                    <span className="text-3xs font-mono text-sushi-text-dim">
                      {order.items?.length ?? 0} món
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Right (5 cols): Low / Out-of-Stock Inventory Alerts */}
        <div className="lg:col-span-5 rounded-xl bg-sushi-card border border-sushi-border overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-sushi-border flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-sushi-text font-mono">
              CẢNH BÁO TỒN KHO CẦN NHẬP
            </h3>
            <Link
              href="/dashboard/inventory"
              className="text-2xs font-mono text-sushi-text-muted hover:text-white flex items-center gap-1 transition-colors"
            >
              <span>Kiểm kho</span>
              <ArrowRight size={11} />
            </Link>
          </div>

          {alerts.length === 0 ? (
            <div className="flex-1 py-10 px-4 flex flex-col items-center justify-center text-center gap-2">
              <CheckCircle size={22} className="text-emerald-400" />
              <div className="text-xs font-medium text-sushi-text">
                Tồn kho nguyên vật liệu ổn định
              </div>
              <div className="text-2xs text-sushi-text-dim max-w-xs">
                Toàn bộ {ingredients.length} mã nguyên liệu đều đang nằm trên
                ngưỡng an toàn tối thiểu.
              </div>
            </div>
          ) : (
            <div className="divide-y divide-sushi-border/60">
              {alerts.slice(0, 6).map((item) => {
                const isOut =
                  item.status === 'OUT_OF_STOCK' || item.currentStock <= 0;
                return (
                  <Link
                    key={item.id}
                    href="/dashboard/inventory"
                    className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-sushi-surface/40 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <WarningCircle
                          size={13}
                          weight="fill"
                          className={
                            isOut
                              ? 'text-rose-400 shrink-0'
                              : 'text-amber-400 shrink-0'
                          }
                        />
                        <span className="text-xs sm:text-sm font-medium text-sushi-text truncate">
                          {item.name}
                        </span>
                      </div>
                      <div className="mt-0.5 text-2xs font-mono text-sushi-text-dim">
                        {item.code} · Định mức tối thiểu: {item.minStock}{' '}
                        {item.unit}
                      </div>
                    </div>

                    <div className="text-right shrink-0 font-mono">
                      <div
                        className={`text-xs font-semibold ${
                          isOut ? 'text-rose-400' : 'text-amber-400'
                        }`}
                      >
                        {item.currentStock} {item.unit}
                      </div>
                      <div className="text-3xs text-sushi-text-dim">
                        {isOut ? t('dashboard.alertOut') : t('dashboard.alertLow')}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 5. Two-Column Catalog Snapshot (Pure Typographic Ledger — No Thumbnails) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Categories */}
        <div className="rounded-xl bg-sushi-card border border-sushi-border overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-sushi-border flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-sushi-text font-mono">
              {t('dashboard.recentCategoriesTitle')}
            </h3>
            <Link
              href="/dashboard/categories"
              className="text-2xs font-mono text-sushi-text-muted hover:text-white flex items-center gap-1 transition-colors"
            >
              <span>{t('dashboard.viewAllCategories')}</span>
              <ArrowRight size={11} />
            </Link>
          </div>

          {categories.length === 0 ? (
            <div className="py-10 text-center text-xs text-sushi-text-dim">
              {t('common.uncategorized')}
            </div>
          ) : (
            <div className="divide-y divide-sushi-border/60">
              {categories.slice(0, 6).map((category, idx) => (
                <div
                  key={category.id}
                  className="px-4 py-2.5 flex items-center justify-between hover:bg-sushi-surface/40 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xs font-mono text-sushi-text-dim w-5 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-xs sm:text-sm font-medium text-sushi-text truncate">
                      {category.name}
                    </span>
                  </div>

                  <span className="text-2xs font-mono text-sushi-text-dim shrink-0">
                    {category._count?.products ?? 0} {t('common.itemsCount')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Products (Clean Typographic Row without Image Thumbnail) */}
        <div className="rounded-xl bg-sushi-card border border-sushi-border overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-sushi-border flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-sushi-text font-mono">
              {t('dashboard.recentProductsTitle')}
            </h3>
            <Link
              href="/dashboard/products"
              className="text-2xs font-mono text-sushi-text-muted hover:text-white flex items-center gap-1 transition-colors"
            >
              <span>{t('dashboard.viewAllProducts')}</span>
              <ArrowRight size={11} />
            </Link>
          </div>

          {products.length === 0 ? (
            <div className="py-10 text-center text-xs text-sushi-text-dim">
              {t('dashboard.noProductsYet')}
            </div>
          ) : (
            <div className="divide-y divide-sushi-border/60">
              {products.slice(0, 6).map((product, idx) => (
                <div
                  key={product.id}
                  className="px-4 py-2.5 flex items-center justify-between hover:bg-sushi-surface/40 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xs font-mono text-sushi-text-dim w-5 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs sm:text-sm font-medium text-sushi-text truncate">
                          {product.name}
                        </span>
                        <span
                          title={product.isActive ? 'Đang mở bán' : 'Tạm ngưng'}
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            product.isActive ? 'bg-emerald-500' : 'bg-zinc-600'
                          }`}
                        />
                      </div>
                      <div className="flex items-center gap-1.5 text-2xs text-sushi-text-dim font-mono">
                        <span>{product.sku}</span>
                        {product.category?.name && (
                          <>
                            <span>·</span>
                            <span className="truncate max-w-[140px]">
                              {product.category.name}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <span className="text-xs font-mono font-semibold text-sushi-text shrink-0 ml-3">
                    {formatCurrency(product.sellingPrice)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
