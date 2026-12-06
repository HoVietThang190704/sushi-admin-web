'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  ResponsiveModalDrawer,
  SushiModalFooter,
  Form,
  Input,
  InputNumber,
} from '@/components/ui';
import { CreateIngredientInput } from '../types';
import { createIngredientSchemaFactory } from '../schemas/inventory.schema';
import { createZodRule } from '@/lib/zod-validator';
import { useTranslation } from '@/lib/i18n';

const INGREDIENT_FORM_ID = 'create-ingredient-form';

interface CreateIngredientModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (dto: CreateIngredientInput) => Promise<void>;
}

function IngredientFormBody({
  onClose,
  onSubmit,
  onSubmittingChange,
}: {
  onClose: () => void;
  onSubmit: (dto: CreateIngredientInput) => Promise<void>;
  onSubmittingChange: (submitting: boolean) => void;
}) {
  const { t, locale } = useTranslation();
  const [form] = Form.useForm<CreateIngredientInput>();
  const schema = useMemo(() => createIngredientSchemaFactory(t), [t]);

  useEffect(() => {
    const hasErrors = form
      .getFieldsError()
      .some((item) => item.errors.length > 0);
    if (hasErrors) {
      form.validateFields();
    }
  }, [locale, form]);

  const handleSubmit = async (values: CreateIngredientInput) => {
    try {
      onSubmittingChange(true);
      const result = schema.safeParse(values);
      if (!result.success) {
        onSubmittingChange(false);
        return;
      }
      await onSubmit({
        ...result.data,
        costPrice: Number(result.data.costPrice || 0),
        minStock: Number(result.data.minStock || 0),
        initialStock: result.data.initialStock
          ? Number(result.data.initialStock)
          : undefined,
      });
      onClose();
    } catch {
      // Error is handled in mutation hook
    } finally {
      onSubmittingChange(false);
    }
  };

  return (
    <Form
      id={INGREDIENT_FORM_ID}
      form={form}
      layout="vertical"
      onFinish={handleSubmit}
      initialValues={{ costPrice: 0, minStock: 5, initialStock: 0 }}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Form.Item
          name="code"
          label={t('dashboard.ingredientCode')}
          rules={[createZodRule(schema, 'code')]}
        >
          <Input placeholder="Ví dụ: NL-CA-HOI" className="uppercase font-mono" />
        </Form.Item>

        <Form.Item
          name="unit"
          label={t('dashboard.ingredientUnit')}
          rules={[createZodRule(schema, 'unit')]}
        >
          <Input placeholder="kg, gam, lít, gói, hộp..." />
        </Form.Item>
      </div>

      <Form.Item
        name="name"
        label={t('dashboard.ingredientName')}
        rules={[createZodRule(schema, 'name')]}
      >
        <Input placeholder="Ví dụ: Cá hồi Na Uy phi lê tươi" />
      </Form.Item>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Form.Item
          name="costPrice"
          label={t('dashboard.costPrice')}
          rules={[createZodRule(schema, 'costPrice')]}
          className="mb-0"
        >
          <InputNumber
            style={{ width: '100%' }}
            min={0}
            step={1000}
            placeholder="0"
            formatter={(value) =>
              `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
            }
          />
        </Form.Item>

        <Form.Item
          name="minStock"
          label={t('dashboard.minStock')}
          rules={[createZodRule(schema, 'minStock')]}
          className="mb-0"
        >
          <InputNumber
            style={{ width: '100%' }}
            min={0}
            step={1}
            placeholder="5"
          />
        </Form.Item>

        <Form.Item
          name="initialStock"
          label={t('dashboard.initialStock')}
          rules={[createZodRule(schema, 'initialStock')]}
          className="mb-0"
        >
          <InputNumber
            style={{ width: '100%' }}
            min={0}
            step={1}
            placeholder="0"
          />
        </Form.Item>
      </div>
    </Form>
  );
}

export function CreateIngredientModal({
  open,
  onClose,
  onSubmit,
}: CreateIngredientModalProps) {
  const { t } = useTranslation();
  const [submitting, setSubmitting] = useState(false);

  return (
    <ResponsiveModalDrawer
      title={t('dashboard.modalCreateIngredientTitle')}
      open={open}
      onClose={onClose}
      destroyOnHidden
      width={520}
      footer={
        <SushiModalFooter
          onCancel={onClose}
          cancelText={t('common.cancel')}
          submitText={t('common.create')}
          submitHtmlType="submit"
          submitForm={INGREDIENT_FORM_ID}
          loading={submitting}
        />
      }
    >
      {open && (
        <IngredientFormBody
          onClose={onClose}
          onSubmit={onSubmit}
          onSubmittingChange={setSubmitting}
        />
      )}
    </ResponsiveModalDrawer>
  );
}
