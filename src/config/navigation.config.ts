import React from 'react';
import {
  ChartBar,
  ForkKnife,
  SquaresFour,
  Package,
  CookingPot,
  Fire,
  Receipt,
  Truck,
  QrCode,
  Gear,
  Storefront,
  Warehouse,
  Buildings,
  IdentificationBadge,
  Users,
} from '@/components/ui';
import { TranslationKey } from '@/lib/i18n';
import { UserRole } from '@/types/auth';

export interface NavChildItem {
  key: string;
  path: string;
  labelKey: TranslationKey;
  roles?: readonly UserRole[];
  icon?: React.ComponentType<{
    size?: number;
    className?: string;
    weight?: 'thin' | 'light' | 'regular' | 'bold' | 'fill' | 'duotone';
  }>;
}

export interface NavItem {
  key: string;
  path?: string;
  labelKey: TranslationKey;
  groupKey?: TranslationKey;
  roles?: readonly UserRole[];
  icon: React.ComponentType<{
    size?: number;
    className?: string;
    weight?: 'thin' | 'light' | 'regular' | 'bold' | 'fill' | 'duotone';
  }>;
  badge?: {
    text?: string;
    count?: number;
    color?: string;
  };
  exact?: boolean;
  hideInBottomNav?: boolean;
  children?: readonly NavChildItem[];
}

export const NAV_ITEMS: readonly NavItem[] = [
  // 1. Vận hành bán hàng
  {
    key: 'overview',
    path: '/dashboard',
    labelKey: 'dashboard.overview',
    groupKey: 'dashboard.navGroupSales',
    icon: ChartBar,
    exact: true,
    roles: ['SUPER_ADMIN', 'BRANCH_MANAGER', 'CASHIER', 'KITCHEN_STAFF'],
  },
  {
    key: 'orders',
    path: '/dashboard/orders',
    labelKey: 'dashboard.orders',
    groupKey: 'dashboard.navGroupSales',
    icon: Package,
    roles: ['SUPER_ADMIN', 'BRANCH_MANAGER', 'CASHIER', 'KITCHEN_STAFF'],
  },
  {
    key: 'kitchen',
    path: '/dashboard/kitchen',
    labelKey: 'dashboard.kitchen',
    groupKey: 'dashboard.navGroupSales',
    icon: Fire,
    roles: ['SUPER_ADMIN', 'BRANCH_MANAGER', 'KITCHEN_STAFF'],
  },
  {
    key: 'deliveries',
    path: '/dashboard/deliveries',
    labelKey: 'dashboard.deliveries',
    groupKey: 'dashboard.navGroupSales',
    icon: Truck,
    hideInBottomNav: true,
    roles: ['SUPER_ADMIN', 'BRANCH_MANAGER', 'SHIPPER'],
  },
  {
    key: 'customers',
    path: '/dashboard/customers',
    labelKey: 'dashboard.customers',
    groupKey: 'dashboard.navGroupSales',
    icon: Users,
    hideInBottomNav: true,
    roles: ['SUPER_ADMIN', 'BRANCH_MANAGER', 'CASHIER'],
  },

  // 2. Thực đơn & Kho bếp
  {
    key: 'products',
    path: '/dashboard/products',
    labelKey: 'dashboard.menuProducts',
    groupKey: 'dashboard.navGroupCatalog',
    icon: ForkKnife,
    roles: ['SUPER_ADMIN', 'BRANCH_MANAGER'],
  },
  {
    key: 'categories',
    path: '/dashboard/categories',
    labelKey: 'dashboard.menuCategories',
    groupKey: 'dashboard.navGroupCatalog',
    icon: SquaresFour,
    hideInBottomNav: true,
    roles: ['SUPER_ADMIN', 'BRANCH_MANAGER'],
  },
  {
    key: 'inventory',
    path: '/dashboard/inventory',
    labelKey: 'dashboard.menuInventory',
    groupKey: 'dashboard.navGroupCatalog',
    icon: CookingPot,
    roles: ['SUPER_ADMIN', 'BRANCH_MANAGER', 'KITCHEN_STAFF'],
  },
  {
    key: 'warehouses',
    path: '/dashboard/warehouses',
    labelKey: 'dashboard.warehouses',
    groupKey: 'dashboard.navGroupCatalog',
    icon: Warehouse,
    hideInBottomNav: true,
    roles: ['SUPER_ADMIN'],
  },

  // 3. Quản trị & Báo cáo
  {
    key: 'reports',
    path: '/dashboard/reports',
    labelKey: 'dashboard.accountingReports',
    groupKey: 'dashboard.navGroupAdmin',
    icon: Receipt,
    hideInBottomNav: true,
    roles: ['SUPER_ADMIN', 'BRANCH_MANAGER'],
  },
  {
    key: 'staff',
    path: '/dashboard/staff',
    labelKey: 'dashboard.staff',
    groupKey: 'dashboard.navGroupAdmin',
    icon: IdentificationBadge,
    hideInBottomNav: true,
    roles: ['SUPER_ADMIN', 'BRANCH_MANAGER'],
  },
  {
    key: 'branches',
    path: '/dashboard/branches',
    labelKey: 'dashboard.branches',
    groupKey: 'dashboard.navGroupAdmin',
    icon: Buildings,
    hideInBottomNav: true,
    roles: ['SUPER_ADMIN'],
  },

  // 4. Hệ thống
  {
    key: 'settings',
    labelKey: 'dashboard.settingsGroup',
    groupKey: 'dashboard.navGroupSystem',
    icon: Gear,
    hideInBottomNav: true,
    roles: ['SUPER_ADMIN'],
    children: [
      {
        key: 'store-settings',
        path: '/dashboard/store-settings',
        labelKey: 'dashboard.storeSettings',
        icon: Storefront,
        roles: ['SUPER_ADMIN'],
      },
      {
        key: 'shipping',
        path: '/dashboard/shipping',
        labelKey: 'dashboard.shipping',
        icon: Truck,
        roles: ['SUPER_ADMIN'],
      },
      {
        key: 'payment-settings',
        path: '/dashboard/settings',
        labelKey: 'dashboard.paymentSettings',
        icon: QrCode,
        roles: ['SUPER_ADMIN'],
      },
    ],
  },
] as const;

/**
 * Danh sách items dành riêng cho thanh điều hướng đáy (Bottom Nav) trên Mobile:
 * Chỉ hiển thị 5 mục vận hành cốt lõi, không hiển thị mục Cấu hình
 */
export const BOTTOM_NAV_ITEMS = NAV_ITEMS.filter(
  (item) => !item.hideInBottomNav && Boolean(item.path),
) as Array<NavItem & { path: string }>;

/**
 * Tự động tìm key đang active từ đường dẫn hiện tại (hỗ trợ cả các mục con lồng nhau)
 */
export function getActiveNavKey(pathname: string): string {
  // 1. Kiểm tra trong các menu con (children) trước
  for (const item of NAV_ITEMS) {
    if (item.children) {
      for (const child of item.children) {
        if (pathname === child.path || pathname.startsWith(`${child.path}/`)) {
          return child.key;
        }
      }
    }
  }

  // 2. Kiểm tra các menu cấp 1
  for (const item of NAV_ITEMS) {
    if (item.path) {
      if (item.exact) {
        if (pathname === item.path) return item.key;
      } else {
        if (pathname === item.path || pathname.startsWith(`${item.path}/`)) {
          return item.key;
        }
      }
    }
  }

  return NAV_ITEMS[0]?.key ?? 'overview';
}

/**
 * Tìm key của menu cha nếu pathname đang thuộc về một menu con
 */
export function getActiveParentKey(pathname: string): string | null {
  for (const item of NAV_ITEMS) {
    if (item.children) {
      for (const child of item.children) {
        if (pathname === child.path || pathname.startsWith(`${child.path}/`)) {
          return item.key;
        }
      }
    }
  }
  return null;
}

/**
 * Lấy số thứ tự (index) của trang hiện tại để xác định hướng trượt (slide direction)
 */
export function getNavIndex(pathname: string): number {
  const activeKey = getActiveNavKey(pathname);
  const idx = BOTTOM_NAV_ITEMS.findIndex((item) => item.key === activeKey);
  return idx >= 0 ? idx : 0;
}

/**
 * Đường dẫn mặc định sau đăng nhập hoặc khi chuyển hướng phân quyền theo vai trò
 */
export function getDefaultDashboardPath(role?: UserRole | string): string {
  if (role === 'SHIPPER') {
    return '/dashboard/deliveries';
  }
  if (role === 'KITCHEN_STAFF') {
    return '/dashboard/kitchen';
  }
  return '/dashboard';
}
