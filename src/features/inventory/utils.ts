import dayjs from 'dayjs';
import { TranslationKey } from '@/lib/i18n';
import { ExcelSheetData } from '@/lib/excel-export';
import { Recipe } from './types';

export function getTransactionReasonLabel(
  reason: string,
  t: (key: TranslationKey) => string,
): string {
  switch (reason) {
    case 'PURCHASE':
      return t('dashboard.reasonPurchase');
    case 'KITCHEN_USAGE':
      return t('dashboard.reasonKitchenUsage');
    case 'DISCARD_WASTE':
      return t('dashboard.reasonDiscardWaste');
    case 'INITIAL_STOCK':
      return t('dashboard.reasonInitialStock');
    default:
      return t('dashboard.reasonAdjustment');
  }
}

export function buildBomExcelSheet(
  products: Array<{ id: string; sku: string; name: string; sellingPrice: number | string }>,
  recipeMap: Map<string, Recipe>,
): ExcelSheetData {
  return {
    name: 'Dinh_Muc_BOM',
    title: 'BẢNG ĐỊNH MỨC NGUYÊN VẬT LIỆU MÓN ĂN (BOM) — HANBI SUSHI',
    subtitle: `Ngày xuất: ${dayjs().format('DD/MM/YYYY HH:mm')} | Số món: ${products.length}`,
    columns: [
      { header: 'Mã SKU Món', width: 130 },
      { header: 'Tên món ăn', width: 220 },
      { header: 'Giá bán (VNĐ)', width: 135, isCurrency: true },
      { header: 'Giá vốn BOM (VNĐ)', width: 145, isCurrency: true },
      { header: 'Trạng thái BOM', width: 135, align: 'Center' },
      { header: 'Chi tiết thành phần nguyên liệu', width: 340 },
    ],
    rows: products.map((p) => {
      const recipe = recipeMap.get(p.id);
      const hasItems = Boolean(recipe && recipe.items && recipe.items.length > 0);
      const bomCost = hasItems
        ? (recipe?.items || []).reduce(
            (sum, ri) =>
              sum +
              Number(ri.quantity || 0) *
                Number(ri.ingredient?.costPrice || 0),
            0,
          )
        : 0;
      const details = hasItems
        ? (recipe?.items || [])
            .map(
              (ri) =>
                `${ri.ingredient?.name || ri.ingredientId}: ${ri.quantity} ${ri.ingredient?.unit || ''}`,
            )
            .join('; ')
        : 'Chưa cấu hình BOM';
      return [
        p.sku,
        p.name,
        Number(p.sellingPrice || 0),
        Math.round(bomCost),
        hasItems ? 'Đã cấu hình' : 'Chưa có BOM',
        details,
      ];
    }),
  };
}
