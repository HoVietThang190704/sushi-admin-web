'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Form,
  Input,
  AdminButton,
  EnvelopeSimple,
  LockSimple,
  ShieldCheck,
  Eye,
  EyeSlash,
  message,
} from '@/components/ui';
import { authApi } from '../api/auth.api';
import { useAuth } from '../context/auth-context';
import { useTranslation } from '@/lib/i18n';
import { createLoginSchema } from '../schemas/auth.schema';
import { createZodRule } from '@/lib/zod-validator';
import { getDefaultDashboardPath } from '@/config/navigation.config';

export function LoginForm() {
  const { t, locale } = useTranslation();
  const router = useRouter();
  const { user, setUser, isAuthenticated, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();

  const schema = useMemo(() => createLoginSchema(t), [t]);

  // Nếu đã đăng nhập thành công, tự động chuyển vào trang mặc định theo vai trò
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      router.replace(getDefaultDashboardPath(user?.role));
    }
  }, [authLoading, isAuthenticated, user?.role, router]);

  // Cập nhật lại thông báo lỗi validation tức thì khi người dùng chuyển đổi ngôn ngữ (VI <-> EN)
  useEffect(() => {
    const hasErrors = form.getFieldsError().some((item) => item.errors.length > 0);
    if (hasErrors) {
      form.validateFields();
    }
  }, [locale, form]);

  const onFinish = async (values: unknown) => {
    setLoading(true);

    const result = schema.safeParse(values);
    if (!result.success) {
      messageApi.error(result.error.issues[0]?.message || 'Dữ liệu không hợp lệ');
      setLoading(false);
      return;
    }

    try {
      const response = await authApi.login(result.data);
      // Cập nhật trực tiếp phiên đăng nhập vào AuthContext/TanStack Query để tránh lag/race condition
      setUser(response.user);
      router.push(getDefaultDashboardPath(response.user?.role));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t('auth.loginError');
      messageApi.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[440px] mx-auto">
      {contextHolder}

      {/* Card Container dùng token theme chuẩn & hiệu ứng shadow sang trọng */}
      <div className="relative rounded-3xl bg-admin-card/95 border border-admin-border/90 shadow-[0_16px_48px_-8px_rgba(0,0,0,0.65)] backdrop-blur-2xl p-6 sm:p-8 md:p-9 flex flex-col">
        {/* Status bar & Version indicator */}
        <div className="flex items-center justify-between mb-5">
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-admin-surface border border-admin-border/70 text-2xs font-sans text-admin-text-muted">
            <span className="w-1.5 h-1.5 rounded-full bg-admin-emerald animate-pulse" />
            <span className="font-medium tracking-wide">SYSTEM ONLINE</span>
          </div>
          <span className="text-3xs font-mono text-admin-text-dim">v1.0.0</span>
        </div>

        {/* Title & Subtitle Area */}
        <div className="mb-6">
          <h2 className="text-2xl sm:text-[26px] font-extrabold text-admin-text tracking-tight font-sans leading-tight">
            {t('auth.loginTitle')}
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-admin-text-muted font-sans leading-relaxed">
            {t('auth.loginSubtitle')}
          </p>
        </div>

        {/* Form */}
        <Form
          form={form}
          name="login_form"
          layout="vertical"
          onFinish={onFinish}
          requiredMark={false}
          size="large"
        >
          {/* Email Field */}
          <Form.Item
            name="email"
            label={
              <span className="text-xs font-semibold text-admin-text-muted font-sans">
                {t('auth.emailLabel')}
              </span>
            }
            rules={[createZodRule(schema, 'email')]}
            style={{ marginBottom: 18 }}
          >
            <Input
              prefix={<EnvelopeSimple size={18} className="text-admin-text-dim mr-2 shrink-0" />}
              placeholder={t('auth.emailPlaceholder')}
              className="h-12 rounded-xl text-base md:text-sm"
              autoComplete="email"
            />
          </Form.Item>

          {/* Password Field */}
          <Form.Item
            name="password"
            label={
              <span className="text-xs font-semibold text-admin-text-muted font-sans">
                {t('auth.passwordLabel')}
              </span>
            }
            rules={[createZodRule(schema, 'password')]}
            style={{ marginBottom: 24 }}
          >
            <Input.Password
              prefix={<LockSimple size={18} className="text-admin-text-dim mr-2 shrink-0" />}
              placeholder={t('auth.passwordPlaceholder')}
              className="h-12 rounded-xl text-base md:text-sm"
              autoComplete="current-password"
              visibilityToggle={{
                visible: showPassword,
                onVisibleChange: setShowPassword,
              }}
              iconRender={(visible) => (
                <button
                  type="button"
                  tabIndex={-1}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    setShowPassword(!showPassword);
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  className="p-1.5 flex items-center justify-center text-admin-text-dim hover:text-admin-text active:text-admin-primary cursor-pointer touch-manipulation focus:outline-none"
                  aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                >
                  {visible ? <Eye size={18} /> : <EyeSlash size={18} />}
                </button>
              )}
            />
          </Form.Item>

          {/* Submit Button dùng AdminButton chuẩn theme */}
          <Form.Item style={{ marginBottom: 0 }}>
            <AdminButton
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              className="h-12 rounded-xl text-sm font-semibold tracking-wide"
            >
              {loading ? t('auth.authenticating') : t('auth.loginButton')}
            </AdminButton>
          </Form.Item>
        </Form>

        {/* Security badge footer */}
        <div className="mt-6 pt-4 border-t border-admin-border/50 flex items-center justify-center space-x-2 text-2xs text-admin-text-dim font-sans text-center">
          <ShieldCheck size={16} className="text-admin-emerald shrink-0" />
          <span>{t('auth.cookieSecurityNotice')}</span>
        </div>
      </div>
    </div>
  );
}
