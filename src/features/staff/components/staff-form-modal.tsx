'use client';

import React from 'react';
import {
  Form,
  Input,
  ResponsiveModalDrawer,
  Select,
  SushiModalFooter,
} from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import type { StaffItem } from '@/features/staff';
import type { UserRole } from '@/types/auth';

const STAFF_FORM_ID = 'staff-management-form';

interface StaffFormValues {
  email?: string;
  fullName: string;
  phone?: string;
  role: UserRole;
  branchId?: string;
}

interface StaffFormModalProps {
  open: boolean;
  onClose: () => void;
  editingStaff: StaffItem | null;
  isSuperAdmin: boolean;
  defaultBranchId?: string | null;
  assignableRoles: UserRole[];
  branches: Array<{ id: string; name: string }>;
  isSubmitting: boolean;
  onSubmitValues: (values: StaffFormValues) => Promise<void>;
}

function StaffFormBody({
  editingStaff,
  isSuperAdmin,
  defaultBranchId,
  assignableRoles,
  branches,
  onSubmitValues,
}: Omit<StaffFormModalProps, 'open' | 'onClose' | 'isSubmitting'>) {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const selectedRoleInForm = Form.useWatch('role', form);
  const isSelectedRoleSuperAdmin = selectedRoleInForm === 'SUPER_ADMIN';

  const initialValues = editingStaff
    ? {
        fullName: editingStaff.fullName,
        phone: editingStaff.phone || '',
        role: editingStaff.role,
        branchId: editingStaff.branchId || undefined,
      }
    : {
        role: 'CASHIER' as UserRole,
        branchId: !isSuperAdmin && defaultBranchId ? defaultBranchId : undefined,
      };

  return (
    <Form
      id={STAFF_FORM_ID}
      form={form}
      layout="vertical"
      requiredMark={false}
      className="space-y-2"
      initialValues={initialValues}
      onFinish={onSubmitValues}
    >
      {!editingStaff && (
        <Form.Item
          name="email"
          label={
            <span className="text-xs font-semibold text-sushi-text">
              {t('staffPage.formEmail')}
            </span>
          }
          rules={[
            { required: true, message: t('staffPage.formEmailRequired') },
            { type: 'email', message: t('auth.emailInvalid') },
          ]}
        >
          <Input
            placeholder={t('staffPage.formEmailPlaceholder')}
            className="text-xs"
          />
        </Form.Item>
      )}

      <Form.Item
        name="fullName"
        label={
          <span className="text-xs font-semibold text-sushi-text">
            {t('staffPage.formFullName')}
          </span>
        }
        rules={[
          { required: true, message: t('staffPage.formFullNameRequired') },
        ]}
      >
        <Input
          placeholder={t('staffPage.formFullNamePlaceholder')}
          className="text-xs"
        />
      </Form.Item>

      <Form.Item
        name="phone"
        label={
          <span className="text-xs font-semibold text-sushi-text">
            {t('staffPage.formPhone')}
          </span>
        }
      >
        <Input
          placeholder={t('staffPage.formPhonePlaceholder')}
          className="text-xs"
        />
      </Form.Item>

      <Form.Item
        name="role"
        className={isSelectedRoleSuperAdmin ? 'mb-0' : undefined}
        label={
          <span className="text-xs font-semibold text-sushi-text">
            {t('staffPage.formRole')}
          </span>
        }
        rules={[{ required: true, message: t('staffPage.formRoleRequired') }]}
      >
        <Select
          className="w-full text-xs"
          options={assignableRoles.map((r) => ({
            label: r,
            value: r,
          }))}
        />
      </Form.Item>

      {!isSelectedRoleSuperAdmin && (
        <Form.Item
          name="branchId"
          className="mb-0"
          label={
            <span className="text-xs font-semibold text-sushi-text">
              {t('staffPage.formBranch')}
            </span>
          }
          rules={[
            {
              required: !isSelectedRoleSuperAdmin,
              message: t('staffPage.formBranchRequired'),
            },
          ]}
        >
          <Select
            placeholder={t('staffPage.formBranch')}
            disabled={!isSuperAdmin}
            className="w-full text-xs"
            options={branches.map((b) => ({
              label: b.name,
              value: b.id,
            }))}
          />
        </Form.Item>
      )}
    </Form>
  );
}

export function StaffFormModal({
  open,
  onClose,
  editingStaff,
  isSuperAdmin,
  defaultBranchId,
  assignableRoles,
  branches,
  isSubmitting,
  onSubmitValues,
}: StaffFormModalProps) {
  const { t } = useTranslation();

  return (
    <ResponsiveModalDrawer
      open={open}
      onClose={onClose}
      title={
        editingStaff
          ? t('staffPage.modalEditTitle')
          : t('staffPage.modalCreateTitle')
      }
      footer={
        <SushiModalFooter
          onCancel={onClose}
          cancelText={t('common.cancel')}
          submitText={
            editingStaff ? t('dashboard.saveChanges') : t('common.create')
          }
          submitHtmlType="submit"
          submitForm={STAFF_FORM_ID}
          loading={isSubmitting}
        />
      }
    >
      {open && (
        <StaffFormBody
          key={editingStaff?.id ?? 'new'}
          editingStaff={editingStaff}
          isSuperAdmin={isSuperAdmin}
          defaultBranchId={defaultBranchId}
          assignableRoles={assignableRoles}
          branches={branches}
          onSubmitValues={onSubmitValues}
        />
      )}
    </ResponsiveModalDrawer>
  );
}
