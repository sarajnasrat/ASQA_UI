import type { TFunction } from "i18next";
import type { PaymentFilters, PaymentStatistics } from "../../../services/payment.service";

const institutionalTitles = [
  "emirate",
  "secondaryTitle",
  "authority",
  "directorate",
  "certificationRequestDepartment",
  "mismanagementdepartment",
];

async function loadLogo(path: string): Promise<string> {
  const response = await fetch(import.meta.env.BASE_URL + path);
  if (!response.ok || !response.headers.get("content-type")?.includes("image/png")) {
    throw new Error("Could not load report logo");
  }
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function exportPaymentStatistics(
  statistics: PaymentStatistics,
  filters: PaymentFilters,
  t: TFunction,
  language: string,
) {
  const [{ default: ExcelJS }, asqa, molsa] = await Promise.all([
    import("exceljs"),
    loadLogo("asqanew.png"),
    loadLogo("MOLSA-LOGO.png"),
  ]);

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(t("payments.statistics"), {
    views: [{ rightToLeft: /^(dr|ps)(-|$)/.test(language), showGridLines: false }],
    pageSetup: { paperSize: 9, orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 1 },
  });
  sheet.columns = [{ width: 22 }, { width: 16 }, { width: 16 }, { width: 16 }, { width: 19 }, { width: 24 }];
  const navy = "FF153456";
  const currencyLabel = '"' + t("payments.currencyAfghani").replaceAll('"', '""') + '"';
  const formatCurrency = (numberFormat: string) => /^(dr|ps)(-|$)/.test(language)
    ? numberFormat + " " + currencyLabel
    : currencyLabel + " " + numberFormat;
  const moneyFormat = formatCurrency("#,##0.00") + ";[Red](" + formatCurrency("#,##0.00") + ");" + formatCurrency("0.00");

  institutionalTitles.forEach((key, index) => {
    const row = index + 1;
    sheet.getRow(row).height = 19;
    sheet.mergeCells(row, 2, row, 5);
    const title = sheet.getCell(row, 2);
    title.value = t("company.pdf." + key);
    title.font = { name: "Arial", size: index === 2 ? 14 : 11, bold: index === 2, color: { argb: navy } };
    title.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
  });
  sheet.addImage(workbook.addImage({ base64: asqa, extension: "png" }), {
    tl: { col: 0.1, row: 1.1 }, ext: { width: 125, height: 63 },
  });
  sheet.addImage(workbook.addImage({ base64: molsa, extension: "png" }), {
    tl: { col: 5.23, row: 0.85 }, ext: { width: 94, height: 84 },
  });

  sheet.mergeCells("A8:F8");
  sheet.getRow(8).height = 30;
  sheet.getCell("A8").value = t("payments.statistics");
  sheet.getCell("A8").font = { name: "Arial", bold: true, size: 16, color: { argb: "FFFFFFFF" } };
  sheet.getCell("A8").fill = { type: "pattern", pattern: "solid", fgColor: { argb: navy } };
  sheet.getCell("A8").alignment = { horizontal: "center", vertical: "middle" };

  const metadata = [
    [t("payments.search"), filters.query || t("payments.allReferences")],
    [t("payments.purpose"), filters.purpose ? t("payments.purposes." + filters.purpose) : t("payments.allPurposes")],
    [t("payments.status"), filters.status ? t("payments.statuses." + filters.status) : t("payments.allStatuses")],
  ];
  metadata.forEach(([label, value], index) => {
    const row = index + 9;
    sheet.getRow(row).height = 20;
    sheet.getCell(row, 1).value = label;
    sheet.getCell(row, 1).font = { name: "Arial", bold: true, color: { argb: navy } };
    sheet.mergeCells(row, 2, row, 6);
    sheet.getCell(row, 2).value = value;
  });

  sheet.getCell("A13").value = t("payments.totalRecords");
  sheet.getCell("B13").value = statistics.paymentCount;
  sheet.mergeCells("C13:E13");
  sheet.getCell("C13").value = t("payments.amountPaid");
  sheet.getCell("F13").value = statistics.paidAmount;
  sheet.getCell("F13").numFmt = moneyFormat;
  sheet.getRow(13).height = 24;
  sheet.getRow(13).eachCell((cell) => {
    cell.font = { name: "Arial", bold: true, color: { argb: navy } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFDDF0EA" } };
    cell.alignment = { vertical: "middle", wrapText: true };
  });

  const rows = [
    [t("payments.status"), t("payments.totalRecords"), t("payments.amount"), t("payments.noAmount")],
    ...statistics.statuses.map((item) => [
      t("payments.statuses." + item.status), item.count, item.amount, item.missingAmountCount,
    ]),
  ];
  rows.forEach((values, index) => {
    const row = index + 15;
    sheet.getRow(row).height = index === 0 ? 30 : 23;
    sheet.mergeCells(row, 3, row, 4);
    sheet.mergeCells(row, 5, row, 6);
    [1, 2, 3, 5].forEach((column, valueIndex) => {
      const cell = sheet.getCell(row, column);
      cell.value = values[valueIndex];
      cell.font = { name: "Arial", bold: index === 0, color: { argb: index === 0 ? "FFFFFFFF" : navy } };
      cell.fill = {
        type: "pattern", pattern: "solid",
        fgColor: { argb: index === 0 ? navy : index % 2 === 0 ? "FFF1F5F9" : "FFFFFFFF" },
      };
      cell.alignment = { vertical: "middle", wrapText: true };
      if (index > 0 && column === 3) cell.numFmt = moneyFormat;
    });
  });

  sheet.pageSetup.printArea = "A1:F" + (14 + rows.length);
  const buffer = await workbook.xlsx.writeBuffer();
  const url = URL.createObjectURL(new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  }));
  const link = document.createElement("a");
  link.href = url;
  link.download = t("payments.exportFilename") + ".xlsx";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
