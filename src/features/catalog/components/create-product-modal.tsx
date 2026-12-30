'use client';

import { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import {
  Crop,
  LinkSimple,
  Spinner,
  Trash,
  UploadSimple,
} from '@phosphor-icons/react';
import {
  ResponsiveModalDrawer,
  AdminModalFooter,
  ImageCropModal,
  StorefrontProductPreviewPanel,
  isRenderableImageUrl,
  Button,
  Form,
  Input,
  AdminCurrencyInput,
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
  const [pendingCropFile, setPendingCropFile] = useState<File | null>(null);
  const [recropSourceUrl, setRecropSourceUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { options: categoryOptions } = useCategoryOptions();
  const isEditing = Boolean(initialData);

  const schema = useMemo(() => createProductSchemaFactory(t), [t]);

  // Live reactive values for Storefront Card & Link Share Preview
  const watchedName = Form.useWatch('name', form);
  const watchedPrice = Form.useWatch('sellingPrice', form);
  const watchedCategoryId = Form.useWatch('categoryId', form);
  const watchedDescription = Form.useWatch('description', form);
  const watchedImageUrl = Form.useWatch('imageUrl', form);
  const watchedIsActive = Form.useWatch('isActive', form);

  const selectedCategoryName = useMemo(() => {
    if (!watchedCategoryId) return null;
    const found = categoryOptions.find((opt) => opt.value === watchedCategoryId);
    if (found) return String(found.label);
    if (initialData?.categoryId === watchedCategoryId) {
      return initialData?.category?.name || null;
    }
    return null;
  }, [watchedCategoryId, categoryOptions, initialData]);

  useEffect(() => {
    const hasErrors = form
      .getFieldsError()
      .some((item) => item.errors.length > 0);
    if (hasErrors) {
      form.validateFields();
    }
  }, [locale, form]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      message.error(t('imageCrop.invalidImageType'));
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      message.error(t('imageCrop.maxOriginalSizeError'));
      return;
    }

    setRecropSourceUrl(null);
    setPendingCropFile(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleConfirmCroppedImage = async (croppedFile: File) => {
    if (croppedFile.size > 5 * 1024 * 1024) {
      message.error(t('imageCrop.maxCroppedSizeError'));
      return;
    }
    try {
      setUploading(true);
      const result = await catalogApi.uploadImage(croppedFile);
      form.setFields([{ name: 'imageUrl', value: result.url, errors: [] }]);
      setPendingCropFile(null);
      setRecropSourceUrl(null);
      message.success(t('dashboard.uploadSuccess'));
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : t('imageCrop.uploadFailedError');
      message.error(msg);
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = () => {
    form.setFields([{ name: 'imageUrl', value: '', errors: [] }]);
  };

  const handleCloseCropModal = useCallback(() => {
    setPendingCropFile(null);
    setRecropSourceUrl(null);
  }, []);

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

  const effectiveImageUrl = (
    watchedImageUrl ??
    initialData?.imageUrl ??
    ''
  ).trim();
  const hasValidImage = isRenderableImageUrl(effectiveImageUrl);
  const resolvedIsActive = isEditing
    ? (watchedIsActive ?? initialData?.isActive ?? true)
    : true;

  return (
    <>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        hidden
        aria-hidden="true"
        tabIndex={-1}
        style={{
          display: 'none',
          position: 'absolute',
          width: 0,
          height: 0,
          opacity: 0,
          pointerEvents: 'none',
        }}
      />

      <Form
        id={PRODUCT_FORM_ID}
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        className="pt-1 sm:pt-2 [&_.ant-form-item]:!mb-4 [&_.ant-form-item-label]:!pb-1.5"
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
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column: Spacious, comfortable form controls */}
          <div className="md:col-span-7">
            <Form.Item
              name="name"
              label={t('dashboard.productNameLabel')}
              rules={[createZodRule(schema, 'name')]}
            >
              <Input
                size="large"
                placeholder={t('dashboard.productNamePlaceholder')}
                className="rounded-xl"
              />
            </Form.Item>

            {/* SKU + Danh Mục + Giá Bán: 3 cột rộng rãi (~195px mỗi cột trên màn 1120px) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="min-w-0">
                <Form.Item
                  name="sku"
                  label={t('dashboard.productSkuLabel')}
                  rules={[createZodRule(schema, 'sku')]}
                >
                  <Input
                    size="large"
                    placeholder={t('dashboard.productSkuPlaceholder')}
                    className="rounded-xl"
                  />
                </Form.Item>
              </div>

              <div className="min-w-0">
                <Form.Item
                  name="categoryId"
                  label={t('dashboard.productCategoryLabel')}
                >
                  <Select
                    size="large"
                    placeholder={t('dashboard.productCategoryPlaceholder')}
                    allowClear
                    options={categoryOptions}
                  />
                </Form.Item>
              </div>

              <div className="min-w-0">
                <Form.Item
                  name="sellingPrice"
                  label={t('dashboard.productPriceLabel')}
                  rules={[createZodRule(schema, 'sellingPrice')]}
                >
                  <AdminCurrencyInput
                    size="large"
                    min={1000}
                    step={5000}
                    placeholder="120,000"
                    className="w-full rounded-xl"
                  />
                </Form.Item>
              </div>
            </div>

            <Form.Item
              name="accompaniments"
              label={t('dashboard.productAccompanimentsLabel')}
            >
              <Input
                size="large"
                placeholder={t('dashboard.productAccompanimentsPlaceholder')}
                allowClear
                className="rounded-xl"
              />
            </Form.Item>
            <div className="-mt-2 mb-4 space-y-1.5">
              <span className="text-2xs text-admin-text-dim block">
                {t('dashboard.productAccompanimentsHint')}
              </span>
              <div className="flex flex-wrap items-center gap-2">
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
                    onClick={() =>
                      form.setFieldValue('accompaniments', preset.value)
                    }
                    className="px-3 py-1 rounded-lg text-xs font-medium bg-admin-surface hover:bg-admin-card-hover text-admin-text-muted hover:text-admin-gold border border-admin-border/80 transition-colors cursor-pointer"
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
                rows={3}
                placeholder={t('dashboard.productDescriptionPlaceholder')}
                className="rounded-xl"
              />
            </Form.Item>

            {/* Hình ảnh Món ăn: Ô URL & Cụm nút Tải lên / Cắt lại / Xóa thoáng đãng */}
            <div
              className={`p-3.5 rounded-2xl bg-admin-surface/50 border border-admin-border/80 space-y-3 ${
                isEditing ? 'mb-4' : ''
              }`}
            >
              <Form.Item
                name="imageUrl"
                label={t('dashboard.productImageLabel')}
                rules={[createZodRule(schema, 'imageUrl')]}
                className="!mb-0"
              >
                <Input
                  size="large"
                  allowClear
                  prefix={
                    <LinkSimple
                      size={15}
                      className="text-admin-text-dim mr-1"
                    />
                  }
                  placeholder={t('dashboard.productImagePlaceholder')}
                  className="rounded-xl bg-zinc-900/90 border-zinc-700 text-xs text-admin-text"
                />
              </Form.Item>

              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="flex-1 min-w-[170px] h-10 rounded-xl border-admin-border text-admin-text hover:text-white flex items-center justify-center gap-2 text-xs font-medium"
                >
                  {uploading ? (
                    <Spinner
                      size={16}
                      className="animate-spin text-admin-gold"
                    />
                  ) : (
                    <UploadSimple size={16} />
                  )}
                  <span>
                    {uploading
                      ? t('dashboard.uploading')
                      : hasValidImage
                        ? t('dashboard.changeImage')
                        : t('dashboard.uploadImageCloudinary')}
                  </span>
                </Button>

                {hasValidImage && (
                  <Button
                    onClick={() => {
                      setPendingCropFile(null);
                      setRecropSourceUrl(effectiveImageUrl);
                    }}
                    disabled={uploading}
                    icon={<Crop size={15} />}
                    className="h-10 px-3.5 rounded-xl border-admin-gold/35 text-admin-gold hover:bg-admin-gold/10 text-xs font-medium shrink-0"
                  >
                    {t('productPreview.recropBtn')}
                  </Button>
                )}

                {hasValidImage && (
                  <Button
                    danger
                    onClick={handleRemoveImage}
                    disabled={uploading}
                    title={t('dashboard.removeImage')}
                    aria-label={t('dashboard.removeImage')}
                    icon={<Trash size={15} />}
                    className="h-10 px-3.5 rounded-xl shrink-0"
                  />
                )}
              </div>
            </div>

            {isEditing && (
              <div className="p-3.5 rounded-2xl bg-admin-surface/60 border border-admin-border/80 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-admin-text">
                    {t('dashboard.productStatusLabel')}
                  </div>
                  <div className="text-2xs text-admin-text-dim mt-0.5">
                    {t('common.active')} / {t('common.inactive')}
                  </div>
                </div>
                <Form.Item name="isActive" valuePropName="checked" noStyle>
                  <Switch />
                </Form.Item>
              </div>
            )}
          </div>

          {/* Right Column: Life-size Storefront Card & Link Share Preview */}
          <div className="md:col-span-5 md:sticky md:top-1">
            <StorefrontProductPreviewPanel
              size="lg"
              name={watchedName}
              sellingPrice={watchedPrice}
              description={watchedDescription}
              imageUrl={effectiveImageUrl}
              categoryName={selectedCategoryName}
              isActive={resolvedIsActive}
            />
          </div>
        </div>
      </Form>

      <ImageCropModal
        file={pendingCropFile}
        sourceUrl={recropSourceUrl}
        defaultAspect={4 / 5}
        previewMode="product"
        productMeta={{
          name: watchedName,
          sellingPrice: watchedPrice,
          description: watchedDescription,
          categoryName: selectedCategoryName,
          isActive: resolvedIsActive,
        }}
        onCancel={handleCloseCropModal}
        onConfirm={handleConfirmCroppedImage}
      />
    </>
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
      width="min(1120px, calc(100vw - 48px))"
      footer={
        <AdminModalFooter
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
