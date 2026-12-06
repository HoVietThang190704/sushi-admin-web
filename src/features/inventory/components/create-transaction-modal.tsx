'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  ResponsiveModalDrawer,
  SushiModalFooter,
  Form,
  Input,
  InputNumber,
  Select,
  Radio,
} from '@/components/ui';
import { Ingredient, CreateTransactionInput, TransactionType } from '../types';
import { useWarehouses } from '../hooks/use-inventory';
import { createTransactionSchemaFactory } from '../schemas/inventory.schema';
import { createZodRule } from '@/lib/zod-validator';
import { useTranslation } from '@/lib/i18n';

const TRANSACTION_FORM_ID = 'create-transaction-form';

interface CreateTransactionModalProps {
  open: boolean;
  defaultType?: TransactionType;
  selectedIngredient?: Ingredient | null;
  ingredients: Ingredient[];
  onClose: () => void;
  onSubmit: (dto: CreateTransactionInput) => Promise<void>;
}

function TransactionFormBody({
  defaultType,
  selectedIngredient,
  ingredients,
  onClose,
  onSubmit,
  onTypeChange,
  onSubmittingChange,
}: {
  defaultType: TransactionType;
  selectedIngredient?: Ingredient | null;
  ingredients: Ingredient[];
  onClose: () => void;
  onSubmit: (dto: CreateTransactionInput) => Promise<void>;
  onTypeChange: (nextType: TransactionType) => void;
  onSubmittingChange: (submitting: boolean) => void;
}) {
  const { t, locale } = useTranslation();
  const { data: warehouses = [] } = useWarehouses();
  const [form] = Form.useForm<CreateTransactionInput>();
  const schema = useMemo(() => createTransactionSchemaFactory(t), [t]);

  useEffect(() => {
    const hasErrors = form
      .getFieldsError()
      .some((item) => item.errors.length > 0);
    if (hasErrors) {
      form.validateFields();
    }
  }, [locale, form]);

  const watchedType = Form.useWatch('type', form);
  const transactionType = watchedType || defaultType;
  const watchedIngredientId = Form.useWatch('ingredientId', form);

  const currentIngredient = useMemo(() => {
    const id = watchedIngredientId || selectedIngredient?.id;
    return (
      ingredients.find((item) => item.id === id) || selectedIngredient || null
    );
  }, [watchedIngredientId, selectedIngredient, ingredients]);

  const handleSubmit = async (values: CreateTransactionInput) => {
    try {
      onSubmittingChange(true);
      const result = schema.safeParse({
        ...values,
        type: transactionType,
      });
      if (!result.success) {
        onSubmittingChange(false);
        return;
      }
      await onSubmit({
        ...result.data,
        type: transactionType,
        quantity: Number(result.data.quantity),
        unitPrice:
          result.data.unitPrice !== undefined
            ? Number(result.data.unitPrice)
            : undefined,
      });
      onClose();
    } catch {
      // Error is handled in mutation hook
    } finally {
      onSubmittingChange(false);
    }
  };

  const reasonOptions = useMemo(() => {
    if (transactionType === 'IN') {
      return [
        { value: 'PURCHASE', label: t('dashboard.reasonPurchase') },
        { value: 'INITIAL_STOCK', label: t('dashboard.reasonInitialStock') },
        { value: 'ADJUSTMENT', label: t('dashboard.reasonAdjustment') },
      ];
    }
    return [
      { value: 'KITCHEN_USAGE', label: t('dashboard.reasonKitchenUsage') },
      { value: 'DISCARD_WASTE', label: t('dashboard.reasonDiscardWaste') },
      { value: 'ADJUSTMENT', label: t('dashboard.reasonAdjustment') },
    ];
  }, [transactionType, t]);

  return (
    <Form
      id={TRANSACTION_FORM_ID}
      form={form}
      layout="vertical"
      onFinish={handleSubmit}
      initialValues={{
        type: defaultType,
        ingredientId: selectedIngredient?.id,
        warehouseId: warehouses[0]?.id,
        reason: defaultType === 'IN' ? 'PURCHASE' : 'KITCHEN_USAGE',
        unitPrice: selectedIngredient?.costPrice || 0,
        quantity: 1,
      }}
    >
      <Form.Item name="type" label={t('dashboard.transactionType')}>
        <Radio.Group
          onChange={(e) => {
            const newType = e.target.value as TransactionType;
            onTypeChange(newType);
            form.setFieldValue(
              'reason',
              newType === 'IN' ? 'PURCHASE' : 'KITCHEN_USAGE',
            );
          }}
          buttonStyle="solid"
          className="w-full"
        >
          <Radio.Button value="IN" className="w-1/2 text-center">
            {t('dashboard.stockIn')} (+ IN)
          </Radio.Button>
          <Radio.Button value="OUT" className="w-1/2 text-center">
            {t('dashboard.stockOut')} (- OUT)
          </Radio.Button>
        </Radio.Group>
      </Form.Item>

      <Form.Item
        name="ingredientId"
        label={t('dashboard.selectIngredient')}
        rules={[createZodRule(schema, 'ingredientId')]}
      >
        <Select
          showSearch
          placeholder={t('dashboard.selectIngredientPlaceholder')}
          optionFilterProp="label"
          options={ingredients.map((item) => ({
            value: item.id,
            label: `${item.name} (${item.code}) - Tồn: ${item.currentStock} ${item.unit}`,
          }))}
          onChange={(id) => {
            const matched = ingredients.find((i) => i.id === id);
            if (matched && transactionType === 'IN') {
              form.setFieldValue('unitPrice', matched.costPrice);
            }
          }}
        />
      </Form.Item>

      {warehouses.length > 0 && (
        <Form.Item
          name="warehouseId"
          label={t('warehouseView.selectWarehouse')}
          rules={[createZodRule(schema, 'warehouseId')]}
        >
          <Select
            placeholder={t('warehouseView.selectWarehouse')}
            options={warehouses.map((w) => ({
              value: w.id,
              label: `${w.name} (${w.code})`,
            }))}
          />
        </Form.Item>
      )}

      {transactionType === 'OUT' && currentIngredient && (
        <div className="mb-4 p-3 rounded-xl bg-sushi-surface/80 border border-sushi-border flex items-center justify-between text-xs font-mono">
          <span className="text-sushi-text-muted">
            {t('warehouseView.currentStockLabel')}
          </span>
          <span
            className={`font-bold ${
              currentIngredient.currentStock <= 0
                ? 'text-red-400'
                : 'text-emerald-400'
            }`}
          >
            {currentIngredient.currentStock} {currentIngredient.unit}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Form.Item
          name="quantity"
          label={`${t('dashboard.quantity')} (${currentIngredient?.unit || 'ĐVT'})`}
          rules={[createZodRule(schema, 'quantity')]}
        >
          <InputNumber
            style={{ width: '100%' }}
            min={0.001}
            step={0.5}
            placeholder="1"
          />
        </Form.Item>

        {transactionType === 'IN' ? (
          <Form.Item
            name="unitPrice"
            label={t('dashboard.unitPrice')}
            rules={[createZodRule(schema, 'unitPrice')]}
          >
            <InputNumber
              style={{ width: '100%' }}
              min={0}
              step={1000}
              placeholder="0"
              formatter={(val) =>
                `${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
              }
            />
          </Form.Item>
        ) : (
          <Form.Item
            name="reason"
            label={t('dashboard.reason')}
            rules={[createZodRule(schema, 'reason')]}
          >
            <Select options={reasonOptions} />
          </Form.Item>
        )}
      </div>

      {transactionType === 'IN' && (
        <Form.Item
          name="reason"
          label={t('dashboard.reason')}
          rules={[createZodRule(schema, 'reason')]}
        >
          <Select options={reasonOptions} />
        </Form.Item>
      )}

      <Form.Item name="note" label={t('dashboard.note')} className="mb-0">
        <Input.TextArea
          rows={2}
          placeholder="Nhập thông tin nhà cung cấp hoặc lý do xuất/nhập cụ thể..."
        />
      </Form.Item>
    </Form>
  );
}

export function CreateTransactionModal({
  open,
  defaultType = 'IN',
  selectedIngredient,
  ingredients,
  onClose,
  onSubmit,
}: CreateTransactionModalProps) {
  const { t } = useTranslation();
  const [submitting, setSubmitting] = useState(false);
  const [activeType, setActiveType] = useState<TransactionType>(defaultType);

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActiveType(defaultType);
    }
  }, [open, defaultType]);

  return (
    <ResponsiveModalDrawer
      title={
        activeType === 'IN'
          ? t('dashboard.modalStockInTitle')
          : t('dashboard.modalStockOutTitle')
      }
      open={open}
      onClose={onClose}
      destroyOnHidden
      width={520}
      footer={
        <SushiModalFooter
          onCancel={onClose}
          cancelText={t('common.cancel')}
          submitText={
            activeType === 'IN'
              ? t('dashboard.stockIn')
              : t('dashboard.stockOut')
          }
          submitHtmlType="submit"
          submitForm={TRANSACTION_FORM_ID}
          loading={submitting}
          submitClassName={
            activeType === 'OUT' ? '!bg-amber-600 !border-amber-600' : ''
          }
        />
      }
    >
      {open && (
        <TransactionFormBody
          key={`${defaultType}-${selectedIngredient?.id ?? 'none'}`}
          defaultType={defaultType}
          selectedIngredient={selectedIngredient}
          ingredients={ingredients}
          onClose={onClose}
          onSubmit={onSubmit}
          onTypeChange={setActiveType}
          onSubmittingChange={setSubmitting}
        />
      )}
    </ResponsiveModalDrawer>
  );
}
