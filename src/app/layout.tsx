import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono, Lora } from 'next/font/google';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { ConfigProvider, App } from 'antd';
import { antdThemeConfig } from '@/lib/theme';
import { AntdAppBridge } from '@/components/ui';
import { I18nProvider } from '@/lib/i18n';
import { QueryProvider } from '@/providers/query-provider';
import { AuthProvider } from '@/features/auth';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const loraSerif = Lora({
  weight: ['500', '600'],
  subsets: ['latin', 'vietnamese'],
  variable: '--font-lora',
  display: 'swap',
  preload: false,
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  title: 'Sushi Platform - Quản Trị Hệ Thống',
  description: 'Trang quản trị chuỗi nhà hàng Sushi & Bếp trung tâm',
  icons: {
    icon: '/logo.png',
    apple: '/logo.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" className={`${geistSans.variable} ${geistMono.variable} ${loraSerif.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-admin-bg text-admin-text antialiased font-sans overflow-x-clip">
        <AntdRegistry>
          <ConfigProvider theme={antdThemeConfig}>
            <App>
              <AntdAppBridge />
              <I18nProvider>
                <QueryProvider>
                  <AuthProvider>{children}</AuthProvider>
                </QueryProvider>
              </I18nProvider>
            </App>
          </ConfigProvider>
        </AntdRegistry>
      </body>
    </html>
  );
}
