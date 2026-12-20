import { ThemeConfig, theme } from 'antd';

/**
 * Centralized Design Tokens for Sushi Platform
 * Obsidian Editorial & Architectural Dark POS Theme
 */
export const ADMIN_COLORS = {
  primary: '#dc2626',
  primaryHover: '#ef4444',
  primaryDark: '#991b1b',

  bg: '#0c0d0f',
  surface: '#18191d',
  card: '#131417',
  cardHover: '#1d1f24',

  border: '#262830',
  borderSubtle: '#1c1e24',

  text: '#f4f4f5',
  textMuted: '#a1a1aa',
  textDim: '#71717a',

  gold: '#e5a93c',
  emerald: '#10b981',
} as const;

export const ADMIN_TYPO = {
  fontFamily: 'var(--font-sans)',
  fontFamilyMono: 'var(--font-mono)',
  fontSize: {
    xs: 12,
    sm: 13,
    base: 15,
    lg: 17,
    xl: 20,
    xxl: 24,
  },
} as const;

export const antdThemeConfig: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  token: {
    colorPrimary: ADMIN_COLORS.primary,
    controlItemBgActive: '#22242b',
    controlItemBgHover: ADMIN_COLORS.cardHover,
    colorBgBase: ADMIN_COLORS.bg,
    colorBgContainer: ADMIN_COLORS.surface,
    colorBgElevated: ADMIN_COLORS.card,
    colorBorder: ADMIN_COLORS.border,
    colorBorderSecondary: ADMIN_COLORS.borderSubtle,
    colorText: ADMIN_COLORS.text,
    colorTextSecondary: ADMIN_COLORS.textMuted,
    colorTextTertiary: ADMIN_COLORS.textDim,
    colorTextPlaceholder: ADMIN_COLORS.textDim,
    borderRadius: 8,
    fontFamily: ADMIN_TYPO.fontFamily,
    fontSize: 13,
  },
  components: {
    Card: {
      colorBgContainer: ADMIN_COLORS.card,
      colorBorderSecondary: ADMIN_COLORS.border,
    },
    Table: {
      colorBgContainer: ADMIN_COLORS.card,
      borderColor: ADMIN_COLORS.border,
      headerBg: ADMIN_COLORS.surface,
      headerColor: ADMIN_COLORS.textMuted,
      fontSize: 13,
    },
    Input: {
      colorBgContainer: ADMIN_COLORS.surface,
      colorBorder: ADMIN_COLORS.border,
      colorTextPlaceholder: '#71717a',
      activeBorderColor: '#525665',
      hoverBorderColor: '#3f424e',
      fontSize: 13,
    },
    Select: {
      colorBgContainer: ADMIN_COLORS.surface,
      colorBgElevated: ADMIN_COLORS.card,
      colorBorder: ADMIN_COLORS.border,
      colorText: ADMIN_COLORS.text,
      colorTextPlaceholder: '#71717a',
      optionSelectedBg: '#22242b',
      optionSelectedColor: '#ffffff',
      optionActiveBg: ADMIN_COLORS.cardHover,
      activeBorderColor: '#525665',
      hoverBorderColor: '#3f424e',
      borderRadius: 8,
      fontSize: 13,
    },
    Button: {
      colorPrimary: ADMIN_COLORS.primary,
      colorPrimaryHover: ADMIN_COLORS.primaryHover,
      colorPrimaryActive: ADMIN_COLORS.primaryDark,
      defaultBg: ADMIN_COLORS.surface,
      defaultBorderColor: ADMIN_COLORS.border,
      defaultColor: ADMIN_COLORS.text,
      defaultHoverBg: ADMIN_COLORS.cardHover,
      defaultHoverBorderColor: '#3f424e',
      defaultHoverColor: '#ffffff',
      defaultShadow: 'none',
      primaryShadow: 'none',
      dangerShadow: 'none',
      borderRadius: 8,
      fontSize: 13,
    },
    Menu: {
      itemBg: 'transparent',
      itemColor: ADMIN_COLORS.textMuted,
      itemHoverBg: ADMIN_COLORS.cardHover,
      itemHoverColor: ADMIN_COLORS.text,
      itemSelectedBg: '#1d1f25',
      itemSelectedColor: '#ffffff',
      itemBorderRadius: 7,
      itemMarginInline: 8,
      itemMarginBlock: 2,
      iconSize: 17,
      subMenuItemBg: 'transparent',
      darkItemBg: 'transparent',
      darkItemSelectedBg: '#1d1f25',
      darkItemSelectedColor: '#ffffff',
      darkItemHoverBg: ADMIN_COLORS.cardHover,
      darkItemColor: ADMIN_COLORS.textMuted,
      darkItemHoverColor: ADMIN_COLORS.text,
      darkSubMenuItemBg: 'transparent',
    },
    Layout: {
      siderBg: '#101114',
      headerBg: '#0c0d0f',
      bodyBg: ADMIN_COLORS.bg,
      triggerBg: ADMIN_COLORS.surface,
      triggerColor: ADMIN_COLORS.textMuted,
    },
    Dropdown: {
      colorBgElevated: '#16171b',
      colorText: ADMIN_COLORS.text,
      colorTextDescription: ADMIN_COLORS.textDim,
      colorSplit: ADMIN_COLORS.border,
      paddingBlock: 5,
    },
  },
};
