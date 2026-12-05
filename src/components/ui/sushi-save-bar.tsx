'use client';

import React, { useEffect, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { FloppyDisk } from '@phosphor-icons/react';
import { SushiButton } from './index';

export interface SushiSaveBarProps {
  /** Hàm gọi khi bấm nút chính hoặc nhấn Ctrl+S / Cmd+S (khi enableShortcut = true) */
  onSave: () => void;
  /** Nhãn nút chính */
  saveLabel: React.ReactNode;
  /** Trạng thái đang xử lý */
  loading?: boolean;
  /** Vô hiệu hóa nút chính */
  disabled?: boolean;
  /** Icon tùy chỉnh cho nút chính (mặc định là FloppyDisk) */
  icon?: React.ReactNode;
  /** Nút phụ bên trái nút chính (VD: Xuất kho, Xuất Excel...) */
  extra?: React.ReactNode;
  /** Bật phím tắt Ctrl+S / Cmd+S để lưu nhanh (mặc định: true) */
  enableShortcut?: boolean;
  /** Chỉ hiển thị thanh nổi trên Desktop (dùng cho các trang đã có SushiFloatingButton trên Mobile) */
  desktopOnly?: boolean;
}

const emptySubscribe = () => () => {};

/**
 * Thanh Action / Save Bar nổi (Floating Glass Bar) trên Desktop + nút chuẩn trên Mobile.
 * - Trên Desktop (md+): ghim nổi gọn gàng ở góc dưới bên phải qua Portal để không bị cắt bởi
 *   container overflow và không chiếm chiều cao màn hình.
 * - Trên Mobile (< md): hiển thị nút full-width cuối form (trừ khi bật `desktopOnly`).
 */
export function SushiSaveBar({
  onSave,
  saveLabel,
  loading = false,
  disabled = false,
  icon,
  extra,
  enableShortcut = true,
  desktopOnly = false,
}: SushiSaveBarProps) {
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  useEffect(() => {
    if (!enableShortcut || disabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (!loading && !disabled) {
          onSave();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enableShortcut, disabled, loading, onSave]);

  const resolvedIcon = icon ?? <FloppyDisk size={17} weight="bold" />;

  const desktopBar =
    isMounted && typeof document !== 'undefined'
      ? createPortal(
          <div className="hidden md:flex fixed bottom-5 right-6 z-40 items-center gap-2.5 p-2 rounded-2xl bg-[#141519]/92 backdrop-blur-xl border border-sushi-border/90 shadow-[0_12px_36px_rgba(0,0,0,0.55)]">
            {extra}

            <SushiButton
              type="primary"
              htmlType="button"
              size="middle"
              loading={loading}
              disabled={disabled}
              onClick={onSave}
              icon={resolvedIcon}
              className="h-9 px-4 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2"
            >
              {saveLabel}
            </SushiButton>
          </div>,
          document.body,
        )
      : null;

  if (desktopOnly) {
    return desktopBar;
  }

  return (
    <>
      {desktopBar}

      {/* Mobile inline Save button */}
      <div className="md:hidden pt-3">
        <SushiButton
          type="primary"
          htmlType="submit"
          size="large"
          loading={loading}
          disabled={disabled}
          icon={resolvedIcon}
          className="w-full h-12 rounded-xl text-sm flex items-center justify-center gap-2"
        >
          {saveLabel}
        </SushiButton>
      </div>
    </>
  );
}
