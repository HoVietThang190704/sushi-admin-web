'use client';

import React from 'react';
import { Form, Input } from '@/components/ui';
import type { FormInstance } from 'antd';
import { Coins, PencilSimple, QrCode } from '@phosphor-icons/react';
import { useFormatCurrency } from '@/lib/hooks/use-format-currency';
import type { SelectedDishItem } from './staff-order-dishes-step';

interface StaffOrderReviewStepProps {
  visible: boolean;
  form: FormInstance;
  customerName?: string;
  customerPhone?: string;
  address?: string;
  selectedWard?: string;
  selectedDistrict?: string;
  selectedBranchName?: string;
  selectedItems: SelectedDishItem[];
  totalQuantity: number;
  itemsSubtotal: number;
  shippingFee: number;
  isCalculatingFee: boolean;
  finalTotal: number;
  selectedPaymentMethod: string;
  onEditStep: (step: number) => void;
}

export function StaffOrderReviewStep({
  visible,
  form,
  customerName,
  customerPhone,
  address,
  selectedWard,
  selectedDistrict,
  selectedBranchName,
  selectedItems,
  totalQuantity,
  itemsSubtotal,
  shippingFee,
  isCalculatingFee,
  finalTotal,
  selectedPaymentMethod,
  onEditStep,
}: StaffOrderReviewStepProps) {
  const { formatCurrency } = useFormatCurrency();

  return (
    <div className={visible ? 'space-y-3.5' : 'hidden'}>
      <div className="rounded-2xl bg-sushi-surface/90 border border-sushi-border divide-y divide-sushi-border/60 overflow-hidden">
        <div className="p-3.5 flex items-start justify-between gap-2.5 text-xs">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-bold text-sm text-sushi-text">
                {customerName || 'Khách hàng'}
              </span>
              <span className="text-sushi-text-dim">·</span>
              <span className="font-mono font-semibold text-sushi-gold">
                {customerPhone}
              </span>
            </div>
            <div className="text-sushi-text-muted leading-relaxed">
              {[address, selectedWard, selectedDistrict]
                .filter(Boolean)
                .join(', ')}
            </div>
            {selectedBranchName && (
              <div className="text-2xs text-sushi-text-dim">
                Chi nhánh:{' '}
                <span className="text-sushi-text-muted">
                  {selectedBranchName}
                </span>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => onEditStep(0)}
            className="px-2.5 py-1 rounded-lg border border-sushi-border bg-sushi-card text-2xs font-medium text-sushi-text-muted hover:text-white inline-flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <PencilSimple size={12} />
            Sửa
          </button>
        </div>

        <div className="p-3.5 space-y-1.5 text-xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-2xs font-semibold uppercase tracking-wider text-sushi-text-dim">
              Thực đơn ({selectedItems.length} món · {totalQuantity} phần)
            </span>
            <button
              type="button"
              onClick={() => onEditStep(1)}
              className="text-2xs text-sushi-gold hover:underline cursor-pointer"
            >
              Sửa món
            </button>
          </div>
          {selectedItems.map((item) => (
            <div
              key={item.productId}
              className="flex items-center justify-between gap-2 text-sushi-text-muted"
            >
              <span className="truncate">
                <strong className="font-mono text-sushi-text">
                  {item.quantity}x
                </strong>{' '}
                {item.productName}
              </span>
              <span className="font-mono text-sushi-text shrink-0">
                {formatCurrency(item.subtotal)}
              </span>
            </div>
          ))}
        </div>

        <div className="p-3.5 bg-sushi-bg/40 space-y-1.5 text-xs">
          <div className="flex justify-between items-center text-sushi-text-muted">
            <span>Tiền món:</span>
            <span className="font-mono">{formatCurrency(itemsSubtotal)}</span>
          </div>
          <div className="flex justify-between items-center text-sushi-text-muted">
            <span>Phí giao hàng:</span>
            <span className="font-mono">
              {isCalculatingFee ? 'Đang tính...' : formatCurrency(shippingFee)}
            </span>
          </div>
          <div className="pt-2 border-t border-sushi-border/60 flex justify-between items-baseline">
            <span className="text-sm font-bold text-sushi-text">
              Tổng thanh toán:
            </span>
            <span className="font-mono font-bold text-base text-sushi-gold">
              {formatCurrency(finalTotal)}
            </span>
          </div>
        </div>
      </div>

      <Form.Item name="paymentMethod" hidden>
        <Input />
      </Form.Item>
      <div>
        <div className="text-xs font-medium text-sushi-text-muted mb-2">
          Phương thức thanh toán
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => form.setFieldValue('paymentMethod', 'CASH')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
              selectedPaymentMethod === 'CASH'
                ? 'border-sushi-gold bg-sushi-gold/10 text-white shadow-sm'
                : 'border-sushi-border bg-sushi-surface text-sushi-text-muted hover:text-white'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                selectedPaymentMethod === 'CASH'
                  ? 'bg-sushi-gold/20 text-sushi-gold'
                  : 'bg-sushi-card text-sushi-text-dim'
              }`}
            >
              <Coins size={18} weight="fill" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold truncate">Tiền mặt</div>
              <div className="text-2xs text-sushi-text-dim truncate">
                Thu COD
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => form.setFieldValue('paymentMethod', 'VIETQR')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
              selectedPaymentMethod === 'VIETQR'
                ? 'border-blue-400 bg-blue-500/10 text-white shadow-sm'
                : 'border-sushi-border bg-sushi-surface text-sushi-text-muted hover:text-white'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                selectedPaymentMethod === 'VIETQR'
                  ? 'bg-blue-500/20 text-blue-400'
                  : 'bg-sushi-card text-sushi-text-dim'
              }`}
            >
              <QrCode size={18} weight="fill" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold truncate">Chuyển khoản</div>
              <div className="text-2xs text-sushi-text-dim truncate">
                Mã VietQR
              </div>
            </div>
          </button>
        </div>
      </div>

      <Form.Item
        name="note"
        label={
          <span className="text-xs font-medium text-sushi-text-muted">
            Ghi chú đơn hàng (không bắt buộc)
          </span>
        }
        className="!mb-0"
      >
        <Input.TextArea
          rows={2}
          placeholder="Ví dụ: Không cay, lấy thêm gừng hồng, giao giờ hành chính..."
          className="rounded-xl !bg-sushi-surface !border-sushi-border text-xs"
        />
      </Form.Item>
    </div>
  );
}
