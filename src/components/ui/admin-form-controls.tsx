'use client';

import React, { useState } from 'react';
import { App, Button, Input, InputNumber } from 'antd';
import type { ButtonProps, InputNumberProps, InputProps } from 'antd';
import { Check, Copy, MagnifyingGlass } from '@phosphor-icons/react';

export interface AdminSearchInputProps extends Omit<InputProps, 'onChange'> {
  value: string;
  onChange: (value: string) => void;
}

export function AdminSearchInput({
  value,
  onChange,
  className,
  ...rest
}: AdminSearchInputProps) {
  return (
    <Input
      prefix={<MagnifyingGlass size={15} className="text-admin-text-dim" />}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      allowClear
      className={className || 'h-9 rounded-lg text-xs'}
      {...rest}
    />
  );
}

export type AdminCurrencyInputProps = InputNumberProps<number>;

export function AdminCurrencyInput({
  min = 0,
  className,
  style,
  ...rest
}: AdminCurrencyInputProps) {
  return (
    <InputNumber<number>
      min={min}
      style={{ width: '100%', ...style }}
      className={className || 'w-full'}
      formatter={(value) =>
        value !== undefined && value !== null
          ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
          : ''
      }
      parser={(value) =>
        Number(value ? value.replace(/,/g, '') : 0)
      }
      {...rest}
    />
  );
}

export interface AdminCopyButtonProps
  extends Omit<ButtonProps, 'onClick' | 'icon'> {
  text: string;
  label?: string;
  copiedLabel?: string;
  successMessage?: string;
  iconSize?: number;
}

export function AdminCopyButton({
  text,
  label,
  copiedLabel,
  successMessage = 'Đã sao chép!',
  iconSize = 14,
  size = 'small',
  ...rest
}: AdminCopyButtonProps) {
  const { message } = App.useApp();
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent<HTMLElement>) => {
    e.stopPropagation();
    if (!text || !navigator.clipboard?.writeText) return;
    void navigator.clipboard.writeText(text).then(
      () => {
        setCopied(true);
        message.success(successMessage);
        setTimeout(() => setCopied(false), 2000);
      },
      () => {
        // Ignore clipboard errors on insecure HTTP contexts
      },
    );
  };

  return (
    <Button
      size={size}
      icon={copied ? <Check size={iconSize} /> : <Copy size={iconSize} />}
      onClick={handleCopy}
      {...rest}
    >
      {copied ? (copiedLabel ?? label) : label}
    </Button>
  );
}
