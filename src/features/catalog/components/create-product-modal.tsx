'use client';

import { useState, useRef, useMemo, useEffect } from 'react';
import {
  ResponsiveModalDrawer,
  SushiModalFooter,
  CdnImageUploadCard,
  Form,
  Input,
  InputNumber,
  Select,
  Switch,
  message,
} from '@/components/ui';
import { Product, CreateProductInput } from '../types';
import { createProductSchemaFactory } from '../schemas/catalog.schema';
import { catalogApi } from '../api/catalog.api';
import { createZodRule } from '@/lib/zod-validator';
import { useTranslation } from '@/lib/i18n';
import { useCategoryOptions } from '../hooks/use-categories';

const PRODUCT_FORM_ID = 'create-product-form';

interface CreateProductModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (dto: CreateProductInput) => Promise<unknown>;
  initialData?: Product | null;
}

function ProductFormBody({
  initialData,
  onClose,
  onSubmit,
  onSubmittingChange,
}: {
  initialData?: Product | null;
  onClose: () => void;
  onSubmit: (dto: CreateProductInput) => Promise<unknown>;
  onSubmittingChange: (submitting: boolean) => void;
}) {
  const { t, locale } = useTranslation();
  const [form] = Form.useForm();
  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string>(initialData?.imageUrl || '');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { options: categoryOptions } = useCategoryOptions();
  const isEditing = Boolean(initialData);

  const schema = useMemo(() => createProductSchemaFactory(t), [t]);

  useEffect(() => {
    const hasErrors = form
      .getFieldsError()
      .some((item) => item.errors.length > 0);
    if (hasErrors) {
      form.validateFields();
    }
  }, [locale, form]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      message.error('Vui lòng chọn file hình ảnh (PNG, JPG, WEBP)');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      message.error('Kích thước ảnh tối đa là 5MB');
      return;
    }

    try {
      setUploading(true);
      const result = await catalogApi.uploadImage(file);
      setImageUrl(result.url);
      form.setFieldValue('imageUrl', result.url);
      message.success(t('dashboard.uploadSuccess'));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Tải ảnh lên thất bại';
      message.error(msg);
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveImage = () => {
    setImageUrl('');
    form.setFieldValue('imageUrl', '');
  };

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
      // Error message is handled in mutation hook
    } finally {
      onSubmittingChange(false);
    }
  };

  return (
    <Form
      id={PRODUCT_FORM_ID}
      form={form}
      layout="vertical"
      onFinish={handleSubmit}
      initialValues={
        initialData
          ? {
              type: 'SINGLE',
              name: initialData.name,
              sku: initialData.sku,
              barcode: initialData.barcode || undefined,
              categoryId: initialData.categoryId || undefined,
              sellingPrice: Number(initialData.sellingPrice),
              imageUrl: initialData.imageUrl || '',
              description: initialData.description || '',
              accompaniments:
                initialData.accompaniments !== undefined &&
                initialData.accompaniments !== null
                  ? initialData.accompaniments
                  : '',
              isActive: initialData.isActive,
            }
          : {
              type: 'SINGLE',
              sellingPrice: 50000,
              isActive: true,
              accompaniments: t('dashboard.presetSushiVal'),
            }
      }
    >
      <Form.Item
        name="name"
        label={t('dashboard.productNameLabel')}
        rules={[createZodRule(schema, 'name')]}
      >
        <Input placeholder={t('dashboard.productNamePlaceholder')} />
      </Form.Item>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Form.Item
          name="sku"
          label={t('dashboard.productSkuLabel')}
          rules={[createZodRule(schema, 'sku')]}
        >
          <Input placeholder={t('dashboard.productSkuPlaceholder')} />
        </Form.Item>

        <Form.Item
          name="categoryId"
          label={t('dashboard.productCategoryLabel')}
        >
          <Select
            placeholder={t('dashboard.productCategoryPlaceholder')}
            allowClear
            options={categoryOptions}
          />
        </Form.Item>
      </div>

      <Form.Item
        name="sellingPrice"
        label={t('dashboard.productPriceLabel')}
        rules={[createZodRule(schema, 'sellingPrice')]}
      >
        <InputNumber<number>
          style={{ width: '100%' }}
          min={1000}
          step={5000}
          formatter={(value) =>
            value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : ''
          }
          parser={(value) => (value ? Number(value.replace(/,/g, '')) : 0)}
          placeholder="120,000"
        />
      </Form.Item>

      <Form.Item
        name="accompaniments"
        label={t('dashboard.productAccompanimentsLabel')}
      >
        <Input
          placeholder={t('dashboard.productAccompanimentsPlaceholder')}
          allowClear
        />
      </Form.Item>
      <div className="-mt-3 mb-4 space-y-1.5">
        <span className="text-2xs text-sushi-text-dim block">
          {t('dashboard.productAccompanimentsHint')}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {[
            {
              label: t('dashboard.presetSushi'),
              value: t('dashboard.presetSushiVal'),
            },
            {
              label: t('dashboard.presetRamen'),
              value: t('dashboard.presetRamenVal'),
            },
            {
              label: t('dashboard.presetGrilled'),
              value: t('dashboard.presetGrilledVal'),
            },
            { label: t('dashboard.presetNone'), value: '' },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => form.setFieldValue('accompaniments', preset.value)}
              className="px-2.5 py-1 rounded-lg text-2xs font-medium bg-sushi-surface hover:bg-sushi-card-hover text-sushi-text-muted hover:text-sushi-gold border border-sushi-border/80 transition-colors cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <Form.Item
        name="description"
        label={t('dashboard.productDescriptionLabel')}
      >
        <Input.TextArea
          rows={2}
          placeholder={t('dashboard.productDescriptionPlaceholder')}
          className="rounded-xl"
        />
      </Form.Item>

      <Form.Item
        name="imageUrl"
        label={t('dashboard.productImageLabel')}
        rules={[createZodRule(schema, 'imageUrl')]}
        className={isEditing ? undefined : 'mb-0'}
      >
        <div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden"
          />
          <CdnImageUploadCard
            imageUrl={imageUrl}
            alt={initialData?.name || 'Product preview'}
            aspectClass="aspect-[16/9]"
            emptyText={t('dashboard.uploadHint')}
            uploadButtonText={
              imageUrl
                ? t('dashboard.changeImage')
                : t('dashboard.uploadImageCloudinary')
            }
            placeholder={t('dashboard.productImagePlaceholder')}
            isUploading={uploading}
            onTriggerUpload={() => fileInputRef.current?.click()}
            onUrlChange={(url) => {
              setImageUrl(url);
              form.setFieldValue('imageUrl', url);
            }}
            onRemove={handleRemoveImage}
            removeLabel={t('dashboard.delete')}
          />
        </div>
      </Form.Item>

      {isEditing && (
        <div className="p-3 rounded-xl bg-sushi-surface/60 border border-sushi-border/80 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-sushi-text">
              {t('dashboard.productStatusLabel')}
            </div>
            <div className="text-2xs text-sushi-text-dim mt-0.5">
              {t('common.active')} / {t('common.inactive')}
            </div>
          </div>
          <Form.Item name="isActive" valuePropName="checked" noStyle>
            <Switch />
          </Form.Item>
        </div>
      )}
    </Form>
  );
}

export function CreateProductModal({
  open,
  onClose,
  onSubmit,
  initialData,
}: CreateProductModalProps) {
  const { t } = useTranslation();
  const [submitting, setSubmitting] = useState(false);
  const isEditing = Boolean(initialData);

  return (
    <ResponsiveModalDrawer
      title={
        isEditing
          ? t('dashboard.modalEditProductTitle')
          : t('dashboard.modalCreateProductTitle')
      }
      open={open}
      onClose={onClose}
      destroyOnHidden
      width={560}
      footer={
        <SushiModalFooter
          onCancel={onClose}
          cancelText={t('common.cancel')}
          submitText={
            isEditing ? t('dashboard.saveChanges') : t('common.create')
          }
          submitHtmlType="submit"
          submitForm={PRODUCT_FORM_ID}
          loading={submitting}
        />
      }
    >
      {open && (
        <ProductFormBody
          key={initialData?.id ?? 'new'}
          initialData={initialData}
          onClose={onClose}
          onSubmit={onSubmit}
          onSubmittingChange={setSubmitting}
        />
      )}
    </ResponsiveModalDrawer>
  );
}
