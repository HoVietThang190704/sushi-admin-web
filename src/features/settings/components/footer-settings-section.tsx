'use client';

import React from 'react';
import {
  Button,
  CdnUrlUploadBox,
  Input,
  isRenderableImageUrl,
  ResponsiveModalDrawer,
  SettingRangeSlider,
  SushiCmsItemRow,
  SushiSectionCard,
} from '@/components/ui';
import { Palette } from '@phosphor-icons/react';
import { useTranslation } from '@/lib/i18n';
import { FooterConfig } from '../types';
import {
  FOOTER_COLOR_PRESETS,
  getJapanesePatternDataUri,
  JAPANESE_PATTERNS,
} from '../utils/japanese-patterns';
import { JapanesePatternSelector } from './japanese-pattern-selector';
import { FooterBlockKey } from './store-settings-defaults';

export interface FooterSettingsSectionProps {
  footerConfig: Required<FooterConfig>;
  editingFooterBlock: FooterBlockKey | null;
  onChangeEditingFooterBlock: (key: FooterBlockKey | null) => void;
  isUploading: boolean;
  onRestoreDefault: () => void;
  onFieldChange: <K extends keyof FooterConfig>(
    field: K,
    value: FooterConfig[K],
  ) => void;
  onTriggerUpload: () => void;
  onUrlInputChange: (rawValue: string) => void;
  onInputPaste: (e: React.ClipboardEvent<HTMLInputElement>) => void;
}

export const FooterSettingsSection = React.memo(function FooterSettingsSection({
  footerConfig,
  editingFooterBlock,
  onChangeEditingFooterBlock,
  isUploading,
  onRestoreDefault,
  onFieldChange,
  onTriggerUpload,
  onUrlInputChange,
  onInputPaste,
}: FooterSettingsSectionProps) {
  const { t } = useTranslation();

  const activePatternInfo =
    JAPANESE_PATTERNS.find((p) => p.id === footerConfig.patternPreset) ||
    JAPANESE_PATTERNS[0];
  const previewPatternStyle =
    footerConfig.patternPreset !== 'none' &&
    footerConfig.patternPreset !== 'custom'
      ? getJapanesePatternDataUri(
          footerConfig.patternPreset,
          (footerConfig.patternOpacity ?? 16) / 100,
          '#d4a853',
        )
      : {};

  const isCustomUrlValid = isRenderableImageUrl(footerConfig.customBgImageUrl);
  const livePatternStyle =
    editingFooterBlock === 'background' &&
    footerConfig.patternPreset !== 'none' &&
    footerConfig.patternPreset !== 'custom'
      ? getJapanesePatternDataUri(
          footerConfig.patternPreset,
          (footerConfig.patternOpacity ?? 16) / 100,
          '#d4a853',
        )
      : {};

  return (
    <>
      <SushiSectionCard
        icon={<Palette size={18} />}
        title="Chân Trang & Hoa Văn Nhật Bản (Footer Background & Content)"
        description={t('storeSettingsPage.footerSettingsDesc')}
        onRestoreDefault={onRestoreDefault}
        restoreLabel={t('storeSettingsPage.restoreDefaultBtn')}
      >
        <div className="space-y-2.5">
          <SushiCmsItemRow
            badge="Nền #1"
            isEditing={editingFooterBlock === 'background'}
            onClick={() => onChangeEditingFooterBlock('background')}
            editLabel="Chọn hoa văn"
            thumbnail={
              <div
                className="relative w-12 h-8 rounded-md overflow-hidden border border-sushi-gold/40 shrink-0 flex items-center justify-center"
                style={{
                  backgroundColor: footerConfig.bgColor,
                  ...(previewPatternStyle.backgroundImage
                    ? {
                        backgroundImage: previewPatternStyle.backgroundImage,
                        backgroundSize: '28px 14px',
                      }
                    : {}),
                }}
              >
                <span className="text-[10px] font-bold text-sushi-gold drop-shadow">
                  {activePatternInfo.japanese.slice(0, 2)}
                </span>
              </div>
            }
            title={`Hoa Văn & Màu Nền Chân Trang (${activePatternInfo.name})`}
            titleBadges={
              <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-sushi-gold/10 text-sushi-gold border border-sushi-gold/25 shrink-0">
                {activePatternInfo.japanese}
              </span>
            }
            subtitle={`Màu nền: ${footerConfig.bgColor} • Độ nét hoa văn: ${footerConfig.patternOpacity}%`}
          />

          <SushiCmsItemRow
            badge="Nội dung #2"
            isEditing={editingFooterBlock === 'content'}
            onClick={() => onChangeEditingFooterBlock('content')}
            editLabel={t('storeSettingsPage.editBtn')}
            title="Thông Tin Giới Thiệu, Giờ Phục Vụ & Bản Quyền"
            subtitle={`${footerConfig.openingDays} (${footerConfig.openingHours}) • ${footerConfig.addressNote}`}
          />
        </div>
      </SushiSectionCard>

      {editingFooterBlock && (
        <ResponsiveModalDrawer
          open={!!editingFooterBlock}
          onClose={() => onChangeEditingFooterBlock(null)}
          width={780}
          title={
            <div className="flex items-center gap-2">
              <Palette size={18} className="text-sushi-gold shrink-0" />
              <span>
                {editingFooterBlock === 'background'
                  ? 'Hoa Văn Truyền Thống Nhật Bản & Màu Nền Footer'
                  : 'Nội Dung Chân Trang & Thời Gian Phục Vụ'}
              </span>
            </div>
          }
        >
          <div className="space-y-4">
            {editingFooterBlock === 'background' && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-2xs font-semibold uppercase tracking-wider text-sushi-gold block">
                    Xem trước trực tiếp nền Footer (Live Preview)
                  </label>
                  <div
                    className="relative rounded-xl border border-amber-500/30 p-4 sm:p-5 overflow-hidden shadow-inner"
                    style={{
                      backgroundColor: footerConfig.bgColor,
                      ...(livePatternStyle.backgroundImage
                        ? {
                            backgroundImage: livePatternStyle.backgroundImage,
                            backgroundSize: livePatternStyle.backgroundSize,
                          }
                        : {}),
                    }}
                  >
                    {footerConfig.patternPreset === 'custom' &&
                      isCustomUrlValid && (
                        <>
                          <div
                            className="pointer-events-none absolute inset-0 bg-cover bg-center"
                            style={{
                              backgroundImage: `url("${footerConfig.customBgImageUrl}")`,
                            }}
                          />
                          <div
                            className="pointer-events-none absolute inset-0"
                            style={{
                              backgroundColor: footerConfig.bgColor,
                              opacity:
                                (footerConfig.overlayOpacity ?? 82) / 100,
                            }}
                          />
                        </>
                      )}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/[0.02] via-transparent to-black/25" />

                    <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1 max-w-md">
                        <div className="text-sm font-bold tracking-wider text-amber-400">
                          HANBI SUSHI • 伝統江戸寿司
                        </div>
                        <p className="text-2xs text-zinc-300 line-clamp-2 leading-relaxed">
                          {footerConfig.brandDescription}
                        </p>
                      </div>
                      <div className="text-2xs text-zinc-300 space-y-0.5 shrink-0 border-t sm:border-t-0 border-white/10 pt-2 sm:pt-0">
                        <div className="font-semibold text-white">
                          {footerConfig.openingDays}
                        </div>
                        <div>{footerConfig.openingHours}</div>
                      </div>
                    </div>
                  </div>
                </div>

                <JapanesePatternSelector
                  value={footerConfig.patternPreset}
                  thumbBgColor={footerConfig.bgColor}
                  onChange={(presetId) =>
                    onFieldChange('patternPreset', presetId)
                  }
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="space-y-2">
                    <label className="text-2xs font-medium text-sushi-text-muted block">
                      Tông màu nền chủ đạo (Japanese Dark Lacquer)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {FOOTER_COLOR_PRESETS.map((preset) => {
                        const isColorActive =
                          footerConfig.bgColor.toLowerCase() ===
                          preset.hex.toLowerCase();
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => onFieldChange('bgColor', preset.hex)}
                            className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-2xs transition-all cursor-pointer ${
                              isColorActive
                                ? 'border-sushi-gold bg-sushi-gold/15 text-white font-semibold'
                                : 'border-zinc-800 bg-zinc-900/80 text-sushi-text-muted hover:text-white'
                            }`}
                          >
                            <span
                              className="size-3.5 rounded-full border border-white/25 shrink-0"
                              style={{ backgroundColor: preset.hex }}
                            />
                            <span>{preset.name}</span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-2xs text-sushi-text-muted">
                        Hoặc chọn màu / mã Hex:
                      </span>
                      <input
                        type="color"
                        value={
                          /^#[0-9a-fA-F]{6}$/.test(footerConfig.bgColor)
                            ? footerConfig.bgColor
                            : '#0b0e14'
                        }
                        onChange={(e) =>
                          onFieldChange('bgColor', e.target.value)
                        }
                        className="h-8 w-10 rounded-lg border border-zinc-700 bg-zinc-950 p-0.5 cursor-pointer"
                        title="Bảng chọn màu tự do"
                      />
                      <Input
                        value={footerConfig.bgColor}
                        onChange={(e) =>
                          onFieldChange('bgColor', e.target.value)
                        }
                        placeholder="#0b0e14"
                        className="w-28 h-8 rounded-lg bg-zinc-950 border-zinc-700 text-xs text-sushi-text font-mono"
                      />
                    </div>
                  </div>

                  {footerConfig.patternPreset !== 'none' &&
                    footerConfig.patternPreset !== 'custom' && (
                      <SettingRangeSlider
                        label="Độ sắc nét hoa văn vàng kim"
                        value={footerConfig.patternOpacity}
                        min={6}
                        max={45}
                        marks={[
                          'Chìm tinh tế (8%)',
                          'Mặc định (16%)',
                          'Rõ nét (35%+)',
                        ]}
                        onChange={(val) =>
                          onFieldChange('patternOpacity', val)
                        }
                      />
                    )}
                </div>

                {footerConfig.patternPreset === 'custom' && (
                  <CdnUrlUploadBox
                    title="Tải ảnh nền Footer lên Cloudinary CDN"
                    url={footerConfig.customBgImageUrl}
                    isUploading={isUploading}
                    onTriggerUpload={onTriggerUpload}
                    onUrlChange={onUrlInputChange}
                    onPaste={onInputPaste}
                  >
                    <SettingRangeSlider
                      label="Độ tối lớp phủ bảo vệ chữ (Overlay Opacity)"
                      value={footerConfig.overlayOpacity}
                      min={30}
                      max={95}
                      onChange={(val) => onFieldChange('overlayOpacity', val)}
                    />
                  </CdnUrlUploadBox>
                )}
              </div>
            )}

            {editingFooterBlock === 'content' && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-2xs font-medium text-sushi-text-muted block">
                    Đoạn giới thiệu thương hiệu (dưới Logo Hanbi Sushi)
                  </label>
                  <Input.TextArea
                    rows={3}
                    value={footerConfig.brandDescription}
                    onChange={(e) =>
                      onFieldChange('brandDescription', e.target.value)
                    }
                    placeholder="Nhập mô tả ngắn dưới logo ở chân trang..."
                    className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-sushi-text"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-2xs font-medium text-sushi-text-muted block">
                      Ngày mở cửa
                    </label>
                    <Input
                      value={footerConfig.openingDays}
                      onChange={(e) =>
                        onFieldChange('openingDays', e.target.value)
                      }
                      placeholder="VD: Thứ Hai - Chủ Nhật"
                      className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-sushi-text"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-2xs font-medium text-sushi-text-muted block">
                      Khung giờ phục vụ
                    </label>
                    <Input
                      value={footerConfig.openingHours}
                      onChange={(e) =>
                        onFieldChange('openingHours', e.target.value)
                      }
                      placeholder="VD: 10:00 - 22:00 hàng ngày"
                      className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-sushi-text"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-2xs font-medium text-sushi-text-muted block">
                      Ghi chú nhận đơn cuối ngày
                    </label>
                    <Input
                      value={footerConfig.closingNote}
                      onChange={(e) =>
                        onFieldChange('closingNote', e.target.value)
                      }
                      placeholder="VD: (Nhận đơn giao hàng đến 21:30)"
                      className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-sushi-text"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-2xs font-medium text-sushi-text-muted block">
                    Thông tin khu vực / Chi nhánh giao hàng
                  </label>
                  <Input
                    value={footerConfig.addressNote}
                    onChange={(e) =>
                      onFieldChange('addressNote', e.target.value)
                    }
                    placeholder="VD: Giao hàng tận nơi tại các chi nhánh khu vực TP. Hồ Chí Minh"
                    className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-sushi-text"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-2xs font-medium text-sushi-text-muted block">
                    Dòng bản quyền (Copyright dưới đáy trang)
                  </label>
                  <Input
                    value={footerConfig.copyrightText}
                    onChange={(e) =>
                      onFieldChange('copyrightText', e.target.value)
                    }
                    placeholder="VD: © 2026 HANBI SUSHI Platform. All rights reserved."
                    className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-sushi-text"
                  />
                </div>
              </div>
            )}

            <div className="pt-2 flex justify-end">
              <Button
                type="primary"
                onClick={() => onChangeEditingFooterBlock(null)}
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
});
