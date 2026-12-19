'use client';

import React from 'react';
import { Select } from '@/components/ui';
import { ForkKnife, Minus, Plus, Trash } from '@phosphor-icons/react';
import { useFormatCurrency } from '@/lib/hooks/use-format-currency';

export interface SelectedDishItem {
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

interface ActiveProductOption {
  id: string;
  name: string;
  sellingPrice: number | string;
}

interface StaffOrderDishesStepProps {
  visible: boolean;
  activeProducts: ActiveProductOption[];
  isLoadingProducts: boolean;
  selectedDishToAdd: string | null;
  onSelectDishToAdd: (val: string) => void;
  selectedItems: SelectedDishItem[];
  onQuantityStep: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  totalQuantity: number;
  itemsSubtotal: number;
}

export function StaffOrderDishesStep({
  visible,
  activeProducts,
  isLoadingProducts,
  selectedDishToAdd,
  onSelectDishToAdd,
  selectedItems,
  onQuantityStep,
  onRemoveItem,
  totalQuantity,
  itemsSubtotal,
}: StaffOrderDishesStepProps) {
  const { formatCurrency } = useFormatCurrency();

  return (
    <div className={visible ? 'space-y-3' : 'hidden'}>
      <div className="flex items-center gap-2">
        <Select
          placeholder="Tìm món ăn để thêm vào đơn..."
          options={activeProducts.map((p) => ({
            label: `${p.name} — ${formatCurrency(Number(p.sellingPrice))}`,
            value: p.id,
          }))}
          value={selectedDishToAdd}
          onChange={(val) => {
            if (val) onSelectDishToAdd(val);
          }}
          showSearch
          filterOption={(input, option) =>
            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
          }
          className="flex-1 min-w-0 h-10"
          loading={isLoadingProducts}
        />
      </div>

      {selectedItems.length === 0 ? (
        <div className="text-center py-10 text-sushi-text-dim text-xs border border-dashed border-sushi-border rounded-2xl bg-sushi-surface/40 px-4">
          <ForkKnife
            size={24}
            className="mx-auto mb-2 text-sushi-text-dim/70"
          />
          Chưa có món nào trong giỏ. Chọn món ở ô tìm kiếm phía trên để tự động
          thêm vào đơn.
        </div>
      ) : (
        <div className="space-y-2 max-h-[45vh] overflow-y-auto pr-0.5">
          {selectedItems.map((record) => (
            <div
              key={record.productId}
              className="p-3 rounded-xl bg-sushi-surface border border-sushi-border/80 flex items-center justify-between gap-3"
            >
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-xs sm:text-sm text-sushi-text truncate">
                  {record.productName}
                </div>
                <div className="text-xs font-mono text-sushi-text-dim mt-0.5 flex items-center gap-1.5">
                  <span>{formatCurrency(record.unitPrice)}</span>
                  <span>→</span>
                  <span className="text-sushi-gold font-semibold">
                    {formatCurrency(record.subtotal)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <div className="inline-flex items-center rounded-lg bg-sushi-card border border-sushi-border p-0.5">
                  <button
                    type="button"
                    onClick={() => onQuantityStep(record.productId, -1)}
                    className="w-7 h-7 rounded-md flex items-center justify-center text-sushi-text-muted hover:text-white hover:bg-sushi-surface transition-colors cursor-pointer"
                    aria-label="Giảm số lượng"
                  >
                    <Minus size={13} weight="bold" />
                  </button>
                  <span className="w-7 text-center font-mono text-xs font-bold text-sushi-text">
                    {record.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onQuantityStep(record.productId, 1)}
                    className="w-7 h-7 rounded-md flex items-center justify-center text-sushi-text-muted hover:text-white hover:bg-sushi-surface transition-colors cursor-pointer"
                    aria-label="Tăng số lượng"
                  >
                    <Plus size={13} weight="bold" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onRemoveItem(record.productId)}
                  aria-label="Xóa món"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-sushi-text-dim hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  <Trash size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="p-3 rounded-xl bg-sushi-surface/80 border border-sushi-border/80 flex items-center justify-between text-xs">
        <span className="text-sushi-text-muted">
          Đã chọn{' '}
          <strong className="text-sushi-text">{selectedItems.length}</strong>{' '}
          món ({totalQuantity} phần)
        </span>
        <span className="font-mono font-bold text-sm text-sushi-gold">
          {formatCurrency(itemsSubtotal)}
        </span>
      </div>
    </div>
  );
}
