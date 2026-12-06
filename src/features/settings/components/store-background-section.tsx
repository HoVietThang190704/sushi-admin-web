'use client';

import React, { useState } from 'react';
import {
  Button,
  CdnUrlUploadBox,
  isRenderableImageUrl,
  ResponsiveModalDrawer,
  SettingRangeSlider,
  SushiCmsItemRow,
  SushiSectionCard,
} from '@/components/ui';
import { Moon, Palette, Sun } from '@phosphor-icons/react';
import { useTranslation } from '@/lib/i18n';
import { StoreBackgroundConfig } from '../types';
import {
  getJapanesePatternDataUri,
  JAPANESE_PATTERNS,
} from '../utils/japanese-patterns';
import { JapanesePatternSelector } from './japanese-pattern-selector';
import { STORE_BG_SCOPE_OPTIONS } from './store-settings-defaults';

export interface StoreBackgroundSectionProps {
  backgroundConfig: Required<StoreBackgroundConfig>;
  isEditing: boolean;
  onChangeEditing: (open: boolean) => void;
  isUploading: boolean;
  onRestoreDefault: () => void;
  onFieldChange: <K extends keyof StoreBackgroundConfig>(
    field: K,
    value: StoreBackgroundConfig[K],
  ) => void;
  onTriggerUpload: () => void;
  onUrlInputChange: (rawValue: string) => void;
  onInputPaste: (e: React.ClipboardEvent<HTMLInputElement>) => void;
}

export const StoreBackgroundSection = React.memo(
  function StoreBackgroundSection({
    backgroundConfig,
    isEditing,
    onChangeEditing,
    isUploading,
    onRestoreDefault,
    onFieldChange,
    onTriggerUpload,
    onUrlInputChange,
    onInputPaste,
  }: StoreBackgroundSectionProps) {
    const { t } = useTranslation();
    const [previewTheme, setPreviewTheme] = useState<'light' | 'dark'>('light');

    const activeBgPatternInfo =
      JAPANESE_PATTERNS.find((p) => p.id === backgroundConfig.patternPreset) ||
      JAPANESE_PATTERNS.find((p) => p.id === 'none') ||
      JAPANESE_PATTERNS[0];
    const activeScopeInfo =
      STORE_BG_SCOPE_OPTIONS.find((s) => s.id === backgroundConfig.scope) ||
      STORE_BG_SCOPE_OPTIONS[0];
    const isCustomStoreBgUrlValid = isRenderableImageUrl(
      backgroundConfig.customBgImageUrl,
    );
    const previewStorePatternStyle =
      backgroundConfig.patternPreset !== 'none' &&
      backgroundConfig.patternPreset !== 'custom'
        ? getJapanesePatternDataUri(
            backgroundConfig.patternPreset,
            0.28,
            '#d4a853',
          )
        : {};

    const isLightPreview = previewTheme === 'light';
    const liveStorePatternStyle =
      isEditing &&
      backgroundConfig.patternPreset !== 'none' &&
      backgroundConfig.patternPreset !== 'custom'
        ? getJapanesePatternDataUri(
            backgroundConfig.patternPreset,
            (backgroundConfig.patternOpacity ?? 14) / 100,
            isLightPreview ? '#b8862d' : '#d4a853',
          )
        : {};

    return (
      <>
        <SushiSectionCard
          icon={<Palette size={18} />}
          title="Ảnh Nền & Hoa Văn Toàn Cửa Hàng (Store Background)"
          description="Thêm ảnh nền không gian quán (Cloudinary CDN) hoặc hoa văn Nhật Bản chạy xuyên suốt cửa hàng, tự động phủ lớp bảo vệ chữ cho cả Chế độ Sáng & Tối."
          onRestoreDefault={onRestoreDefault}
          restoreLabel={t('storeSettingsPage.restoreDefaultBtn')}
        >
          <SushiCmsItemRow
            badge="Nền Web"
            isEditing={isEditing}
            onClick={() => onChangeEditing(true)}
            editLabel="Tùy chỉnh nền"
            thumbnail={
              <div
                className="relative w-12 h-8 rounded-md overflow-hidden border border-sushi-gold/40 shrink-0 flex items-center justify-center bg-zinc-950"
                style={
                  previewStorePatternStyle.backgroundImage
                    ? {
                        backgroundImage:
                          previewStorePatternStyle.backgroundImage,
                        backgroundSize: '28px 14px',
                      }
                    : undefined
                }
              >
                {backgroundConfig.patternPreset === 'custom' &&
                  isCustomStoreBgUrlValid && (
                    <>
                      <div
                        className="absolute inset-0 bg-cover bg-center"
                        style={{
                          backgroundImage: `url("${backgroundConfig.customBgImageUrl}")`,
                        }}
                      />
                      <div className="absolute inset-0 bg-black/45" />
                    </>
                  )}
                <span className="relative z-10 text-[10px] font-bold text-sushi-gold drop-shadow">
                  {activeBgPatternInfo.japanese.slice(0, 2)}
                </span>
              </div>
            }
            title={activeBgPatternInfo.name}
            titleBadges={
              <>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-sushi-gold/10 text-sushi-gold border border-sushi-gold/25 shrink-0">
                  {activeBgPatternInfo.japanese}
                </span>
                {backgroundConfig.patternPreset !== 'none' && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 shrink-0">
                    {activeScopeInfo.label.replace(' (Khuyên dùng)', '')}
                  </span>
                )}
              </>
            }
            subtitle={
              backgroundConfig.patternPreset === 'none'
                ? 'Đang sử dụng nền trơn tối giản mặc định • Nhấn Tùy chỉnh để tải ảnh nền cửa hàng'
                : backgroundConfig.patternPreset === 'custom'
                  ? `Lớp phủ bảo vệ chữ: ${backgroundConfig.overlayOpacity}% • Làm mờ: ${backgroundConfig.blurPx}px • Kiểu: ${backgroundConfig.imageSizing === 'repeat' ? 'Lặp vân (Repeat)' : 'Phủ khung (Cover)'}`
                  : `Độ nét hoa văn vàng kim: ${backgroundConfig.patternOpacity}% • Hiển thị: ${activeScopeInfo.label}`
            }
          />
        </SushiSectionCard>

        {isEditing && (
          <ResponsiveModalDrawer
            open={isEditing}
            onClose={() => onChangeEditing(false)}
            width={800}
            title={
              <div className="flex items-center gap-2">
                <Palette size={18} className="text-sushi-gold shrink-0" />
                <span>Ảnh Nền &amp; Hoa Văn Toàn Cửa Hàng (Store Background)</span>
              </div>
            }
          >
            <div className="space-y-4">
              {/* Live Preview */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-2xs font-semibold uppercase tracking-wider text-sushi-gold">
                    Xem trước trực tiếp trên Storefront (Live Preview)
                  </label>
                  <div className="inline-flex items-center rounded-lg border border-zinc-700 bg-zinc-900 p-0.5">
                    <button
                      type="button"
                      onClick={() => setPreviewTheme('light')}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-2xs font-medium transition-all cursor-pointer ${
                        isLightPreview
                          ? 'bg-white text-zinc-900 shadow-xs'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      <Sun size={13} weight="fill" />
                      <span>Nền Sáng (Light)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewTheme('dark')}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-2xs font-medium transition-all cursor-pointer ${
                        !isLightPreview
                          ? 'bg-zinc-800 text-amber-400 shadow-xs border border-amber-500/30'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      <Moon size={13} weight="fill" />
                      <span>Nền Tối (Dark)</span>
                    </button>
                  </div>
                </div>

                <div
                  className={`relative rounded-xl border p-4 sm:p-5 overflow-hidden transition-colors duration-300 ${
                    isLightPreview
                      ? 'bg-white border-zinc-300 text-zinc-900'
                      : 'bg-[#171921] border-amber-500/30 text-zinc-100'
                  }`}
                >
                  {liveStorePatternStyle.backgroundImage && (
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        backgroundImage: liveStorePatternStyle.backgroundImage,
                        backgroundSize: liveStorePatternStyle.backgroundSize,
                      }}
                    />
                  )}

                  {backgroundConfig.patternPreset === 'custom' &&
                    isCustomStoreBgUrlValid && (
                      <>
                        <div
                          className={`pointer-events-none absolute inset-0 ${
                            backgroundConfig.imageSizing === 'repeat'
                              ? 'bg-repeat'
                              : 'bg-cover bg-center bg-no-repeat'
                          } ${(backgroundConfig.blurPx ?? 0) > 0 ? 'scale-105' : ''}`}
                          style={{
                            backgroundImage: `url("${backgroundConfig.customBgImageUrl}")`,
                            ...(backgroundConfig.imageSizing === 'repeat'
                              ? { backgroundSize: '260px auto' }
                              : {}),
                            ...((backgroundConfig.blurPx ?? 0) > 0
                              ? { filter: `blur(${backgroundConfig.blurPx}px)` }
                              : {}),
                          }}
                        />
                        <div
                          className="pointer-events-none absolute inset-0 transition-colors duration-300"
                          style={{
                            backgroundColor: isLightPreview
                              ? '#ffffff'
                              : '#171921',
                            opacity:
                              (backgroundConfig.overlayOpacity ?? 88) / 100,
                          }}
                        />
                      </>
                    )}

                  <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1 max-w-sm">
                      <div
                        className={`text-[10px] font-bold uppercase tracking-widest ${
                          isLightPreview ? 'text-red-600' : 'text-red-400'
                        }`}
                      >
                        THỰC ĐƠN ĐẶC SẮC • お品書き
                      </div>
                      <div className="text-sm sm:text-base font-bold tracking-tight">
                        Tinh Hoa Sushi &amp; Sashimi Tươi Sống
                      </div>
                      <p
                        className={`text-2xs leading-relaxed ${
                          isLightPreview ? 'text-zinc-600' : 'text-zinc-300'
                        }`}
                      >
                        Kiểm tra độ tương phản chữ tiêu đề và thẻ món ăn bên
                        phải khi đổi Sáng/Tối.
                      </p>
                    </div>

                    <div
                      className={`flex items-center gap-3 rounded-xl border p-2.5 shadow-sm shrink-0 ${
                        isLightPreview
                          ? 'bg-white border-zinc-200/90 text-zinc-900'
                          : 'bg-[#212430] border-zinc-700/80 text-zinc-100'
                      }`}
                    >
                      <div className="size-11 rounded-lg bg-gradient-to-br from-red-500/20 to-amber-500/20 border border-amber-500/30 flex items-center justify-center text-xs font-bold text-amber-500 shrink-0">
                        鮨
                      </div>
                      <div className="min-w-0 pr-1">
                        <div className="text-xs font-semibold truncate">
                          Set Nigiri Cá Hồi Na Uy
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span
                            className={`text-xs font-bold ${
                              isLightPreview ? 'text-red-600' : 'text-red-400'
                            }`}
                          >
                            189.000đ
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-red-600 text-white text-[10px] font-medium">
                            + Chọn món
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <JapanesePatternSelector
                label="Chọn kiểu nền cửa hàng (Ảnh tải lên CDN, Hoa văn Nhật Wagara hoặc Nền trơn)"
                value={backgroundConfig.patternPreset}
                prioritizeCustomAndNone
                onChange={(presetId) =>
                  onFieldChange('patternPreset', presetId)
                }
              />

              {backgroundConfig.patternPreset === 'custom' && (
                <CdnUrlUploadBox
                  title="Tải ảnh nền cửa hàng lên Cloudinary CDN"
                  hint="Khuyến nghị ảnh ngang chất lượng cao (JPG, PNG, WEBP tối đa 5MB — tự động tối ưu tốc độ tải)."
                  url={backgroundConfig.customBgImageUrl}
                  isUploading={isUploading}
                  onTriggerUpload={onTriggerUpload}
                  onUrlChange={onUrlInputChange}
                  onPaste={onInputPaste}
                >
                  <div className="space-y-1.5">
                    <label className="text-2xs font-medium text-sushi-text-muted block">
                      Kiểu hiển thị ảnh nền
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onFieldChange('imageSizing', 'cover')}
                        className={`px-3 py-2 rounded-lg border text-left transition-all cursor-pointer ${
                          backgroundConfig.imageSizing !== 'repeat'
                            ? 'border-sushi-gold bg-sushi-gold/10 text-white'
                            : 'border-zinc-800 bg-zinc-950/70 text-sushi-text-muted hover:text-white'
                        }`}
                      >
                        <div className="text-xs font-semibold">
                          Phủ kín khung nhìn (Cover)
                        </div>
                        <div className="text-[11px] text-sushi-text-muted mt-0.5">
                          Chuẩn cho ảnh chụp không gian nhà hàng, quầy gỗ, bàn
                          tiệc
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onFieldChange('imageSizing', 'repeat')}
                        className={`px-3 py-2 rounded-lg border text-left transition-all cursor-pointer ${
                          backgroundConfig.imageSizing === 'repeat'
                            ? 'border-sushi-gold bg-sushi-gold/10 text-white'
                            : 'border-zinc-800 bg-zinc-950/70 text-sushi-text-muted hover:text-white'
                        }`}
                      >
                        <div className="text-xs font-semibold">
                          Lặp vân liền mạch (Repeat Tile)
                        </div>
                        <div className="text-[11px] text-sushi-text-muted mt-0.5">
                          Chuẩn cho ảnh vân giấy Washi Nhật, vân đá hoặc họa
                          tiết nhỏ
                        </div>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    <SettingRangeSlider
                      label="Độ đậm lớp phủ bảo vệ chữ (Overlay)"
                      value={backgroundConfig.overlayOpacity}
                      min={50}
                      max={96}
                      marks={[
                        'Rõ ảnh (55%)',
                        'Chuẩn F&B (88%)',
                        'Rất dịu (95%)',
                      ]}
                      onChange={(val) => onFieldChange('overlayOpacity', val)}
                    />
                    <SettingRangeSlider
                      label="Độ làm mờ hậu cảnh (Blur)"
                      value={backgroundConfig.blurPx}
                      unit="px"
                      min={0}
                      max={12}
                      marks={[
                        'Sắc nét (0px)',
                        'Dịu nhẹ (4px)',
                        'Mờ sâu (12px)',
                      ]}
                      onChange={(val) => onFieldChange('blurPx', val)}
                    />
                  </div>
                </CdnUrlUploadBox>
              )}

              {backgroundConfig.patternPreset !== 'none' &&
                backgroundConfig.patternPreset !== 'custom' && (
                  <div className="p-3.5 rounded-xl bg-zinc-900/80 border border-zinc-800">
                    <SettingRangeSlider
                      label="Độ sắc nét hoa văn Nhật Wagara trên trang"
                      value={backgroundConfig.patternOpacity}
                      min={5}
                      max={45}
                      marks={[
                        'Chìm tinh tế (8%)',
                        'Mặc định (14%)',
                        'Rõ nét (30%+)',
                      ]}
                      onChange={(val) => onFieldChange('patternOpacity', val)}
                    />
                  </div>
                )}

              {backgroundConfig.patternPreset !== 'none' && (
                <div className="space-y-2">
                  <label className="text-2xs font-medium text-sushi-text-muted block">
                    Phạm vi trang áp dụng nền cửa hàng
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {STORE_BG_SCOPE_OPTIONS.map((opt) => {
                      const isScopeActive = backgroundConfig.scope === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onFieldChange('scope', opt.id)}
                          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            isScopeActive
                              ? 'border-sushi-gold bg-sushi-gold/10 ring-1 ring-sushi-gold/35'
                              : 'border-zinc-800 bg-zinc-900/70 hover:border-zinc-700'
                          }`}
                        >
                          <div className="text-xs font-semibold text-sushi-text">
                            {opt.label}
                          </div>
                          <p className="text-[11px] text-sushi-text-muted mt-1 leading-snug">
                            {opt.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="pt-2 flex justify-end">
                <Button
                  type="primary"
                  onClick={() => onChangeEditing(false)}
                  className="px-5 rounded-lg text-xs font-medium"
                >
                  Xong
                </Button>
              </div>
            </div>
          </ResponsiveModalDrawer>
        )}
      </>
    );
  },
);
