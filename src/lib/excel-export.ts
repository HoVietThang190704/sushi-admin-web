export type ExcelCellValue = string | number | boolean | null | undefined;

export interface ExcelColumnConfig {
  header: string;
  width?: number;
  align?: 'Left' | 'Center' | 'Right';
  isCurrency?: boolean;
}

export interface ExcelSheetData {
  name: string;
  title?: string;
  subtitle?: string;
  columns: ExcelColumnConfig[];
  rows: ExcelCellValue[][];
  summaryRow?: ExcelCellValue[];
}

export interface ExportExcelWorkbookOptions {
  fileName: string;
  sheets: ExcelSheetData[];
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function sanitizeSheetName(rawName: string, index: number): string {
  const cleaned = rawName
    .replace(/[\\/?*[\]:]/g, ' ')
    .trim()
    .slice(0, 31);
  return cleaned || `Sheet_${index + 1}`;
}

/**
 * Xuất file Excel (.xls chuẩn Microsoft Office SpreadsheetML XML) hỗ trợ:
 * - Nhiều Sheet trong 1 file (Multi-sheet Workbook)
 * - Định dạng kiểu số (Number/Currency) để tính SUM/AVERAGE trực tiếp trong Excel
 * - Bảng mã UTF-8 tiếng Việt đầy đủ, định dạng tiêu đề, độ rộng cột và dòng tổng cộng
 */
export function exportToExcelWorkbook({
  fileName,
  sheets,
}: ExportExcelWorkbookOptions): void {
  if (typeof window === 'undefined' || sheets.length === 0) return;

  const worksheetXmlList = sheets.map((sheet, idx) => {
    const safeName = escapeXml(sanitizeSheetName(sheet.name, idx));
    const colCount = Math.max(sheet.columns.length, 1);

    const columnsXml = sheet.columns
      .map((col) => `<Column ss:Width="${col.width ?? 130}"/>`)
      .join('');

    const titleRowsXml: string[] = [];
    if (sheet.title) {
      titleRowsXml.push(
        `<Row ss:Height="26"><Cell ss:MergeAcross="${colCount - 1}" ss:StyleID="TitleStyle"><Data ss:Type="String">${escapeXml(sheet.title)}</Data></Cell></Row>`,
      );
    }
    if (sheet.subtitle) {
      titleRowsXml.push(
        `<Row ss:Height="18"><Cell ss:MergeAcross="${colCount - 1}" ss:StyleID="SubtitleStyle"><Data ss:Type="String">${escapeXml(sheet.subtitle)}</Data></Cell></Row>`,
      );
    }
    if (titleRowsXml.length > 0) {
      titleRowsXml.push('<Row ss:Height="10"/>');
    }

    const headerCellsXml = sheet.columns
      .map(
        (col) =>
          `<Cell ss:StyleID="HeaderStyle"><Data ss:Type="String">${escapeXml(col.header)}</Data></Cell>`,
      )
      .join('');
    const headerRowXml = `<Row ss:Height="24">${headerCellsXml}</Row>`;

    const bodyRowsXml = sheet.rows
      .map((row) => {
        const cellsXml = sheet.columns
          .map((col, colIdx) => {
            const rawVal = row[colIdx];
            if (rawVal === null || rawVal === undefined || rawVal === '') {
              return `<Cell ss:StyleID="CellText"><Data ss:Type="String"></Data></Cell>`;
            }
            if (typeof rawVal === 'number' && Number.isFinite(rawVal)) {
              const styleId = col.isCurrency ? 'CellCurrency' : 'CellNumber';
              return `<Cell ss:StyleID="${styleId}"><Data ss:Type="Number">${rawVal}</Data></Cell>`;
            }
            const strVal =
              typeof rawVal === 'boolean'
                ? rawVal
                  ? 'Có'
                  : 'Không'
                : String(rawVal);
            const styleId =
              col.align === 'Center'
                ? 'CellCenter'
                : col.align === 'Right'
                  ? 'CellRight'
                  : 'CellText';
            return `<Cell ss:StyleID="${styleId}"><Data ss:Type="String">${escapeXml(strVal)}</Data></Cell>`;
          })
          .join('');
        return `<Row ss:Height="20">${cellsXml}</Row>`;
      })
      .join('');

    let summaryRowXml = '';
    if (sheet.summaryRow && sheet.summaryRow.length > 0) {
      const summaryCells = sheet.columns
        .map((col, colIdx) => {
          const rawVal = sheet.summaryRow?.[colIdx];
          if (rawVal === null || rawVal === undefined || rawVal === '') {
            return `<Cell ss:StyleID="SummaryText"><Data ss:Type="String"></Data></Cell>`;
          }
          if (typeof rawVal === 'number' && Number.isFinite(rawVal)) {
            const styleId = col.isCurrency
              ? 'SummaryCurrency'
              : 'SummaryNumber';
            return `<Cell ss:StyleID="${styleId}"><Data ss:Type="Number">${rawVal}</Data></Cell>`;
          }
          return `<Cell ss:StyleID="SummaryText"><Data ss:Type="String">${escapeXml(String(rawVal))}</Data></Cell>`;
        })
        .join('');
      summaryRowXml = `<Row ss:Height="22">${summaryCells}</Row>`;
    }

    return `<Worksheet ss:Name="${safeName}"><Table>${columnsXml}${titleRowsXml.join('')}${headerRowXml}${bodyRowsXml}${summaryRowXml}</Table></Worksheet>`;
  });

  const workbookXml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:html="http://www.w3.org/TR/REC-html40">
 <Styles>
  <Style ss:ID="Default" ss:Name="Normal">
   <Alignment ss:Vertical="Center"/>
   <Font ss:FontName="Arial" ss:Size="10" ss:Color="#111827"/>
  </Style>
  <Style ss:ID="TitleStyle">
   <Alignment ss:Vertical="Center" ss:Horizontal="Left"/>
   <Font ss:FontName="Arial" ss:Size="13" ss:Bold="1" ss:Color="#111827"/>
  </Style>
  <Style ss:ID="SubtitleStyle">
   <Alignment ss:Vertical="Center" ss:Horizontal="Left"/>
   <Font ss:FontName="Arial" ss:Size="10" ss:Italic="1" ss:Color="#4B5563"/>
  </Style>
  <Style ss:ID="HeaderStyle">
   <Alignment ss:Vertical="Center" ss:Horizontal="Center" ss:WrapText="1"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#374151"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#374151"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#374151"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#374151"/>
   </Borders>
   <Font ss:FontName="Arial" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/>
   <Interior ss:Color="#18181B" ss:Pattern="Solid"/>
  </Style>
  <Style ss:ID="CellText">
   <Alignment ss:Vertical="Center" ss:Horizontal="Left"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E5E7EB"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E5E7EB"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E5E7EB"/>
   </Borders>
  </Style>
  <Style ss:ID="CellCenter">
   <Alignment ss:Vertical="Center" ss:Horizontal="Center"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E5E7EB"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E5E7EB"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E5E7EB"/>
   </Borders>
  </Style>
  <Style ss:ID="CellRight">
   <Alignment ss:Vertical="Center" ss:Horizontal="Right"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E5E7EB"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E5E7EB"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E5E7EB"/>
   </Borders>
  </Style>
  <Style ss:ID="CellNumber">
   <Alignment ss:Vertical="Center" ss:Horizontal="Right"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E5E7EB"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E5E7EB"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E5E7EB"/>
   </Borders>
   <NumberFormat ss:Format="#,##0.###"/>
  </Style>
  <Style ss:ID="CellCurrency">
   <Alignment ss:Vertical="Center" ss:Horizontal="Right"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E5E7EB"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E5E7EB"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E5E7EB"/>
   </Borders>
   <NumberFormat ss:Format="#,##0"/>
  </Style>
  <Style ss:ID="SummaryText">
   <Alignment ss:Vertical="Center" ss:Horizontal="Left"/>
   <Borders>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#111827"/>
    <Border ss:Position="Bottom" ss:LineStyle="Double" ss:Weight="3" ss:Color="#111827"/>
   </Borders>
   <Font ss:FontName="Arial" ss:Size="10" ss:Bold="1" ss:Color="#111827"/>
   <Interior ss:Color="#F3F4F6" ss:Pattern="Solid"/>
  </Style>
  <Style ss:ID="SummaryNumber">
   <Alignment ss:Vertical="Center" ss:Horizontal="Right"/>
   <Borders>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#111827"/>
    <Border ss:Position="Bottom" ss:LineStyle="Double" ss:Weight="3" ss:Color="#111827"/>
   </Borders>
   <Font ss:FontName="Arial" ss:Size="10" ss:Bold="1" ss:Color="#111827"/>
   <Interior ss:Color="#F3F4F6" ss:Pattern="Solid"/>
   <NumberFormat ss:Format="#,##0.###"/>
  </Style>
  <Style ss:ID="SummaryCurrency">
   <Alignment ss:Vertical="Center" ss:Horizontal="Right"/>
   <Borders>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#111827"/>
    <Border ss:Position="Bottom" ss:LineStyle="Double" ss:Weight="3" ss:Color="#111827"/>
   </Borders>
   <Font ss:FontName="Arial" ss:Size="10" ss:Bold="1" ss:Color="#111827"/>
   <Interior ss:Color="#F3F4F6" ss:Pattern="Solid"/>
   <NumberFormat ss:Format="#,##0"/>
  </Style>
 </Styles>
 ${worksheetXmlList.join('\n ')}
</Workbook>`;

  const normalizedName = fileName.endsWith('.xls')
    ? fileName
    : `${fileName}.xls`;
  const blob = new Blob(['\uFEFF', workbookXml], {
    type: 'application/vnd.ms-excel;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = normalizedName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
