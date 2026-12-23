'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Form, App, ResponsiveModalDrawer } from '@/components/ui';
import {
  MapPin,
  ForkKnife,
  Receipt,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
} from '@phosphor-icons/react';
import { useCreateStaffOrder } from '../hooks/use-orders';
import { useProducts } from '@/features/catalog/hooks/use-products';
import {
  fetchShippingLocations,
  fetchBranches,
  calculateShippingFee,
} from '@/features/shipping/api/shipping.api';
import { useFormatCurrency } from '@/lib/hooks/use-format-currency';
import { StaffOrderCustomerStep } from './staff-order-customer-step';
import {
  StaffOrderDishesStep,
  type SelectedDishItem,
} from './staff-order-dishes-step';
import { StaffOrderReviewStep } from './staff-order-review-step';

interface CreateStaffOrderModalProps {
  open: boolean;
  onCancel: () => void;
  onSuccess?: () => void;
}

const STEP_ITEMS = [
  { key: 0, label: 'Giao hàng', icon: MapPin },
  { key: 1, label: 'Chọn món', icon: ForkKnife },
  { key: 2, label: 'Xác nhận', icon: Receipt },
] as const;

function StaffOrderForm({
  onCancel,
  onSuccess,
}: {
  onCancel: () => void;
  onSuccess?: () => void;
}) {
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const { formatCurrency } = useFormatCurrency();
  const createStaffOrderMutation = useCreateStaffOrder();

  const [currentStep, setCurrentStep] = useState<number>(0);

  const { data: allProducts = [], isLoading: isLoadingProducts } = useProducts();
  const [locations, setLocations] = useState<
    Array<{
      district: string;
      ward: string;
      wardCode?: string;
      formerWards?: string;
      isSupported: boolean;
    }>
  >([]);
  const [branches, setBranches] = useState<
    Array<{ id: string; code: string; name: string; address: string }>
  >([]);

  // Selected items state
  const [selectedItems, setSelectedItems] = useState<SelectedDishItem[]>([]);
  const [selectedDishToAdd, setSelectedDishToAdd] = useState<string | null>(null);

  // Raw calculated shipping fee
  const [fetchedShippingFee, setFetchedShippingFee] = useState<number>(0);
  const [isCalculatingFee, setIsCalculatingFee] = useState<boolean>(false);

  // Active products only
  const activeProducts = useMemo(
    () => allProducts.filter((p) => p.isActive),
    [allProducts],
  );

  // Load locations and branches on mount
  useEffect(() => {
    let active = true;
    fetchShippingLocations().then((locs) => {
      if (active) setLocations(locs || []);
    });
    fetchBranches().then((brs) => {
      if (active) setBranches(brs || []);
    });
    return () => {
      active = false;
    };
  }, []);

  // Derived districts list
  const districtOptions = useMemo(() => {
    const set = new Set<string>();
    locations.forEach((l) => {
      if (l.district) set.add(l.district);
    });
    return Array.from(set).map((d) => ({ label: d, value: d }));
  }, [locations]);

  // Watch form fields for live summary & shipping calculation
  const customerName = Form.useWatch('customerName', form);
  const customerPhone = Form.useWatch('customerPhone', form);
  const address = Form.useWatch('address', form);
  const selectedDistrict = Form.useWatch('district', form);
  const selectedWard = Form.useWatch('ward', form);
  const selectedBranchId = Form.useWatch('branchId', form);
  const selectedPaymentMethod = Form.useWatch('paymentMethod', form) || 'CASH';

  const selectedBranchName = useMemo(() => {
    if (!selectedBranchId) return '';
    return branches.find((b) => b.id === selectedBranchId)?.name || '';
  }, [branches, selectedBranchId]);

  // Derived wards list based on selected district
  const wardOptions = useMemo(() => {
    if (!selectedDistrict) return [];
    return locations
      .filter((l) => l.district === selectedDistrict)
      .map((l) => ({
        label: `${l.ward} ${l.isSupported ? '' : '(Chưa hỗ trợ)'}`,
        value: l.ward,
        disabled: !l.isSupported,
      }));
  }, [locations, selectedDistrict]);

  // Shipping fee is 0 if no ward is selected
  const shippingFee = selectedWard ? fetchedShippingFee : 0;

  // Re-calculate shipping fee when Ward or Branch changes
  useEffect(() => {
    if (!selectedWard) return;

    let isMounted = true;
    async function updateFee() {
      setIsCalculatingFee(true);
      try {
        const res = await calculateShippingFee({
          district: selectedDistrict,
          ward: selectedWard,
          branchId: selectedBranchId,
        });
        if (isMounted) {
          setFetchedShippingFee(res.fee || 0);
          if (res.branch?.id && !selectedBranchId) {
            form.setFieldValue('branchId', res.branch.id);
          }
        }
      } catch (err) {
        console.error('Calculate shipping fee error:', err);
      } finally {
        if (isMounted) setIsCalculatingFee(false);
      }
    }

    updateFee();
    return () => {
      isMounted = false;
    };
  }, [selectedDistrict, selectedWard, selectedBranchId, form]);

  // Add dish to order
  const handleAddDish = (productIdOverride?: string) => {
    const targetId = productIdOverride ?? selectedDishToAdd;
    if (!targetId) return;
    const product = activeProducts.find((p) => p.id === targetId);
    if (!product) return;

    const existingIndex = selectedItems.findIndex(
      (item) => item.productId === product.id,
    );

    if (existingIndex >= 0) {
      const copy = [...selectedItems];
      copy[existingIndex].quantity += 1;
      copy[existingIndex].subtotal =
        copy[existingIndex].quantity * copy[existingIndex].unitPrice;
      setSelectedItems(copy);
    } else {
      setSelectedItems([
        ...selectedItems,
        {
          productId: product.id,
          productName: product.name,
          unitPrice: Number(product.sellingPrice),
          quantity: 1,
          subtotal: Number(product.sellingPrice),
        },
      ]);
    }

    setSelectedDishToAdd(null);
  };

  const handleQuantityStep = (productId: string, delta: number) => {
    setSelectedItems((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId) return item;
          const nextQty = item.quantity + delta;
          if (nextQty <= 0) return null;
          return {
            ...item,
            quantity: nextQty,
            subtotal: nextQty * item.unitPrice,
          };
        })
        .filter((item): item is SelectedDishItem => item !== null),
    );
  };

  const handleRemoveItem = (productId: string) => {
    setSelectedItems((prev) => prev.filter((item) => item.productId !== productId));
  };

  // Subtotal and total calculation
  const itemsSubtotal = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.subtotal, 0),
    [selectedItems],
  );

  const totalQuantity = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.quantity, 0),
    [selectedItems],
  );

  const finalTotal = itemsSubtotal + shippingFee;

  // Validate current step before moving forward
  const handleNextStep = async () => {
    if (currentStep === 0) {
      try {
        await form.validateFields([
          'customerName',
          'customerPhone',
          'district',
          'ward',
          'address',
          'branchId',
        ]);
        setCurrentStep(1);
      } catch {
        // Antd Form highlights invalid fields
      }
      return;
    }

    if (currentStep === 1) {
      if (selectedItems.length === 0) {
        message.warning('Vui lòng chọn ít nhất 1 món ăn để tiếp tục!');
        return;
      }
      setCurrentStep(2);
    }
  };

  const handleStepClick = async (targetStep: number) => {
    if (targetStep === currentStep) return;
    if (targetStep < currentStep) {
      setCurrentStep(targetStep);
      return;
    }
    if (targetStep === 1) {
      await handleNextStep();
      return;
    }
    if (targetStep === 2) {
      try {
        await form.validateFields([
          'customerName',
          'customerPhone',
          'district',
          'ward',
          'address',
          'branchId',
        ]);
        if (selectedItems.length === 0) {
          setCurrentStep(1);
          message.warning('Vui lòng chọn ít nhất 1 món ăn trước khi xác nhận!');
          return;
        }
        setCurrentStep(2);
      } catch {
        setCurrentStep(0);
      }
    }
  };

  // Handle submit
  const handleSubmit = async (values: {
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    address: string;
    district: string;
    ward: string;
    branchId: string;
    paymentMethod: string;
    note?: string;
  }) => {
    if (selectedItems.length === 0) {
      message.error('Vui lòng chọn ít nhất 1 món ăn vào đơn hàng!');
      setCurrentStep(1);
      return;
    }

    try {
      await createStaffOrderMutation.mutateAsync({
        customerName: values.customerName.trim(),
        customerPhone: values.customerPhone.trim(),
        customerEmail: values.customerEmail?.trim() || undefined,
        address: values.address.trim(),
        province: 'TP. Hồ Chí Minh',
        district: values.district,
        ward: values.ward,
        branchId: values.branchId,
        paymentMethod: values.paymentMethod || 'CASH',
        note: values.note?.trim() || undefined,
        items: selectedItems.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      });

      message.success('Tạo đơn hàng qua điện thoại thành công!');
      onCancel();
      if (onSuccess) onSuccess();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Tạo đơn hàng thất bại';
      message.error(msg);
    }
  };

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleSubmit}
      initialValues={{
        paymentMethod: 'CASH',
      }}
      requiredMark={false}
      className="space-y-4"
    >
      {/* =====================================================================
          THANH TIẾN TRÌNH SEGMENTED 3 BƯỚC (ĐỒNG BỘ TÔNG TỐI SANG TRỌNG)
         ===================================================================== */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-admin-bg/90 border border-admin-border/80">
        {STEP_ITEMS.map((step) => {
          const IconComponent = step.icon;
          const isActive = currentStep === step.key;
          const isCompleted = currentStep > step.key;

          return (
            <button
              key={step.key}
              type="button"
              onClick={() => void handleStepClick(step.key)}
              className={`flex items-center justify-center gap-1.5 h-9 px-2 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer ${isActive
                  ? 'bg-admin-card text-white border border-admin-border shadow-sm'
                  : isCompleted
                    ? 'text-admin-text-muted hover:text-white'
                    : 'text-admin-text-dim hover:text-admin-text-muted'
                }`}
            >
              {isCompleted ? (
                <CheckCircle
                  size={15}
                  weight="fill"
                  className="text-admin-gold shrink-0"
                />
              ) : (
                <IconComponent
                  size={15}
                  weight={isActive ? 'fill' : 'regular'}
                  className={isActive ? 'text-admin-primary shrink-0' : 'shrink-0'}
                />
              )}
              <span className="truncate">
                {step.key + 1}. {step.label}
              </span>
            </button>
          );
        })}
      </div>

      <StaffOrderCustomerStep
        visible={currentStep === 0}
        form={form}
        districtOptions={districtOptions}
        wardOptions={wardOptions}
        selectedDistrict={selectedDistrict}
        selectedWard={selectedWard}
        branches={branches}
        shippingFee={shippingFee}
        isCalculatingFee={isCalculatingFee}
      />

      <StaffOrderDishesStep
        visible={currentStep === 1}
        activeProducts={activeProducts}
        isLoadingProducts={isLoadingProducts}
        selectedDishToAdd={selectedDishToAdd}
        onSelectDishToAdd={(val) => {
          setSelectedDishToAdd(val);
          handleAddDish(val);
        }}
        selectedItems={selectedItems}
        onQuantityStep={handleQuantityStep}
        onRemoveItem={handleRemoveItem}
        totalQuantity={totalQuantity}
        itemsSubtotal={itemsSubtotal}
      />

      <StaffOrderReviewStep
        visible={currentStep === 2}
        form={form}
        customerName={customerName}
        customerPhone={customerPhone}
        address={address}
        selectedWard={selectedWard}
        selectedDistrict={selectedDistrict}
        selectedBranchName={selectedBranchName}
        selectedItems={selectedItems}
        totalQuantity={totalQuantity}
        itemsSubtotal={itemsSubtotal}
        shippingFee={shippingFee}
        isCalculatingFee={isCalculatingFee}
        finalTotal={finalTotal}
        selectedPaymentMethod={selectedPaymentMethod}
        onEditStep={setCurrentStep}
      />

      {/* =====================================================================
          THANH NÚT ĐIỀU HƯỚNG DƯỚI ĐÁY (DÀN ĐỀU CÂN ĐỐI, KHÔNG LỆCH VIỀN)
         ===================================================================== */}
      <div className="flex items-center gap-2.5 pt-3 border-t border-admin-border/70">
        {currentStep === 0 ? (
          <button
            type="button"
            onClick={onCancel}
            className="h-11 px-4 rounded-xl border border-admin-border bg-admin-surface text-admin-text-muted hover:text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer shrink-0"
          >
            Hủy bỏ
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCurrentStep((prev) => Math.max(0, prev - 1))}
            className="h-11 px-4 rounded-xl border border-admin-border bg-admin-surface text-admin-text-muted hover:text-white text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft size={15} />
            <span>Quay lại</span>
          </button>
        )}

        {currentStep < 2 ? (
          <button
            type="button"
            onClick={() => void handleNextStep()}
            className="flex-1 h-11 px-5 rounded-xl bg-gradient-to-r from-admin-primary to-[#b91c1c] hover:brightness-110 active:scale-[0.99] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 shadow-md transition-all cursor-pointer"
          >
            <span>
              {currentStep === 0
                ? 'Tiếp tục: Chọn món'
                : `Tiếp tục: Xác nhận (${selectedItems.length} món)`}
            </span>
            <ArrowRight size={16} weight="bold" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={selectedItems.length === 0 || createStaffOrderMutation.isPending}
            className="flex-1 h-11 px-5 rounded-xl bg-gradient-to-r from-admin-primary to-[#b91c1c] hover:brightness-110 active:scale-[0.99] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 shadow-md transition-all cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
          >
            <span>
              {createStaffOrderMutation.isPending
                ? 'Đang tạo đơn...'
                : `Hoàn tất tạo đơn · ${formatCurrency(finalTotal)}`}
            </span>
          </button>
        )}
      </div>
    </Form>
  );
}

export function CreateStaffOrderModal({
  open,
  onCancel,
  onSuccess,
}: CreateStaffOrderModalProps) {
  return (
    <ResponsiveModalDrawer
      open={open}
      onClose={onCancel}
      width={680}
      maxHeight="92vh"
      destroyOnHidden
      title={
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-admin-primary/15 border border-admin-primary/30 text-admin-primary flex items-center justify-center shrink-0">
            <Receipt size={16} weight="fill" />
          </div>
          <span className="truncate sm:hidden">Tạo Đơn Qua Điện Thoại</span>
          <span className="hidden sm:inline truncate">
            Tạo Đơn Hàng Giao Tận Nơi Qua Điện Thoại
          </span>
        </div>
      }
    >
      {open && <StaffOrderForm onCancel={onCancel} onSuccess={onSuccess} />}
    </ResponsiveModalDrawer>
  );
}
