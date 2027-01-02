import { fetchApi } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/endpoints';
import {
  AnalyticsQueryFilter,
  AnalyticsReportResponse,
  CreateOperatingExpenseInput,
  CreateRecurringExpenseInput,
  OperatingExpense,
  OperatingExpensesResponse,
  RecurringExpense,
  RecurringExpensesResponse,
  TrafficStatsResponse,
  UpdateRecurringExpenseInput,
} from '../types';

export const reportsApi = {
  getAnalytics: (filter?: AnalyticsQueryFilter) => {
    const params = new URLSearchParams();
    if (filter?.startDate) params.set('startDate', filter.startDate);
    if (filter?.endDate) params.set('endDate', filter.endDate);
    if (filter?.branchId) params.set('branchId', filter.branchId);

    const qs = params.toString();
    return fetchApi<AnalyticsReportResponse>(
      `${API_ENDPOINTS.ORDERS.ANALYTICS}${qs ? `?${qs}` : ''}`,
    );
  },
  getTrafficStats: (days = 7) =>
    fetchApi<TrafficStatsResponse>(
      `${API_ENDPOINTS.ORDERS.TRAFFIC_STATS}?days=${days}`,
    ),
  getExpenses: (filter?: AnalyticsQueryFilter) => {
    const params = new URLSearchParams();
    if (filter?.startDate) params.set('startDate', filter.startDate);
    if (filter?.endDate) params.set('endDate', filter.endDate);
    if (filter?.branchId) params.set('branchId', filter.branchId);
    const qs = params.toString();
    return fetchApi<OperatingExpensesResponse>(
      `${API_ENDPOINTS.ORDERS.EXPENSES}${qs ? `?${qs}` : ''}`,
    );
  },
  createExpense: (input: CreateOperatingExpenseInput) =>
    fetchApi<OperatingExpense>(API_ENDPOINTS.ORDERS.EXPENSES, {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  deleteExpense: (id: string) =>
    fetchApi<{ deleted: boolean; id: string }>(
      API_ENDPOINTS.ORDERS.EXPENSE_BY_ID(id),
      { method: 'DELETE' },
    ),
  getRecurringExpenses: (branchId?: string) =>
    fetchApi<RecurringExpensesResponse>(
      `${API_ENDPOINTS.ORDERS.RECURRING_EXPENSES}${branchId ? `?branchId=${branchId}` : ''}`,
    ),
  createRecurringExpense: (input: CreateRecurringExpenseInput) =>
    fetchApi<RecurringExpense>(API_ENDPOINTS.ORDERS.RECURRING_EXPENSES, {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  updateRecurringExpense: (id: string, input: UpdateRecurringExpenseInput) =>
    fetchApi<RecurringExpense>(
      API_ENDPOINTS.ORDERS.RECURRING_EXPENSE_BY_ID(id),
      {
        method: 'PATCH',
        body: JSON.stringify(input),
      },
    ),
  deleteRecurringExpense: (id: string) =>
    fetchApi<{ deleted: boolean; id: string }>(
      API_ENDPOINTS.ORDERS.RECURRING_EXPENSE_BY_ID(id),
      { method: 'DELETE' },
    ),
};
