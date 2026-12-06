'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  ResponsiveModalDrawer,
  SushiModalFooter,
  Form,
  Input,
  InputNumber,
} from '@/components/ui';
import { Category, CreateCategoryInput } from '../types';
import { createCategorySchemaFactory } from '../schemas/catalog.schema';
import { createZodRule } from '@/lib/zod-validator';
import { useTranslation } from '@/lib/i18n';

const CATEGORY_FORM_ID = 'create-category-form';

interface CreateCategoryModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (dto: CreateCategoryInput) => Promise<Category | void>;
  initialData?: Category | null;
  defaultSortOrder?: number;
}

function CategoryFormBody({
  initialData,
  defaultSortOrder,
  onClose,
  onSubmit,
  onSubmittingChange,
}: {
  initialData?: Category | null;
  defaultSortOrder: number;
  onClose: () => void;
  onSubmit: (dto: CreateCategoryInput) => Promise<Category | void>;
  onSubmittingChange: (submitting: boolean) => void;
}) {
  const { t, locale } = useTranslation();
  const [form] = Form.useForm();
  const schema = useMemo(() => createCategorySchemaFactory(t), [t]);

  useEffect(() => {
    const hasErrors = form
      .getFieldsError()
      .some((item) => item.errors.length > 0);
    if (hasErrors) {
      form.validateFields();
    }
  }, [locale, form]);

  const handleSubmit = async (values: unknown) => {
    onSubmittingChange(true);

    const result = schema.safeParse(values);
    if (!result.success) {
      onSubmittingChange(false);
      return;
    }

    try {
      await onSubmit(result.data);
      onClose();
    } catch {
      // Error message is already handled in hook
    } finally {
      onSubmittingChange(false);
    }
  };

  return (
    <Form
      id={CATEGORY_FORM_ID}
      form={form}
      layout="vertical"
      onFinish={handleSubmit}
      initialValues={
        initialData
          ? {
              name: initialData.name,
              sortOrder: initialData.sortOrder ?? 0,
              parentId: initialData.parentId || undefined,
            }
          : {
              sortOrder: defaultSortOrder,
            }
      }
    >
      <Form.Item
        name="name"
        label={t('dashboard.categoryNameLabel')}
        rules={[createZodRule(schema, 'name')]}
      >
        <Input placeholder={t('dashboard.categoryNamePlaceholder')} />
      </Form.Item>

      <Form.Item
        name="sortOrder"
        label={t('dashboard.categorySortOrderLabel')}
        className="mb-0"
        extra={
          <span className="text-2xs text-sushi-text-dim block mt-1">
            {t('dashboard.categorySortOrderHint')}
          </span>
        }
      >
        <InputNumber
          min={0}
          max={999}
          className="w-full rounded-xl"
          placeholder="1"
        />
      </Form.Item>
    </Form>
  );
}

export function CreateCategoryModal({
  open,
  onClose,
  onSubmit,
  initialData,
  defaultSortOrder = 1,
}: CreateCategoryModalProps) {
  const { t } = useTranslation();
  const [submitting, setSubmitting] = useState(false);
  const isEditing = Boolean(initialData);

  return (
    <ResponsiveModalDrawer
      title={
        isEditing
          ? t('dashboard.modalEditCategoryTitle')
          : t('dashboard.modalCreateTitle')
      }
      open={open}
      onClose={onClose}
      destroyOnHidden
      width={480}
      footer={
        <SushiModalFooter
          onCancel={onClose}
          cancelText={t('common.cancel')}
          submitText={
            isEditing ? t('dashboard.saveChanges') : t('common.create')
          }
          submitHtmlType="submit"
          submitForm={CATEGORY_FORM_ID}
          loading={submitting}
        />
      }
    >
      {open && (
        <CategoryFormBody
          key={initialData?.id ?? 'new'}
          initialData={initialData}
          defaultSortOrder={defaultSortOrder}
          onClose={onClose}
          onSubmit={onSubmit}
          onSubmittingChange={setSubmitting}
        />
      )}
    </ResponsiveModalDrawer>
  );
}
