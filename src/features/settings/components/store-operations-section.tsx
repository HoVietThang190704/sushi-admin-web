'use client';

import React from 'react';
import {
  CheckCircle,
  Form,
  Input,
  Storefront,
  SushiSectionCard,
  Switch,
  WarningCircle,
} from '@/components/ui';
import { PhoneCall } from '@phosphor-icons/react';
import { useTranslation } from '@/lib/i18n';
import { VIETNAM_PHONE_REGEX } from './store-settings-defaults';

export interface StoreOperationsSectionProps {
  isOrderingEnabled?: boolean;
}

export const StoreOperationsSection = React.memo(
  function StoreOperationsSection({
    isOrderingEnabled,
  }: StoreOperationsSectionProps) {
    const { t } = useTranslation();

    return (
      <div className="space-y-4 pt-1">
        <SushiSectionCard
          icon={<Storefront size={18} />}
          title={t('storeSettingsPage.storefrontSectionTitle')}
          headerRight={
            isOrderingEnabled ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-2xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
                <CheckCircle size={13} weight="fill" />
                {t('storeSettingsPage.statusReceiving')}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-2xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/25">
                <WarningCircle size={13} weight="fill" />
                {t('storeSettingsPage.statusCallOnly')}
              </span>
            )
          }
        >
          <div className="flex items-center justify-between gap-3 p-3.5 sm:p-4 rounded-xl bg-zinc-900/60 border border-sushi-border/60">
            <div className="space-y-1 min-w-0 pr-2">
              <div className="text-sm font-semibold text-sushi-text">
                {t('storeSettingsPage.allowOnlineOrderingTitle')}
              </div>
              <p className="text-xs text-sushi-text-muted leading-relaxed">
                {isOrderingEnabled
                  ? t('storeSettingsPage.allowOnlineOrderingOnDesc')
                  : t('storeSettingsPage.allowOnlineOrderingOffDesc')}
              </p>
            </div>

            <Form.Item
              name="customerOrderingEnabled"
              valuePropName="checked"
              className="mb-0 shrink-0"
            >
              <Switch
                checkedChildren={t('paymentSettingsPage.switchOn')}
                unCheckedChildren={t('paymentSettingsPage.switchOff')}
              />
            </Form.Item>
          </div>
        </SushiSectionCard>

        <SushiSectionCard
          icon={<PhoneCall size={18} />}
          title={t('storeSettingsPage.hotlineSectionTitle')}
        >
          <div className="space-y-2">
            <Form.Item
              name="contactPhone"
              label={
                <span className="font-medium text-xs sm:text-sm text-sushi-text">
                  {t('storeSettingsPage.hotlineLabel')}
                </span>
              }
              rules={[
                {
                  required: true,
                  message: 'Vui lòng nhập số điện thoại hotline',
                },
                {
                  pattern: VIETNAM_PHONE_REGEX,
                  message:
                    'Số điện thoại không hợp lệ (hỗ trợ số di động 10 số, đầu số 1800/1900 hoặc số cố định)',
                },
              ]}
              className="mb-1"
            >
              <Input
                size="large"
                placeholder={t('storeSettingsPage.hotlinePlaceholder')}
                prefix={
                  <PhoneCall
                    size={18}
                    className="text-sushi-text-muted mr-1"
                  />
                }
                className="w-full sm:max-w-md h-11 rounded-xl bg-zinc-900/80 border-sushi-border text-sushi-text"
              />
            </Form.Item>
            <p className="text-2xs sm:text-xs text-sushi-text-muted leading-relaxed">
              {t('storeSettingsPage.hotlineHint')}
            </p>
          </div>
        </SushiSectionCard>
      </div>
    );
  },
);
