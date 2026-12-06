'use client';

import { LanguageSwitcher } from '@/lib/i18n';

export function LanguageToggle({ className = '' }: { className?: string }) {
  return <LanguageSwitcher variant="pill" className={className} />;
}
