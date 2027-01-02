import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { reportsApi } from '../api/reports.api';
import {
  AnalyticsQueryFilter,
  CreateOperatingExpenseInput,
  CreateRecurringExpenseInput,
  UpdateRecurringExpenseInput,
} from '../types';

export const REPORTS_KEYS = {
  all: ['reports'] as const,
  analytics: (filter?: AnalyticsQueryFilter) =>
    [...REPORTS_KEYS.all, 'analytics', filter ?? {}] as const,
  expenses: (filter?: AnalyticsQueryFilter) =>
    [...REPORTS_KEYS.all, 'expenses', filter ?? {}] as const,
  recurring: (branchId?: string) =>
    [...REPORTS_KEYS.all, 'recurring', branchId ?? 'all'] as const,
  trafficRoot: ['reports', 'traffic'] as const,
  traffic: (days: number) => [...REPORTS_KEYS.all, 'traffic', days] as const,
};

export function useAnalyticsReport(filter?: AnalyticsQueryFilter) {
  return useQuery({
    queryKey: REPORTS_KEYS.analytics(filter),
    queryFn: () => reportsApi.getAnalytics(filter),
  });
}

export function useOperatingExpenses(filter?: AnalyticsQueryFilter) {
  return useQuery({
    queryKey: REPORTS_KEYS.expenses(filter),
    queryFn: () => reportsApi.getExpenses(filter),
  });
}

export function useCreateOperatingExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateOperatingExpenseInput) =>
      reportsApi.createExpense(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: REPORTS_KEYS.all });
    },
  });
}

export function useDeleteOperatingExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reportsApi.deleteExpense(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: REPORTS_KEYS.all });
    },
  });
}

export function useRecurringExpenses(branchId?: string) {
  return useQuery({
    queryKey: REPORTS_KEYS.recurring(branchId),
    queryFn: () => reportsApi.getRecurringExpenses(branchId),
  });
}

export function useCreateRecurringExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateRecurringExpenseInput) =>
      reportsApi.createRecurringExpense(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: REPORTS_KEYS.all });
    },
  });
}

export function useUpdateRecurringExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: UpdateRecurringExpenseInput;
    }) => reportsApi.updateRecurringExpense(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: REPORTS_KEYS.all });
    },
  });
}

export function useDeleteRecurringExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reportsApi.deleteRecurringExpense(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: REPORTS_KEYS.all });
    },
  });
}

export function useTrafficStats(days = 7, enabled = true) {
  return useQuery({
    queryKey: REPORTS_KEYS.traffic(days),
    queryFn: () => reportsApi.getTrafficStats(days),
    enabled,
    staleTime: 2 * 1000,
    refetchInterval: enabled ? 15 * 1000 : false,
  });
}
