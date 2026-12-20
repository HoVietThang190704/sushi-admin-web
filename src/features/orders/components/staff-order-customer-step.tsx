'use client';

import React from 'react';
import { Form, Input, Select } from '@/components/ui';
import type { FormInstance } from 'antd';
import { MapPin, Phone, User } from '@phosphor-icons/react';
import { useFormatCurrency } from '@/lib/hooks/use-format-currency';

const VIETNAM_PHONE_REGEX = /^(0|\+84)[35789]\d{8}$/;

interface SelectOption {
  label: string;
  value: string;
}

interface BranchOption {
  id: string;
  name: string;
  address: string;
}

interface StaffOrderCustomerStepProps {
  visible: boolean;
  form: FormInstance;
  districtOptions: SelectOption[];
  wardOptions: SelectOption[];
  selectedDistrict?: string;
  selectedWard?: string;
  branches: BranchOption[];
  shippingFee: number;
  isCalculatingFee: boolean;
}

export function StaffOrderCustomerStep({
  visible,
  form,
  districtOptions,
  wardOptions,
  selectedDistrict,
  selectedWard,
  branches,
  shippingFee,
  isCalculatingFee,
}: StaffOrderCustomerStepProps) {
  const { formatCurrency } = useFormatCurrency();

  return (
    <div className={visible ? 'space-y-3' : 'hidden'}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
        <Form.Item
          name="customerName"
          label={
            <span className="text-xs font-medium text-admin-text-muted">
              Tên khách hàng <span className="text-admin-primary">*</span>
            </span>
          }
          rules={[{ required: true, message: 'Vui lòng nhập tên khách hàng' }]}
          className="!mb-0"
        >
          <Input
            placeholder="Ví dụ: Nguyễn Văn A"
            prefix={<User size={15} className="text-admin-text-dim mr-1" />}
            className="rounded-xl h-10 !bg-admin-surface !border-admin-border"
          />
        </Form.Item>

        <Form.Item
          name="customerPhone"
          label={
            <span className="text-xs font-medium text-admin-text-muted">
              Số điện thoại <span className="text-admin-primary">*</span>
            </span>
          }
          rules={[
            { required: true, message: 'Vui lòng nhập số điện thoại' },
            {
              pattern: VIETNAM_PHONE_REGEX,
              message: 'Số điện thoại 10 chữ số hợp lệ',
            },
          ]}
          className="!mb-0"
        >
          <Input
            placeholder="Ví dụ: 0901234567"
            prefix={<Phone size={15} className="text-admin-text-dim mr-1" />}
            className="rounded-xl h-10 !bg-admin-surface !border-admin-border"
          />
        </Form.Item>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
        <Form.Item
          name="district"
          label={
            <span className="text-xs font-medium text-admin-text-muted">
              Quận / Huyện <span className="text-admin-primary">*</span>
            </span>
          }
          rules={[{ required: true, message: 'Chọn Quận/Huyện' }]}
          className="!mb-0"
        >
          <Select
            placeholder="Chọn Quận"
            options={districtOptions}
            showSearch
            onChange={() => form.setFieldValue('ward', undefined)}
            className="h-10 w-full"
          />
        </Form.Item>

        <Form.Item
          name="ward"
          label={
            <span className="text-xs font-medium text-admin-text-muted">
              Phường / Xã <span className="text-admin-primary">*</span>
            </span>
          }
          rules={[{ required: true, message: 'Chọn Phường/Xã' }]}
          className="!mb-0"
        >
          <Select
            placeholder="Chọn Phường"
            options={wardOptions}
            showSearch
            disabled={!selectedDistrict}
            className="h-10 w-full"
          />
        </Form.Item>
      </div>

      <Form.Item
        name="address"
        label={
          <span className="text-xs font-medium text-admin-text-muted">
            Số nhà, tên đường, tòa nhà{' '}
            <span className="text-admin-primary">*</span>
          </span>
        }
        rules={[{ required: true, message: 'Vui lòng nhập địa chỉ chi tiết' }]}
        className="!mb-0"
      >
        <Input
          placeholder="Ví dụ: 56/3 Lê Lợi, Khu phố 1"
          prefix={<MapPin size={15} className="text-admin-text-dim mr-1" />}
          className="rounded-xl h-10 !bg-admin-surface !border-admin-border"
        />
      </Form.Item>

      <Form.Item
        name="branchId"
        label={
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-medium text-admin-text-muted">
              Chi nhánh chuẩn bị món{' '}
              <span className="text-admin-primary">*</span>
            </span>
            {selectedWard && (
              <span className="text-2xs font-mono text-admin-gold">
                Phí ship:{' '}
                {isCalculatingFee ? 'Đang tính...' : formatCurrency(shippingFee)}
              </span>
            )}
          </div>
        }
        rules={[{ required: true, message: 'Vui lòng chọn chi nhánh phục vụ' }]}
        className="!mb-0"
      >
        <Select
          placeholder="Chọn chi nhánh chuẩn bị"
          options={branches.map((b) => ({
            label: `${b.name} (${b.address})`,
            value: b.id,
          }))}
          className="h-10 w-full"
        />
      </Form.Item>
    </div>
  );
}
