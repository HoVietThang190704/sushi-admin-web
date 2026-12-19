'use client';

import React from 'react';
import {
  Col,
  Form,
  Input,
  ResponsiveModalDrawer,
  Row,
  Select,
  SushiCurrencyInput,
  SushiModalFooter,
  Switch,
  Truck,
} from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import type { ShippingRule } from '../types';

const SHIPPING_RULE_FORM_ID = 'shipping-rule-form';

interface ShippingRuleFormValues {
  branchId: string;
  district: string;
  ward: string;
  fee: number;
  isDefault: boolean;
  isActive: boolean;
}

interface ShippingRuleFormModalProps {
  open: boolean;
  onClose: () => void;
  editingRule: ShippingRule | null;
  branches: Array<{ id: string; name: string; code: string }>;
  locations: Array<{ ward: string; district: string }>;
  wardSelectOptions: Array<{
    label: React.ReactNode;
    value: string;
    district: string;
    searchKey: string;
  }>;
  isSubmitting: boolean;
  onSubmitValues: (values: ShippingRuleFormValues) => void;
}

function ShippingRuleFormBody({
  editingRule,
  branches,
  locations,
  wardSelectOptions,
  onSubmitValues,
}: Omit<ShippingRuleFormModalProps, 'open' | 'onClose' | 'isSubmitting'>) {
  const { t } = useTranslation();
  const [form] = Form.useForm();

  const handleWardSelect = (selectedWardName: string) => {
    const loc = locations.find((l) => l.ward === selectedWardName);
    if (loc) {
      form.setFieldsValue({
        ward: loc.ward,
        district: loc.district || '',
      });
    } else {
      form.setFieldsValue({ ward: selectedWardName });
    }
  };

  return (
    <Form
      id={SHIPPING_RULE_FORM_ID}
      form={form}
      layout="vertical"
      className="pt-1 space-y-1"
      onFinish={onSubmitValues}
      initialValues={
        editingRule
          ? {
              branchId: editingRule.branchId,
              district: editingRule.district,
              ward: editingRule.ward,
              fee: Number(editingRule.fee),
              isDefault: editingRule.isDefault,
              isActive: editingRule.isActive,
            }
          : {
              fee: undefined,
              isDefault: true,
              isActive: true,
              branchId: branches[0]?.id,
            }
      }
    >
      <Form.Item
        name="branchId"
        label={
          <span className="text-xs font-semibold text-sushi-text">
            {t('shippingPage.formBranchLabel')}
          </span>
        }
        rules={[
          { required: true, message: t('shippingPage.formBranchPlaceholder') },
        ]}
      >
        <Select
          placeholder={t('shippingPage.formBranchPlaceholder')}
          className="w-full"
          options={branches.map((b) => ({
            label: `${b.name} (${b.code})`,
            value: b.id,
          }))}
        />
      </Form.Item>

      <Row gutter={[16, 0]}>
        <Col xs={24} sm={12}>
          <Form.Item
            name="ward"
            label={
              <span className="text-xs font-semibold text-sushi-text">
                {t('shippingPage.formWardLabel')}
              </span>
            }
            rules={[
              {
                required: true,
                message: t('shippingPage.formWardPlaceholder'),
              },
            ]}
          >
            <Select
              showSearch
              placeholder={t('shippingPage.formWardPlaceholder')}
              className="w-full"
              options={wardSelectOptions}
              onChange={handleWardSelect}
              filterOption={(input, option) => {
                const searchStr =
                  (option as { searchKey?: string })?.searchKey || '';
                return searchStr.includes(input.trim().toLowerCase());
              }}
              notFoundContent="Không tìm thấy phường/xã phù hợp"
            />
          </Form.Item>
        </Col>

        <Col xs={24} sm={12}>
          <Form.Item
            name="district"
            label={
              <span className="text-xs font-semibold text-sushi-text">
                {t('shippingPage.formDistrictLabel')}
              </span>
            }
            rules={[
              {
                required: true,
                message: t('shippingPage.formDistrictPlaceholder'),
              },
            ]}
          >
            <Input
              placeholder={t('shippingPage.formDistrictPlaceholder')}
              className="w-full"
            />
          </Form.Item>
        </Col>
      </Row>

      <Form.Item
        name="fee"
        label={
          <span className="text-xs font-semibold text-sushi-text">
            {t('shippingPage.formFeeLabel')}
          </span>
        }
        rules={[{ required: true, message: t('shippingPage.formFeeLabel') }]}
      >
        <SushiCurrencyInput step={1000} />
      </Form.Item>

      <Row gutter={16} className="pt-1">
        <Col span={12}>
          <Form.Item
            name="isDefault"
            label={
              <span className="text-xs font-semibold text-sushi-text">
                {t('shippingPage.formDefaultLabel')}
              </span>
            }
            valuePropName="checked"
            className="mb-0"
          >
            <Switch />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="isActive"
            label={
              <span className="text-xs font-semibold text-sushi-text">
                {t('shippingPage.formActiveLabel')}
              </span>
            }
            valuePropName="checked"
            className="mb-0"
          >
            <Switch />
          </Form.Item>
        </Col>
      </Row>
    </Form>
  );
}

export function ShippingRuleFormModal({
  open,
  onClose,
  editingRule,
  branches,
  locations,
  wardSelectOptions,
  isSubmitting,
  onSubmitValues,
}: ShippingRuleFormModalProps) {
  const { t } = useTranslation();

  return (
    <ResponsiveModalDrawer
      open={open}
      title={
        <div className="font-bold text-base text-sushi-text flex items-center gap-2">
          <Truck size={20} className="text-sushi-gold" />
          <span>
            {editingRule
              ? t('shippingPage.modalEditTitle')
              : t('shippingPage.modalCreateTitle')}
          </span>
        </div>
      }
      onClose={onClose}
      footer={
        <SushiModalFooter
          onCancel={onClose}
          submitHtmlType="submit"
          submitForm={SHIPPING_RULE_FORM_ID}
          cancelText={t('common.cancel')}
          submitText={t('shippingPage.saveConfig')}
          loading={isSubmitting}
        />
      }
      className="[&_.ant-modal-content]:bg-sushi-card [&_.ant-modal-content]:border [&_.ant-modal-content]:border-sushi-border/80"
    >
      {open && (
        <ShippingRuleFormBody
          key={editingRule?.id ?? 'new'}
          editingRule={editingRule}
          branches={branches}
          locations={locations}
          wardSelectOptions={wardSelectOptions}
          onSubmitValues={onSubmitValues}
        />
      )}
    </ResponsiveModalDrawer>
  );
}
