'use client';

import React from 'react';
import {
  CheckCircle,
  ResponsiveModalDrawer,
  AdminButton,
  AdminCopyButton,
} from '@/components/ui';
import { useTranslation } from '@/lib/i18n';

interface StaffTempPasswordModalProps {
  open: boolean;
  title: string;
  password: string;
  description: string;
  onClose: () => void;
}

export function StaffTempPasswordModal({
  open,
  title,
  password,
  description,
  onClose,
}: StaffTempPasswordModalProps) {
  const { t } = useTranslation();

  return (
    <ResponsiveModalDrawer
      open={open}
      width={460}
      title={
        <div className="flex items-center space-x-2 text-emerald-400">
          <CheckCircle size={22} weight="fill" />
          <span className="font-bold text-base text-admin-text">{title}</span>
        </div>
      }
      onClose={onClose}
      footer={
        <div className="flex justify-end">
          <AdminButton
            type="primary"
            onClick={onClose}
            className="w-full sm:w-auto h-10 sm:h-9 rounded-xl"
          >
            Đã Lưu Mật Khẩu
          </AdminButton>
        </div>
      }
      destroyOnHidden
    >
      <div className="py-3 space-y-4">
        <p className="text-xs text-admin-text-muted leading-relaxed">
          {description}
        </p>

        <div className="p-3 rounded-xl bg-admin-surface border border-emerald-500/30 flex items-center justify-between">
          <span className="text-base font-mono font-bold text-emerald-400 tracking-wider select-all">
            {password}
          </span>
          <AdminCopyButton
            text={password}
            label={t('staffPage.copyPassword')}
            copiedLabel={t('staffPage.copied')}
            successMessage={t('staffPage.copied')}
            className="ml-3 shrink-0 rounded-lg"
          />
        </div>

        <p className="text-2xs text-amber-400/90 italic">
          * Nhân viên sẽ được yêu cầu thiết lập mật khẩu mới ngay trong lần đầu
          tiên đăng nhập.
        </p>
      </div>
    </ResponsiveModalDrawer>
  );
}
