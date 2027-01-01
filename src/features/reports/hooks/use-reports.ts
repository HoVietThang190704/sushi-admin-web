import { useQuery } from '@tanstack/react-query';
import { reportsApi } from '../api/reports.api';
import { AnalyticsQueryFilter } from '../types';

export const REPORTS_KEYS = {
  all: ['reports'] as const,
  analytics: (filter?: AnalyticsQueryFilter) =>
    [...REPORTS_KEYS.all, 'analytics', filter ?? {}] as const,
  trafficRoot: ['reports', 'traffic'] as const,
  traffic: (days: number) => [...REPORTS_KEYS.all, 'traffic', days] as const,
};

export function useAnalyticsReport(filter?: AnalyticsQueryFilter) {
  return useQuery({
    queryKey: REPORTS_KEYS.analytics(filter),
    queryFn: () => reportsApi.getAnalytics(filter),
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
