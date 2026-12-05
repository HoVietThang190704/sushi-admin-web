'use client';

import React from 'react';
import {
  JAPANESE_PATTERNS,
  JapanesePatternInfo,
  getJapanesePatternDataUri,
} from '../utils/japanese-patterns';

export interface JapanesePatternSelectorProps {
  label?: string;
  value?: string;
  thumbBgColor?: string;
  prioritizeCustomAndNone?: boolean;
  onChange: (presetId: JapanesePatternInfo['id']) => void;
}

/**
 * Bộ chọn Họa tiết Hoa văn Nhật Bản (Wagara) & Chế độ Ảnh nền CDN dùng chung
 * cho cả Cấu hình Nền Toàn Cửa Hàng và Cấu hình Nền Chân Trang (Footer).
 */
export function JapanesePatternSelector({
  label = 'Chọn họa tiết hoa văn Nhật Bản truyền thống (Wagara Pattern)',
  value,
  thumbBgColor = '#0b0e14',
  prioritizeCustomAndNone = false,
  onChange,
}: JapanesePatternSelectorProps) {
  const orderedPatterns = React.useMemo(() => {
    if (!prioritizeCustomAndNone) return JAPANESE_PATTERNS;
    return [
      ...JAPANESE_PATTERNS.filter((p) => p.id === 'custom' || p.id === 'none'),
      ...JAPANESE_PATTERNS.filter((p) => p.id !== 'custom' && p.id !== 'none'),
    ];
  }, [prioritizeCustomAndNone]);

  return (
    <div className="space-y-2">
      {label && (
        <label className="text-2xs font-medium text-sushi-text-muted block">
          {label}
        </label>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {orderedPatterns.map((pat) => {
          const isSelected = value === pat.id;
          const thumbPattern =
            pat.id !== 'none' && pat.id !== 'custom'
              ? getJapanesePatternDataUri(pat.id, 0.32, '#d4a853')
              : {};

          return (
            <button
              key={pat.id}
              type="button"
              onClick={() => onChange(pat.id)}
              className={`flex items-center gap-3 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'bg-sushi-gold/10 border-sushi-gold ring-1 ring-sushi-gold/40'
                  : 'bg-zinc-900/70 border-zinc-800 hover:border-zinc-700'
              }`}
            >
              <div
                className="w-12 h-12 rounded-lg border border-amber-500/30 shrink-0 flex items-center justify-center overflow-hidden"
                style={{
                  backgroundColor: thumbBgColor,
                  ...(thumbPattern.backgroundImage
                    ? {
                        backgroundImage: thumbPattern.backgroundImage,
                        backgroundSize:
                          pat.id === 'seigaiha' ? '36px 18px' : '28px 28px',
                      }
                    : {}),
                }}
              >
                <span className="text-2xs font-bold text-amber-400/90 drop-shadow">
                  {pat.japanese.slice(0, 2)}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-semibold text-sushi-text truncate">
                    {pat.name}
                  </span>
                  <span className="text-[10px] font-medium text-sushi-gold shrink-0">
                    {pat.japanese}
                  </span>
                </div>
                <p className="text-[11px] text-sushi-text-muted line-clamp-2 mt-0.5 leading-snug">
                  {pat.meaning}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
