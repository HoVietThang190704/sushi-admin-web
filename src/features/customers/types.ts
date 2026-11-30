import { UserRole } from '@/types/auth';
import { Order } from '@/features/orders/types';

export interface CustomerAddressItem {
  id: string;
  userId?: string;
  label: string;
  recipientName: string;
  recipientPhone: string;
  address: string;
  ward: string;
  district: string;
  province?: string;
  isDefault: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CustomerItem {
  id: string;
  email: string;
  fullName: string;
  phone?: string | null;
  role: UserRole;
  isActive: boolean;
  lastLoginAt?: string | null;
  createdAt: string;
  updatedAt?: string;
  _count?: {
    addresses?: number;
  };
}

export interface CustomerDetail extends CustomerItem {
  addresses: CustomerAddressItem[];
}

export interface ListCustomersParams {
  search?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

export interface ListCustomersResponse {
  items: CustomerItem[];
  total: number;
  page: number;
  limit: number;
}

export type CustomerOrderHistoryItem = Order;
