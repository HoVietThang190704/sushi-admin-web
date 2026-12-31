'use client';

import React, { useState } from 'react';
import {
  AdminSectionCard,
  ArrowsClockwise,
  Button,
  Input,
  ShieldCheck,
} from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import { FooterConfig } from '../types';
import {
  DEFAULT_POLICIES_CONTENT,
  DEFAULT_PRIVACY_POLICY_CONTENT,
  DEFAULT_TERMS_CONTENT,
} from './store-settings-defaults';

type LegalPageKey = 'privacyPolicyContent' | 'termsContent' | 'policiesContent';

const LEGAL_PAGE_TABS: Array<{
  key: LegalPageKey;
  path: string;
  labelKey: 'storeSettingsPage.legalTabPrivacy' | 'storeSettingsPage.legalTabTerms' | 'storeSettingsPage.legalTabPolicies';
  defaultValue: string;
}> = [
  {
    key: 'privacyPolicyContent',
    path: '/privacy',
    labelKey: 'storeSettingsPage.legalTabPrivacy',
    defaultValue: DEFAULT_PRIVACY_POLICY_CONTENT,
  },
  {
    key: 'termsContent',
    path: '/terms',
    labelKey: 'storeSettingsPage.legalTabTerms',
    defaultValue: DEFAULT_TERMS_CONTENT,
  },
  {
    key: 'policiesContent',
    path: '/policies',
    labelKey: 'storeSettingsPage.legalTabPolicies',
    defaultValue: DEFAULT_POLICIES_CONTENT,
  },
];

export interface LegalSettingsSectionProps {
  footerConfig: Required<FooterConfig>;
  onFieldChange: <K extends keyof FooterConfig>(
    field: K,
    value: FooterConfig[K],
  ) => void;
}

export const LegalSettingsSection = React.memo(function LegalSettingsSection({
  footerConfig,
  onFieldChange,
}: LegalSettingsSectionProps) {
  const { t } = useTranslation();
  const [activeDoc, setActiveDoc] = useState<LegalPageKey>(
    'privacyPolicyContent',
  );

  const currentDoc =
    LEGAL_PAGE_TABS.find((tab) => tab.key === activeDoc) ?? LEGAL_PAGE_TABS[0];

  return (
    <div className="space-y-4 pt-1">
      <AdminSectionCard
        icon={<ShieldCheck size={18} />}
        title={t('storeSettingsPage.legalEntityTitle')}
        description={t('storeSettingsPage.legalEntityDesc')}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-2xs font-medium text-admin-text-muted block">
              {t('storeSettingsPage.businessNameLabel')}
            </label>
            <Input
              value={footerConfig.businessName}
              onChange={(e) => onFieldChange('businessName', e.target.value)}
              placeholder={t('storeSettingsPage.businessNamePlaceholder')}
              className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-admin-text"
            />
          </div>

          <div className="space-y-1">
            <label className="text-2xs font-medium text-admin-text-muted block">
              {t('storeSettingsPage.taxCodeLabel')}
            </label>
            <Input
              value={footerConfig.taxCode}
              onChange={(e) => onFieldChange('taxCode', e.target.value)}
              placeholder={t('storeSettingsPage.taxCodePlaceholder')}
              className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-admin-text"
            />
          </div>

          <div className="space-y-1 sm:col-span-2">
            <label className="text-2xs font-medium text-admin-text-muted block">
              {t('storeSettingsPage.businessAddressLabel')}
            </label>
            <Input
              value={footerConfig.businessAddress}
              onChange={(e) => onFieldChange('businessAddress', e.target.value)}
              placeholder={t('storeSettingsPage.businessAddressPlaceholder')}
              className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-admin-text"
            />
          </div>

          <div className="space-y-1">
            <label className="text-2xs font-medium text-admin-text-muted block">
              {t('storeSettingsPage.foodSafetyCertLabel')}
            </label>
            <Input
              value={footerConfig.foodSafetyCert}
              onChange={(e) => onFieldChange('foodSafetyCert', e.target.value)}
              placeholder={t('storeSettingsPage.foodSafetyCertPlaceholder')}
              className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-admin-text"
            />
          </div>

          <div className="space-y-1">
            <label className="text-2xs font-medium text-admin-text-muted block">
              {t('storeSettingsPage.legalEmailLabel')}
            </label>
            <Input
              value={footerConfig.legalEmail}
              onChange={(e) => onFieldChange('legalEmail', e.target.value)}
              placeholder={t('storeSettingsPage.legalEmailPlaceholder')}
              className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-admin-text"
            />
          </div>
        </div>
      </AdminSectionCard>

      <AdminSectionCard
        icon={<ShieldCheck size={18} />}
        title={t('storeSettingsPage.legalContentTitle')}
        description={t('storeSettingsPage.legalContentDesc')}
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {LEGAL_PAGE_TABS.map((tab) => {
                const isActive = tab.key === currentDoc.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveDoc(tab.key)}
                    className={`px-3 py-1.5 rounded-lg border text-xs transition-all cursor-pointer ${
                      isActive
                        ? 'border-admin-gold bg-admin-gold/15 text-white font-semibold'
                        : 'border-zinc-800 bg-zinc-900/80 text-admin-text-muted hover:text-white'
                    }`}
                  >
                    {t(tab.labelKey)}{' '}
                    <span className="text-[10px] opacity-70">({tab.path})</span>
                  </button>
                );
              })}
            </div>

            <Button
              htmlType="button"
              size="small"
              onClick={() =>
                onFieldChange(currentDoc.key, currentDoc.defaultValue)
              }
              icon={<ArrowsClockwise size={13} />}
              className="!text-xs"
            >
              {t('storeSettingsPage.legalRestoreTemplateBtn')}
            </Button>
          </div>

          <Input.TextArea
            rows={12}
            maxLength={20000}
            value={footerConfig[currentDoc.key]}
            onChange={(e) => onFieldChange(currentDoc.key, e.target.value)}
            placeholder={`${t('storeSettingsPage.legalTextareaPlaceholder')} ${currentDoc.path}...`}
            className="rounded-lg bg-zinc-900/90 border-zinc-700 text-xs text-admin-text font-mono leading-relaxed"
          />
        </div>
      </AdminSectionCard>
    </div>
  );
});
