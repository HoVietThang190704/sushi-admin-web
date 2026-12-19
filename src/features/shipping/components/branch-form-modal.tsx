'use client';

import React from 'react';
import Link from 'next/link';
import {
  Form,
  Input,
  ResponsiveModalDrawer,
  Select,
  SushiModalFooter,
  Switch,
} from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import type { Branch } from '../types';

const BRANCH_FORM_ID = 'branch-management-form';

interface BranchFormValues {
  code: string;
  name: string;
  phone: string;
  address: string;
  warehouseId?: string;
  isActive?: boolean;
}

interface BranchFormModalProps {
  open: boolean;
  onClose: () => void;
  editingBranch: Branch | null;
  warehouses: Array<{ id: string; name: string; code: string }>;
  loadingWarehouses: boolean;
  isSubmitting: boolean;
  onSubmitValues: (values: BranchFormValues) => Promise<void>;
}

function BranchFormBody({
  editingBranch,
  warehouses,
  loadingWarehouses,
  onSubmitValues,
}: Omit<BranchFormModalProps, 'open' | 'onClose' | 'isSubmitting'>) {
  const { t } = useTranslation();
  const [form] = Form.useForm();

  return (
    <Form
      id={BRANCH_FORM_ID}
      form={form}
      layout="vertical"
      className="mt-2"
      onFinish={onSubmitValues}
      initialValues={
        editingBranch
          ? {
              code: editingBranch.code,
              name: editingBranch.name,
              phone: editingBranch.phone,
              address: editingBranch.address,
              warehouseId: editingBranch.warehouseId || undefined,
              isActive: editingBranch.isActive,
            }
          : {
              code: '',
              name: '',
              phone: '',
              address: '',
              warehouseId: warehouses[0]?.id || undefined,
              isActive: true,
            }
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
        <Form.Item
          name="code"
          label={t('branchesPage.formCodeLabel')}
          rules={[
            { required: true, message: t('branchesPage.formCodeRequired') },
            { max: 50, message: t('branchesPage.formCodeMax') },
          ]}
        >
          <Input
            placeholder={t('branchesPage.formCodePlaceholder')}
            className="uppercase font-mono"
          />
        </Form.Item>

        <Form.Item
          name="phone"
          label={t('branchesPage.formPhoneLabel')}
          rules={[
            { required: true, message: t('branchesPage.formPhoneRequired') },
            { max: 30, message: t('branchesPage.formPhoneMax') },
          ]}
        >
          <Input
            placeholder={t('branchesPage.formPhonePlaceholder')}
            className="font-mono"
          />
        </Form.Item>
      </div>

      <Form.Item
        name="name"
        label={t('branchesPage.formNameLabel')}
        rules={[
          { required: true, message: t('branchesPage.formNameRequired') },
          { max: 160, message: t('branchesPage.formNameMax') },
        ]}
      >
        <Input placeholder={t('branchesPage.formNamePlaceholder')} />
      </Form.Item>

      <Form.Item
        name="address"
        label={t('branchesPage.formAddressLabel')}
        rules={[
          { required: true, message: t('branchesPage.formAddressRequired') },
        ]}
      >
        <Input.TextArea
          rows={2}
          placeholder={t('branchesPage.formAddressPlaceholder')}
        />
      </Form.Item>

      <Form.Item
        name="warehouseId"
        label={t('branchesPage.formWarehouseLabel')}
        extra={
          <span className="text-2xs text-sushi-text-dim">
            {t('branchesPage.formWarehouseHint')}{' '}
            <Link
              href="/dashboard/warehouses"
              className="text-sushi-gold hover:underline"
            >
              {t('warehousesPage.addBtn')}
            </Link>
          </span>
        }
      >
        <Select
          allowClear
          loading={loadingWarehouses}
          placeholder={t('branchesPage.formWarehousePlaceholder')}
          options={warehouses.map((w) => ({
            value: w.id,
            label: `${w.name} (${w.code})`,
          }))}
        />
      </Form.Item>

      <Form.Item
        name="isActive"
        label={t('branchesPage.formActiveLabel')}
        valuePropName="checked"
        className="mb-0"
      >
        <Switch />
      </Form.Item>
    </Form>
  );
}

export function BranchFormModal({
  open,
  onClose,
  editingBranch,
  warehouses,
  loadingWarehouses,
  isSubmitting,
  onSubmitValues,
}: BranchFormModalProps) {
  const { t } = useTranslation();

  return (
    <ResponsiveModalDrawer
      open={open}
      onClose={onClose}
      title={
        editingBranch
          ? t('branchesPage.modalEditTitle')
          : t('branchesPage.modalCreateTitle')
      }
      footer={
        <SushiModalFooter
          onCancel={onClose}
          cancelText={t('common.cancel')}
          submitText={
            editingBranch ? t('dashboard.saveChanges') : t('common.create')
          }
          submitHtmlType="submit"
          submitForm={BRANCH_FORM_ID}
          loading={isSubmitting}
        />
      }
    >
      {open && (
        <BranchFormBody
          key={editingBranch?.id ?? 'new'}
          editingBranch={editingBranch}
          warehouses={warehouses}
          loadingWarehouses={loadingWarehouses}
          onSubmitValues={onSubmitValues}
        />
      )}
    </ResponsiveModalDrawer>
  );
}
