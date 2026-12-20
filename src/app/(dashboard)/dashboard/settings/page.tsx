'use client';

import { PaymentSettingsView } from '@/features/settings';
import { AdminPageHeader } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';

export default function SettingsPage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title={t('paymentSettingsPage.title')}
        subtitle={t('paymentSettingsPage.subtitle')}
      />
      <PaymentSettingsView />
    </div>
  );
}
