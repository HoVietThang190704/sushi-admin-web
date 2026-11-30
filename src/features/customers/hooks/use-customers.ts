import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { customersApi } from '../api/customers.api';
import {
  CustomerDetail,
  CustomerItem,
  CustomerOrderHistoryItem,
  ListCustomersParams,
} from '../types';

export const customerKeys = {
  all: ['customers'] as const,
  lists: () => [...customerKeys.all, 'list'] as const,
  list: (params?: ListCustomersParams) =>
    [...customerKeys.lists(), params] as const,
  details: () => [...customerKeys.all, 'detail'] as const,
  detail: (id: string) => [...customerKeys.details(), id] as const,
  orders: (userId: string) => [...customerKeys.all, 'orders', userId] as const,
};

export function useCustomersList(params?: ListCustomersParams) {
  return useQuery({
    queryKey: customerKeys.list(params),
    queryFn: () => customersApi.getCustomersList(params),
    staleTime: 60 * 1000,
  });
}

export function useCustomerDetail(id: string | null) {
  return useQuery<CustomerDetail>({
    queryKey: customerKeys.detail(id || ''),
    queryFn: () => customersApi.getCustomerDetail(id!),
    enabled: Boolean(id),
    staleTime: 30 * 1000,
  });
}

export function useCustomerOrders(userId: string | null) {
  return useQuery<CustomerOrderHistoryItem[]>({
    queryKey: customerKeys.orders(userId || ''),
    queryFn: () => customersApi.getCustomerOrders(userId!),
    enabled: Boolean(userId),
    staleTime: 30 * 1000,
  });
}

export function useSetCustomerStatus() {
  const queryClient = useQueryClient();
  return useMutation<CustomerItem, Error, { id: string; isActive: boolean }>({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      customersApi.setCustomerStatus(id, isActive),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: customerKeys.detail(variables.id),
      });
    },
  });
}
