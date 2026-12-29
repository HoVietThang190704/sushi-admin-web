'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Form,
  Input,
  Switch,
  AdminSaveBar,
  AdminSectionCard,
  CdnImageUploadCard,
  ImageCropModal,
  App,
  QrCode,
} from '@/components/ui';
import { Bank, Check } from '@phosphor-icons/react';
import { usePaymentConfig, useUpdatePaymentConfig } from '../hooks/use-settings';
import { catalogApi } from '@/features/catalog/api/catalog.api';
import { useTranslation } from '@/lib/i18n';

export function PaymentSettingsView() {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [pendingCropFile, setPendingCropFile] = useState<File | null>(null);
  const [customQrUrl, setCustomQrUrl] = useState<string | null | undefined>(undefined);

  const { data: config, isLoading } = usePaymentConfig();
  const updateMutation = useUpdatePaymentConfig();

  const qrPreviewUrl =
    customQrUrl !== undefined ? customQrUrl : config?.qrImageUrl || null;

  useEffect(() => {
    if (config) {
      form.setFieldsValue({
        bankName: config.bankName || '',
        accountNumber: config.accountNumber || '',
        accountHolder: config.accountHolder || '',
        transferSyntax: config.transferSyntax || '',
        note: config.note || '',
        isActive: config.isActive ?? true,
      });
    }
  }, [config, form]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      message.error('Vui lòng chọn file hình ảnh (PNG, JPG, WEBP)!');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      message.error('Dung lượng ảnh gốc tối đa 15MB!');
      return;
    }

    setPendingCropFile(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleConfirmCroppedQr = async (croppedFile: File) => {
    if (croppedFile.size > 5 * 1024 * 1024) {
      message.error('Dung lượng ảnh sau khi cắt tối đa 5MB!');
      return;
    }
    try {
      setUploading(true);
      const res = await catalogApi.uploadImage(croppedFile);
      setCustomQrUrl(res.url);
      setPendingCropFile(null);
      message.success('Tải ảnh mã QR thành công!');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Tải ảnh thất bại';
      message.error(msg);
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveQr = () => {
    setCustomQrUrl(null);
  };

  const handleCancelQrCrop = useCallback(() => {
    setPendingCropFile(null);
  }, []);

  const handleSave = async (values: {
    bankName: string;
    accountNumber: string;
    accountHolder: string;
    transferSyntax: string;
    note?: string;
    isActive: boolean;
  }) => {
    try {
      await updateMutation.mutateAsync({
        ...values,
        qrImageUrl: qrPreviewUrl || undefined,
      });
      message.success('Cập nhật cấu hình thanh toán QR thành công!');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Cập nhật thất bại';
      message.error(msg);
    }
  };

  return (
    <div className="space-y-5 max-w-4xl md:pb-20">
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSave}
        disabled={isLoading}
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5">
          {/* Khối Ảnh mã QR: Trên Mobile hiển thị ĐẦU TIÊN (order-1), Trên Desktop hiển thị CỘT PHẢI */}
          <div className="order-1 md:order-2 md:col-span-5 space-y-4">
            <AdminSectionCard
              icon={<QrCode size={18} />}
              title={t('paymentSettingsPage.qrSectionTitle')}
              className="space-y-3.5"
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/*"
                hidden
                aria-hidden="true"
                tabIndex={-1}
                style={{ display: 'none' }}
              />

              <CdnImageUploadCard
                imageUrl={qrPreviewUrl || ''}
                alt="Mã QR chuyển khoản"
                aspectClass="aspect-square"
                maxWidthClass="max-w-[240px] mx-auto"
                imageFit="contain"
                hideUrlInput
                emptyText={t('paymentSettingsPage.uploadPrompt')}
                uploadButtonText={
                  qrPreviewUrl
                    ? t('paymentSettingsPage.changeQrBtn')
                    : t('paymentSettingsPage.uploadPrompt')
                }
                isUploading={uploading}
                onTriggerUpload={() => fileInputRef.current?.click()}
                onRemove={qrPreviewUrl ? handleRemoveQr : undefined}
                removeLabel={t('paymentSettingsPage.removeQrBtn')}
              />

              <p className="text-2xs text-admin-text-dim leading-relaxed">
                {t('paymentSettingsPage.qrTip')}
              </p>
            </AdminSectionCard>
          </div>

          {/* Khối Thông tin ngân hàng */}
          <div className="order-2 md:order-1 md:col-span-7 space-y-4">
            <AdminSectionCard
              icon={<Bank size={18} />}
              title={t('paymentSettingsPage.bankSectionTitle')}
              headerRight={
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-2xs text-admin-text-muted hidden sm:inline">
                    {t('paymentSettingsPage.enableTransferLabel')}
                  </span>
                  <Form.Item name="isActive" valuePropName="checked" noStyle>
                    <Switch
                      checkedChildren={t('paymentSettingsPage.switchOn')}
                      unCheckedChildren={t('paymentSettingsPage.switchOff')}
                    />
                  </Form.Item>
                </div>
              }
            >
              <Form.Item
                name="bankName"
                label={
                  <span className="text-xs font-medium text-admin-text-muted">
                    {t('paymentSettingsPage.bankNameLabel')}
                  </span>
                }
                rules={[{ required: true, message: 'Vui lòng nhập tên ngân hàng' }]}
              >
                <Input
                  placeholder={t('paymentSettingsPage.bankNamePlaceholder')}
                  className="rounded-xl h-10"
                />
              </Form.Item>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Form.Item
                  name="accountNumber"
                  label={
                    <span className="text-xs font-medium text-admin-text-muted">
                      {t('paymentSettingsPage.accountNumberLabel')}
                    </span>
                  }
                  rules={[{ required: true, message: 'Vui lòng nhập số tài khoản' }]}
                >
                  <Input
                    placeholder={t('paymentSettingsPage.accountNumberPlaceholder')}
                    className="rounded-xl h-10 font-mono font-semibold"
                  />
                </Form.Item>

                <Form.Item
                  name="accountHolder"
                  label={
                    <span className="text-xs font-medium text-admin-text-muted">
                      {t('paymentSettingsPage.accountHolderLabel')}
                    </span>
                  }
                  rules={[{ required: true, message: 'Vui lòng nhập tên chủ tài khoản' }]}
                >
                  <Input
                    placeholder={t('paymentSettingsPage.accountHolderPlaceholder')}
                    className="rounded-xl h-10 uppercase"
                  />
                </Form.Item>
              </div>

              <Form.Item
                name="transferSyntax"
                label={
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-medium text-admin-text-muted">
                      {t('paymentSettingsPage.transferSyntaxLabel')}
                    </span>
                    <span className="text-2xs text-admin-gold">
                      {t('paymentSettingsPage.transferSyntaxHint')}
                    </span>
                  </div>
                }
                rules={[{ required: true, message: 'Nhập tiền tố cú pháp' }]}
              >
                <Input
                  placeholder={t('paymentSettingsPage.transferSyntaxPlaceholder')}
                  className="rounded-xl h-10 font-mono uppercase"
                />
              </Form.Item>

              <Form.Item
                name="note"
                className="mb-0"
                label={
                  <span className="text-xs font-medium text-admin-text-muted">
                    {t('paymentSettingsPage.noteLabel')}
                  </span>
                }
              >
                <Input.TextArea
                  placeholder={t('paymentSettingsPage.notePlaceholder')}
                  rows={2}
                  className="rounded-xl"
                />
              </Form.Item>
            </AdminSectionCard>
          </div>
        </div>

        {/* Thanh Save Bar nổi trên Desktop (kèm Ctrl+S) & nút Lưu trên Mobile */}
        <AdminSaveBar
          onSave={() => form.submit()}
          saveLabel={t('paymentSettingsPage.saveBtn')}
          loading={updateMutation.isPending}
          icon={<Check size={17} weight="bold" />}
        />
      </Form>

      <ImageCropModal
        file={pendingCropFile}
        defaultAspect={1}
        previewMode="qr"
        previewTitle="Mã QR Thanh Toán — Hanbi Sushi"
        onCancel={handleCancelQrCrop}
        onConfirm={handleConfirmCroppedQr}
      />
    </div>
  );
}
