'use client';

import { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export interface UseScrollVisibilityOptions {
  /** Luôn hiển thị khi cuộn gần đầu trang (px). Mặc định: 30 */
  topThreshold?: number;
  /** Ngưỡng cuộn xuống để ẩn (px). Mặc định: 12 */
  hideDelta?: number;
  /** Ngưỡng cuộn lên để hiện lại (px). Mặc định: 8 */
  showDelta?: number;
}

/**
 * Hook quản lý trạng thái ẩn/hiện đồng bộ theo hướng cuộn trang (dùng cho AdminBottomNav & SushiFloatingButton).
 * Tự động reset về hiển thị khi chuyển route.
 */
export function useScrollVisibility({
  topThreshold = 30,
  hideDelta = 12,
  showDelta = 8,
}: UseScrollVisibilityOptions = {}): boolean {
  const pathname = usePathname();
  const [isVisible, setIsVisible] = useState(true);
  const [prevPath, setPrevPath] = useState(pathname);
  const lastScrollY = useRef(0);

  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setIsVisible(true);
  }

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let rafId: number | null = null;
    lastScrollY.current = window.scrollY;

    const handleScroll = () => {
      if (rafId !== null) return;

      rafId = window.requestAnimationFrame(() => {
        const currentScrollY = window.scrollY;
        const diff = currentScrollY - lastScrollY.current;

        if (currentScrollY <= topThreshold) {
          setIsVisible(true);
          lastScrollY.current = Math.max(0, currentScrollY);
          rafId = null;
          return;
        }

        // Bỏ qua overscroll âm trên iOS Safari
        if (currentScrollY < 0) {
          rafId = null;
          return;
        }

        if (diff > hideDelta) {
          setIsVisible(false);
          lastScrollY.current = currentScrollY;
        } else if (diff < -showDelta) {
          setIsVisible(true);
          lastScrollY.current = currentScrollY;
        }

        rafId = null;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [topThreshold, hideDelta, showDelta]);

  return isVisible;
}
