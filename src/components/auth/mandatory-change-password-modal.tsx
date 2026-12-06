'use client';

import React, { useState } from 'react';
import {
  ResponsiveModalDrawer,
  SushiButton,
  Form,
  Input,
  Alert,
  Key,
} from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import { authApi } from '@/features/auth/api/auth.api';
import { useAuth } from '@/features/auth';

const CHANGE_PASSWORD_FORM_ID = 'mandatory-change-password-form';

interface MandatoryChangePasswordModalProps {
  open: boolean;
}

function ChangePasswordFormBody({
  onSubmittingChange,
}: {
  onSubmittingChange: (submitting: boolean) => void;
}) {
  const { t } = useTranslation();
  const { user, setUser } = useAuth();
  const [form] = Form.useForm();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (values: {
    currentPassword: string;
    newPassword: string;
  }) => {
    try {
      onSubmittingChange(true);
      setErrorMessage(null);
      const res = await authApi.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });

      if (user) {
        setUser({
          ...user,
          ...res.user,
          mustChangePassword: false,
        });
      }
      form.resetFields();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t('auth.loginError');
      setErrorMessage(msg);
    } finally {
      onSubmittingChange(false);
    }
  };

  return (
    <div className="py-1 space-y-4">
      <p className="text-xs text-sushi-text-muted leading-relaxed">
        {t('changePasswordModal.subtitle')}
      </p>

      {errorMessage && (
        <Alert
          type="error"
          title={errorMessage}
          showIcon
          className="text-xs"
        />
      )}

      <Form
        id={CHANGE_PASSWORD_FORM_ID}
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        requiredMark={false}
      >
        <Form.Item
          name="currentPassword"
          label={
            <span className="text-xs font-semibold text-sushi-text">
              {t('changePasswordModal.currentPassword')}
            </span>
          }
          rules={[
            {
              required: true,
              message: t('changePasswordModal.currentPasswordRequired'),
            },
          ]}
        >
          <Input.Password placeholder="••••••••••••" className="text-xs" />
        </Form.Item>

        <Form.Item
          name="newPassword"
          label={
            <span className="text-xs font-semibold text-sushi-text">
              {t('changePasswordModal.newPassword')}
            </span>
          }
          rules={[
            {
              required: true,
              message: t('changePasswordModal.newPasswordRequired'),
            },
            {
              min: 8,
              message: t('changePasswordModal.newPasswordMinLength'),
            },
          ]}
        >
          <Input.Password placeholder="••••••••••••" className="text-xs" />
        </Form.Item>

        <Form.Item
          name="confirmPassword"
          className="mb-0"
          label={
            <span className="text-xs font-semibold text-sushi-text">
              {t('changePasswordModal.confirmPassword')}
            </span>
          }
          dependencies={['newPassword']}
          rules={[
            {
              required: true,
              message: t('changePasswordModal.confirmPasswordRequired'),
            },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('newPassword') === value) {
                  return Promise.resolve();
                }
                return Promise.reject(
                  new Error(t('changePasswordModal.confirmPasswordMismatch')),
                );
              },
            }),
          ]}
        >
          <Input.Password placeholder="••••••••••••" className="text-xs" />
        </Form.Item>
      </Form>
    </div>
  );
}

export function MandatoryChangePasswordModal({
  open,
}: MandatoryChangePasswordModalProps) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  return (
    <ResponsiveModalDrawer
      open={open}
      closable={false}
      maskClosable={false}
      keyboard={false}
      centered
      destroyOnHidden
      width={460}
      title={
        <div className="flex items-center space-x-2 text-sushi-primary">
          <Key size={20} weight="bold" />
          <span className="font-bold text-base text-sushi-text">
            {t('changePasswordModal.title')}
          </span>
        </div>
      }
      footer={
        <SushiButton
          type="primary"
          htmlType="submit"
          form={CHANGE_PASSWORD_FORM_ID}
          loading={loading}
          block
          className="h-10 rounded-xl"
        >
          {t('changePasswordModal.submitBtn')}
        </SushiButton>
      }
    >
      <ChangePasswordFormBody onSubmittingChange={setLoading} />
    </ResponsiveModalDrawer>
  );
}
