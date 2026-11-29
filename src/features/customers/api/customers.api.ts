import { fetchApi } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/endpoints';
import {
  CustomerAddressItem,
  CustomerDetail,
  CustomerItem,
  CustomerOrderHistoryItem,
  ListCustomersParams,
  ListCustomersResponse,
} from '../types';

interface RawAddress {
  id: string;
  userId?: string;
  label?: string | null;
  recipientName?: string | null;
  fullName?: string | null;
  recipientPhone?: string | null;
  phone?: string | null;
  address?: string | null;
  streetAddress?: string | null;
  ward?: string | null;
  district?: string | null;
  province?: string | null;
  isDefault?: boolean | null;
  createdAt?: string;
  updatedAt?: string;
}

function normalizeAddress(raw: RawAddress): CustomerAddressItem {
  return {
    id: raw.id,
    userId: raw.userId,
    label: raw.label?.trim() || 'Địa chỉ nhận hàng',
    recipientName: raw.recipientName?.trim() || raw.fullName?.trim() || '',
    recipientPhone: raw.recipientPhone?.trim() || raw.phone?.trim() || '',
    address: raw.address?.trim() || raw.streetAddress?.trim() || '',
    ward: raw.ward?.trim() || '',
    district: raw.district?.trim() || '',
    province: raw.province?.trim() || 'TP. Hồ Chí Minh',
    isDefault: Boolean(raw.isDefault),
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

export const customersApi = {
  getCustomersList: async (
    params?: ListCustomersParams,
  ): Promise<ListCustomersResponse> => {
    const searchParams = new URLSearchParams();
    if (params?.search) searchParams.append('search', params.search);
    if (typeof params?.isActive === 'boolean') {
      searchParams.append('isActive', String(params.isActive));
    }
    if (params?.page) searchParams.append('page', String(params.page));
    if (params?.limit) searchParams.append('limit', String(params.limit));

    const qs = searchParams.toString();
    const url = qs
      ? `${API_ENDPOINTS.CUSTOMERS.ROOT}?${qs}`
      : API_ENDPOINTS.CUSTOMERS.ROOT;
    const res = await fetchApi<ListCustomersResponse | CustomerItem[]>(url);

    if (Array.isArray(res)) {
      return {
        items: res,
        total: res.length,
        page: params?.page ?? 1,
        limit: params?.limit ?? 20,
      };
    }

    return {
      items: res?.items ?? [],
      total: res?.total ?? 0,
      page: res?.page ?? params?.page ?? 1,
      limit: res?.limit ?? params?.limit ?? 20,
    };
  },

  getCustomerDetail: async (id: string): Promise<CustomerDetail> => {
    const res = await fetchApi<
      CustomerDetail & { addresses?: RawAddress[]; customer?: CustomerDetail }
    >(API_ENDPOINTS.CUSTOMERS.BY_ID(id));

    const base = res?.customer ? res.customer : res;
    const rawAddresses = Array.isArray(base?.addresses)
      ? base.addresses
      : Array.isArray(res?.addresses)
        ? res.addresses
        : [];

    return {
      ...base,
      addresses: rawAddresses.map(normalizeAddress),
    };
  },

  setCustomerStatus: async (
    id: string,
    isActive: boolean,
  ): Promise<CustomerItem> => {
    return fetchApi<CustomerItem>(API_ENDPOINTS.CUSTOMERS.STATUS(id), {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    });
  },

  getCustomerOrders: async (
    userId: string,
  ): Promise<CustomerOrderHistoryItem[]> => {
    const res = await fetchApi<
      | CustomerOrderHistoryItem[]
      | { items?: CustomerOrderHistoryItem[]; orders?: CustomerOrderHistoryItem[] }
    >(API_ENDPOINTS.CUSTOMERS.ORDERS_BY_USER(userId));

    if (Array.isArray(res)) {
      return res;
    }
    if (Array.isArray(res?.items)) {
      return res.items;
    }
    if (Array.isArray(res?.orders)) {
      return res.orders;
    }
    return [];
  },
};
