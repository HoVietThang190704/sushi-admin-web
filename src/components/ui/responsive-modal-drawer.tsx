'use client';

import React, { useEffect, useId } from 'react';
import { Modal, Drawer } from 'antd';
import { X } from '@phosphor-icons/react';
import { useIsMobile } from '@/lib/hooks/use-is-mobile';
import { useTranslation } from '@/lib/i18n';
import { ADMIN_COLORS } from '@/lib/theme';

const activeScrollLockIds = new Set<string>();

function acquireViewportScrollLock(lockId: string): void {
  if (typeof document === 'undefined') return;
  activeScrollLockIds.add(lockId);
  document.documentElement.setAttribute('data-admin-scroll-locked', 'true');
}

function releaseViewportScrollLock(lockId: string): void {
  if (typeof document === 'undefined') return;
  activeScrollLockIds.delete(lockId);

  if (activeScrollLockIds.size === 0) {
    document.documentElement.removeAttribute('data-admin-scroll-locked');
  }
}

export interface ResponsiveModalDrawerProps {
  open: boolean;
  onClose?: () => void;
  title: React.ReactNode;
  children: React.ReactNode;
  width?: number | string;
  destroyOnHidden?: boolean;
  destroyOnClose?: boolean;
  className?: string;
  maxHeight?: string;
  footer?: React.ReactNode;
  closable?: boolean;
  maskClosable?: boolean;
  keyboard?: boolean;
  centered?: boolean;
}

export function ResponsiveModalDrawer({
  open,
  onClose,
  title,
  children,
  width = 520,
  destroyOnHidden,
  destroyOnClose,
  className,
  maxHeight,
  footer,
  closable = true,
  maskClosable = true,
  keyboard = true,
  centered = true,
}: ResponsiveModalDrawerProps) {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const lockId = useId();
  const shouldDestroy = destroyOnHidden ?? destroyOnClose ?? true;
  const drawerMaxHeight = maxHeight ?? '90vh';
  const desktopBodyMaxHeight = maxHeight
    ? `calc(${maxHeight} - 124px)`
    : 'calc(92vh - 124px)';

  useEffect(() => {
    if (!open) return;
    acquireViewportScrollLock(lockId);
    return () => {
      releaseViewportScrollLock(lockId);
    };
  }, [open, lockId]);

  // Desktop (>= 768px): Căn giữa màn hình, ghim Header/Footer và chỉ cuộn gọn phần thân bên trong khi màn hình thấp
  if (!isMobile) {
    return (
      <Modal
        title={title}
        open={open}
        onCancel={onClose}
        closable={closable}
        mask={{ closable: maskClosable }}
        keyboard={keyboard}
        centered={centered}
        footer={footer ?? null}
        destroyOnHidden={shouldDestroy}
        width={width}
        styles={{
          body: {
            maxHeight: desktopBodyMaxHeight,
            overflowY: 'auto',
            overflowX: 'hidden',
          },
        }}
        className={`[&_.ant-modal-body]:admin-thin-scrollbar ${className || ''}`}
      >
        {children}
      </Modal>
    );
  }

  // Mobile (< 768px): Bottom Sheet Drawer vuốt từ đáy màn hình lên phong cách hiện đại
  return (
    <Drawer
      open={open}
      onClose={closable ? onClose : undefined}
      mask={{ closable: maskClosable }}
      keyboard={keyboard}
      placement="bottom"
      closable={false}
      size="auto"
      destroyOnHidden={shouldDestroy}
      styles={{
        wrapper: { maxHeight: drawerMaxHeight },
        section: {
          borderTopLeftRadius: '24px',
          borderTopRightRadius: '24px',
          overflow: 'hidden',
          maxHeight: drawerMaxHeight,
          backgroundColor: ADMIN_COLORS.card,
        },
        body: {
          padding: 0,
          display: 'flex',
          flexDirection: 'column',
          maxHeight: drawerMaxHeight,
          backgroundColor: ADMIN_COLORS.card,
        },
      }}
      className={`rounded-t-3xl overflow-hidden [&_.ant-drawer-content]:bg-admin-card [&_.ant-drawer-section]:bg-admin-card [&_.ant-drawer-body]:bg-admin-card ${className || ''}`}
    >
      {/* Sticky Mobile Header with Pill handle & Close X */}
      <div className="sticky top-0 z-20 bg-admin-card/95 backdrop-blur-md px-5 pt-3 pb-3 border-b border-admin-border/80 shrink-0">
        <div className="w-10 h-1 bg-zinc-600/80 rounded-full mx-auto mb-2.5" />
        <div className="flex items-start justify-between gap-3">
          <div className="font-bold text-base text-admin-text tracking-wide min-w-0 flex-1">
            {title}
          </div>
          {closable && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label={t('dashboard.closeBtn')}
              className="w-8 h-8 rounded-full flex items-center justify-center text-admin-text-muted hover:text-white hover:bg-admin-surface transition-colors shrink-0 cursor-pointer"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="p-5 overflow-y-auto flex-1 overscroll-contain">
        {children}
      </div>

      {/* Optional Sticky Bottom Footer */}
      {footer && (
        <div className="sticky bottom-0 z-20 bg-admin-card/95 backdrop-blur-md px-5 py-3 border-t border-admin-border/80 shrink-0">
          {footer}
        </div>
      )}
    </Drawer>
  );
}
