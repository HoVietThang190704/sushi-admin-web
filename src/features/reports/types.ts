export interface AnalyticsQueryFilter {
  startDate?: string;
  endDate?: string;
  branchId?: string;
}

export interface AnalyticsSummary {
  totalOrders: number;
  completedOrders: number;
  completedOrdersWithCost: number;
  cancelledOrders: number;
  inProgressOrders: number;
  revenue: number;
  shippingRevenue: number;
  cogs: number;
  grossProfit: number;
  operatingExpenses?: number;
  netProfit?: number;
  netMarginPct?: number | null;
  marginPct: number | null;
  avgOrderValue: number;
  cancelledAfterPrepCost: number;
}

export interface AnalyticsPreviousPeriod {
  startDate: string;
  endDate: string;
  completedOrders: number;
  revenue: number;
  revenueChangePct: number | null;
}

export interface AnalyticsDailyPoint {
  date: string;
  orders: number;
  completedOrders: number;
  revenue: number;
  cogs: number;
}

export interface AnalyticsTopProduct {
  productId: string;
  name: string;
  quantity: number;
  revenue: number;
}

export interface AnalyticsBranchRow {
  branchId: string;
  name: string;
  completedOrders: number;
  revenue: number;
  cogs: number;
}

export interface AnalyticsPaymentMethodBucket {
  orders: number;
  amount: number;
}

export interface AnalyticsPaymentBreakdown {
  cod: AnalyticsPaymentMethodBucket;
  vietqr: AnalyticsPaymentMethodBucket;
  other: AnalyticsPaymentMethodBucket;
}

export interface AnalyticsShipperRow {
  shipperId: string;
  shipperName: string;
  completedOrders: number;
  codOrders: number;
  codAmount: number;
  transferAmount: number;
}

export interface AnalyticsReportResponse {
  range: {
    startDate: string;
    endDate: string;
    days: number;
  };
  branchId: string | null;
  summary: AnalyticsSummary;
  previous: AnalyticsPreviousPeriod;
  statusBreakdown: Record<string, number>;
  paymentBreakdown?: AnalyticsPaymentBreakdown;
  byShipper?: AnalyticsShipperRow[];
  daily: AnalyticsDailyPoint[];
  topProducts: AnalyticsTopProduct[];
  byBranch: AnalyticsBranchRow[];
  meta: {
    revenueBasis: string;
    cogsBasis: string;
    timezone: string;
  };
}

export interface TrafficDeviceCounts {
  pageviews: number;
  clicks: number;
}

export interface TrafficDailyPoint {
  date: string;
  mobilePageviews: number;
  mobileClicks: number;
  desktopPageviews: number;
  desktopClicks: number;
  tabletPageviews: number;
  tabletClicks: number;
}

export interface TrafficStatsResponse {
  days: number;
  totals: {
    mobile: TrafficDeviceCounts;
    desktop: TrafficDeviceCounts;
    tablet: TrafficDeviceCounts;
    allPageviews: number;
    allClicks: number;
  };
  daily: TrafficDailyPoint[];
}

export type ExpenseCategory =
  | 'RENT'
  | 'UTILITIES'
  | 'SALARY'
  | 'PACKAGING'
  | 'MARKETING'
  | 'OTHER';

export interface OperatingExpense {
  id: string;
  branchId: string | null;
  recurringId?: string | null;
  billingMonth?: string | null;
  category: ExpenseCategory;
  title: string;
  amount: number;
  expenseDate: string;
  note: string | null;
  createdBy: string;
  createdAt: string;
}

export interface OperatingExpensesResponse {
  items: OperatingExpense[];
  totalAmount: number;
}

export interface CreateOperatingExpenseInput {
  branchId?: string;
  category: ExpenseCategory;
  title: string;
  amount: number;
  expenseDate: string;
  note?: string;
}

export interface RecurringExpense {
  id: string;
  branchId: string | null;
  category: ExpenseCategory;
  title: string;
  amount: number;
  billingDay: number;
  isActive: boolean;
  note: string | null;
  createdAt: string;
}

export interface RecurringExpensesResponse {
  items: RecurringExpense[];
}

export interface CreateRecurringExpenseInput {
  branchId?: string;
  category: ExpenseCategory;
  title: string;
  amount: number;
  billingDay: number;
  note?: string;
}

export interface UpdateRecurringExpenseInput {
  isActive?: boolean;
  amount?: number;
  billingDay?: number;
  title?: string;
}
