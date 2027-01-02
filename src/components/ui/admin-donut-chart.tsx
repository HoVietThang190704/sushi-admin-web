'use client';

import React, { useMemo } from 'react';

export interface AdminDonutSegment {
  key: string;
  value: number;
  stroke: string;
}

export interface AdminDonutChartProps {
  segments: AdminDonutSegment[];
  total: number;
  centerValue?: React.ReactNode;
  centerSubLabel: string;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export function AdminDonutChart({
  segments,
  total,
  centerValue,
  centerSubLabel,
  size = 148,
  strokeWidth = 20,
  className = '',
}: AdminDonutChartProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const computedSegments = useMemo(() => {
    if (total <= 0) return [];
    let accumulatedRatio = 0;
    return segments
      .filter((seg) => seg.value > 0)
      .map((seg) => {
        const ratio = seg.value / total;
        const dashLength = ratio * circumference;
        const dashOffset = -accumulatedRatio * circumference;
        accumulatedRatio += ratio;
        return {
          ...seg,
          dashLength,
          dashOffset,
        };
      });
  }, [segments, total, circumference]);

  return (
    <div
      className={`relative shrink-0 mx-auto ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        role="img"
        aria-label={centerSubLabel}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={strokeWidth}
        />
        {computedSegments.map((seg) => (
          <circle
            key={seg.key}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={seg.stroke}
            strokeWidth={strokeWidth}
            strokeDasharray={`${seg.dashLength} ${circumference}`}
            strokeDashoffset={seg.dashOffset}
            strokeLinecap="butt"
            className="transition-all duration-500 ease-out"
          />
        ))}
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
        <span className="text-lg sm:text-xl font-mono font-bold text-admin-text leading-none">
          {centerValue ?? total.toLocaleString('vi-VN')}
        </span>
        <span className="mt-1 text-[10px] font-mono uppercase tracking-wider text-admin-text-dim truncate max-w-full">
          {centerSubLabel}
        </span>
      </div>
    </div>
  );
}
