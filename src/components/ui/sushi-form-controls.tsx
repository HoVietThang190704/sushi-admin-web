'use client';

import React, { useState } from 'react';
import { App, Button, Input, InputNumber } from 'antd';
import type { ButtonProps, InputNumberProps, InputProps } from 'antd';
import { Check, Copy, MagnifyingGlass } from '@phosphor-icons/react';

export interface SushiSearchInputProps extends Omit<InputProps, 'onChange'> {
  value: string;
  onChange: (value: string) => void;
}

export function SushiSearchInput({
  value,
  onChange,
  className,
  ...rest
}: SushiSearchInputProps) {
  return (
    <Input
      prefix={<MagnifyingGlass size={15} className="text-sushi-text-dim" />}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      allowClear
      className={className || 'h-9 rounded-lg text-xs'}
      {...rest}
    />
  );
}

export type SushiCurrencyInputProps = InputNumberProps<number>;

export function SushiCurrencyInput({
  min = 0,
  className,
  ...rest
}: SushiCurrencyInputProps) {
  return (
    <InputNumber<number>
      min={min}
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

export interface SushiCopyButtonProps
  extends Omit<ButtonProps, 'onClick' | 'icon'> {
  text: string;
  label?: string;
  copiedLabel?: string;
  successMessage?: string;
  iconSize?: number;
}

export function SushiCopyButton({
  text,
  label,
  copiedLabel,
  successMessage = 'Đã sao chép!',
  iconSize = 14,
  size = 'small',
  ...rest
}: SushiCopyButtonProps) {
  const { message } = App.useApp();
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent<HTMLElement>) => {
    e.stopPropagation();
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    message.success(successMessage);
    setTimeout(() => setCopied(false), 2000);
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
