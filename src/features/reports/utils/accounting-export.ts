import dayjs from 'dayjs';
import { exportToExcelWorkbook, ExcelSheetData } from '@/lib/excel-export';
import type { TranslationKey } from '@/lib/i18n';
import type { AnalyticsReportResponse } from '../types';
import type { Branch } from '@/features/shipping/types';

export function exportAccountingExcel(params: {
  report: AnalyticsReportResponse;
  branches: Branch[];
  selectedBranchId?: string;
  foodCostPct: number | null;
}) {
  const { report, branches, selectedBranchId, foodCostPct } = params;
  const summary = report.summary;
  if (!summary) return;

  const periodText = `Kỳ báo cáo: ${dayjs(report.range.startDate).format('DD/MM/YYYY')} - ${dayjs(report.range.endDate).format('DD/MM/YYYY')}`;
  const selectedBranchObj = branches.find((b) => b.id === selectedBranchId);
  const branchText = selectedBranchObj
    ? `Chi nhánh: ${selectedBranchObj.name} (${selectedBranchObj.code})`
    : 'Phạm vi: Toàn chuỗi chi nhánh';

  const summarySheet: ExcelSheetData = {
    name: 'Tong_Hop_Tai_Chinh',
    title: 'BÁO CÁO TÀI CHÍNH & ĐỐI SOÁT KẾ TOÁN — HANBI SUSHI',
    subtitle: `${periodText} | ${branchText}`,
    columns: [
      { header: 'Chỉ tiêu kế toán', width: 260 },
      { header: 'Giá trị', width: 160, align: 'Right' },
      { header: 'Đơn vị / Ghi chú', width: 220 },
    ],
    rows: [
      ['Doanh thu thuần món ăn (Net Revenue)', summary.revenue, 'VNĐ (Đơn hoàn thành)'],
      ['Giá vốn nguyên vật liệu (COGS - BOM)', summary.cogs, 'VNĐ (Phiếu xuất bếp)'],
      ['Tỷ lệ giá vốn (Food Cost %)', foodCostPct !== null ? `${foodCostPct}%` : '0%', 'COGS / Doanh thu thuần'],
      ['Lợi nhuận gộp (Gross Profit)', summary.grossProfit, 'VNĐ (Doanh thu thuần - COGS)'],
      ['Biên lợi nhuận gộp (Gross Margin %)', summary.marginPct !== null ? `${summary.marginPct}%` : '0%', 'Lợi nhuận gộp / Doanh thu thuần'],
      ['Doanh thu phí vận chuyển (Shipping)', summary.shippingRevenue, 'VNĐ'],
      ['Giá trị đơn hàng trung bình (AOV)', summary.avgOrderValue, 'VNĐ / đơn hoàn thành'],
      ['Tổng số đơn phát sinh trong kỳ', summary.totalOrders, 'Đơn hàng'],
      ['Số đơn đã hoàn thành', summary.completedOrders, 'Đơn hàng'],
      ['Số đơn hoàn thành có ghi nhận BOM', summary.completedOrdersWithCost, 'Đơn hàng'],
      ['Số đơn đang xử lý', summary.inProgressOrders, 'Đơn hàng'],
      ['Số đơn đã hủy', summary.cancelledOrders, 'Đơn hàng'],
      ['Chi phí hao hụt đơn hủy sau chế biến', summary.cancelledAfterPrepCost, 'VNĐ'],
    ],
  };

  const dailySheet: ExcelSheetData = {
    name: 'So_Cai_Theo_Ngay',
    title: 'SỔ CÁI ĐỐI SOÁT DOANH THU - GIÁ VỐN - LỢI NHUẬN THEO NGÀY',
    subtitle: `${periodText} | ${branchText}`,
    columns: [
      { header: 'Ngày', width: 110, align: 'Center' },
      { header: 'Tổng đơn', width: 95 },
      { header: 'Đơn hoàn thành', width: 120 },
      { header: 'Doanh thu thuần (VNĐ)', width: 160, isCurrency: true },
      { header: 'Giá vốn COGS (VNĐ)', width: 160, isCurrency: true },
      { header: 'Lợi nhuận gộp (VNĐ)', width: 160, isCurrency: true },
      { header: 'Biên LN gộp (%)', width: 120, align: 'Right' },
    ],
    rows: report.daily.map((d) => {
      const gp = d.revenue - d.cogs;
      const margin =
        d.revenue > 0 ? `${((gp / d.revenue) * 100).toFixed(1)}%` : '0.0%';
      return [
        dayjs(d.date).format('DD/MM/YYYY'),
        d.orders,
        d.completedOrders,
        d.revenue,
        d.cogs,
        gp,
        margin,
      ];
    }),
    summaryRow: [
      'TỔNG CỘNG KỲ',
      summary.totalOrders,
      summary.completedOrders,
      summary.revenue,
      summary.cogs,
      summary.grossProfit,
      summary.marginPct !== null ? `${summary.marginPct}%` : '0%',
    ],
  };

  const topProductsSheet: ExcelSheetData = {
    name: 'Top_Mon_Doanh_Thu',
    title: 'BÁO CÁO DOANH THU THEO MÓN ĂN / HÀNG HÓA BÁN CHẠY',
    subtitle: `${periodText} | ${branchText}`,
    columns: [
      { header: 'Hạng', width: 70, align: 'Center' },
      { header: 'Tên món ăn / Hàng hóa', width: 260 },
      { header: 'Số lượng bán', width: 120 },
      { header: 'Doanh thu (VNĐ)', width: 160, isCurrency: true },
    ],
    rows: (report.topProducts || []).map((prod, idx) => [
      idx + 1,
      prod.name,
      prod.quantity,
      prod.revenue,
    ]),
  };

  const branchSheet: ExcelSheetData = {
    name: 'Doi_Soat_Chi_Nhanh',
    title: 'BÁO CÁO ĐỐI SOÁT KẾT QUẢ KINH DOANH THEO CHI NHÁNH',
    subtitle: periodText,
    columns: [
      { header: 'Chi nhánh', width: 230 },
      { header: 'Đơn hoàn thành', width: 125 },
      { header: 'Doanh thu thuần (VNĐ)', width: 165, isCurrency: true },
      { header: 'Giá vốn COGS (VNĐ)', width: 165, isCurrency: true },
      { header: 'Lợi nhuận gộp (VNĐ)', width: 165, isCurrency: true },
      { header: 'Biên LN gộp (%)', width: 120, align: 'Right' },
    ],
    rows: (report.byBranch || []).map((b) => {
      const gp = b.revenue - b.cogs;
      const margin =
        b.revenue > 0 ? `${((gp / b.revenue) * 100).toFixed(1)}%` : '0.0%';
      return [b.name, b.completedOrders, b.revenue, b.cogs, gp, margin];
    }),
  };

  exportToExcelWorkbook({
    fileName: `bao-cao-tai-chinh-ke-toan-${report.range.startDate}-den-${report.range.endDate}.xls`,
    sheets: [summarySheet, dailySheet, topProductsSheet, branchSheet],
  });
}

export function exportAccountingCsv(
  report: AnalyticsReportResponse,
  t: (key: TranslationKey) => string,
) {
  const summary = report.summary;
  const headers = [
    t('accountingPage.colDate'),
    t('accountingPage.colTotalOrders'),
    t('accountingPage.colCompletedOrders'),
    t('accountingPage.colNetRevenue'),
    t('accountingPage.colCogs'),
    t('accountingPage.colGrossProfit'),
    t('accountingPage.colMarginPct'),
  ];

  const rows = report.daily.map((d) => {
    const gp = d.revenue - d.cogs;
    const margin = d.revenue > 0 ? ((gp / d.revenue) * 100).toFixed(2) : '0.00';
    return [
      d.date,
      d.orders,
      d.completedOrders,
      d.revenue,
      d.cogs,
      gp,
      `${margin}%`,
    ];
  });

  if (summary) {
    rows.push([
      'TOTAL',
      summary.totalOrders,
      summary.completedOrders,
      summary.revenue,
      summary.cogs,
      summary.grossProfit,
      summary.marginPct !== null ? `${summary.marginPct}%` : '0%',
    ]);
  }

  const csvContent =
    '\uFEFF' +
    [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `bao-cao-ke-toan-${report.range.startDate}-den-${report.range.endDate}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
