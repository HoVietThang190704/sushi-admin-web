'use client';

import React from 'react';

export interface StartPointerListDragOptions<T> {
  event: React.PointerEvent<HTMLElement>;
  startIndex: number;
  items: T[];
  itemSelector: string;
  indexAttribute: string;
  onPreviewChange?: (reordered: T[], activeIndex: number) => void;
  onDragStateChange?: (draggedIdx: number | null, dragOverIdx: number | null) => void;
  onFinish?: (reordered: T[], hasChanged: boolean) => void;
}

/**
 * Helper dùng chung cho thao tác kéo thả sắp xếp danh sách bằng Pointer Events
 * (tương thích mượt trên cả chuột Desktop và cảm ứng Mobile).
 */
export function startPointerListDrag<T>({
  event,
  startIndex,
  items,
  itemSelector,
  indexAttribute,
  onPreviewChange,
  onDragStateChange,
  onFinish,
}: StartPointerListDragOptions<T>) {
  if (event.pointerType === 'mouse' && event.button !== 0) return;
  event.stopPropagation();

  const handleEl = event.currentTarget;
  handleEl.setPointerCapture(event.pointerId);

  let currentIndex = startIndex;
  let currentList = [...items];
  let didMove = false;

  onDragStateChange?.(startIndex, startIndex);

  const handlePointerMove = (moveEvent: PointerEvent) => {
    const targetEl = document.elementFromPoint(
      moveEvent.clientX,
      moveEvent.clientY,
    );
    const itemEl = targetEl?.closest(itemSelector) as HTMLElement | null;
    if (!itemEl) return;

    const hoverIndex = Number(itemEl.getAttribute(indexAttribute));
    if (Number.isNaN(hoverIndex) || hoverIndex === currentIndex) return;

    const updated = [...currentList];
    const [moved] = updated.splice(currentIndex, 1);
    updated.splice(hoverIndex, 0, moved);
    currentList = updated;
    currentIndex = hoverIndex;
    didMove = true;

    onPreviewChange?.(updated, hoverIndex);
    onDragStateChange?.(hoverIndex, hoverIndex);
  };

  const cleanup = () => {
    handleEl.removeEventListener('pointermove', handlePointerMove);
    handleEl.removeEventListener('pointerup', cleanup);
    handleEl.removeEventListener('pointercancel', cleanup);
    try {
      if (handleEl.hasPointerCapture(event.pointerId)) {
        handleEl.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Ignore if pointer capture was already released
    }

    onDragStateChange?.(null, null);
    onFinish?.(currentList, didMove);
  };

  handleEl.addEventListener('pointermove', handlePointerMove);
  handleEl.addEventListener('pointerup', cleanup);
  handleEl.addEventListener('pointercancel', cleanup);
}
