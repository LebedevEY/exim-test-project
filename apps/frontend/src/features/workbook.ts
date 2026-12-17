import ExcelJS from "exceljs";
import type { Product } from "@expim/contracts";
import { columns, type ExportOptions } from "./export";

const fill = (argb: string): ExcelJS.Fill => ({
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: "FF" + argb },
});
const font = (
  color: string,
  bold = false,
  size = 10,
): Partial<ExcelJS.Font> => ({
  name: "Calibri",
  size,
  bold,
  color: { argb: "FF" + color },
});
const formats = {
  text: "@",
  units: "#,##0;[Red](#,##0);0",
  money: "#,##0.00;[Red](#,##0.00);0.00",
  percent: "0.0%;[Red](0.0%);0.0%",
};
export async function workbook(products: Product[], options: ExportOptions) {
  const fields = columns(products);
  const book = new ExcelJS.Workbook();
  book.creator = "EXPIM";
  const sheet = book.addWorksheet("Экономика товаров", {
    views: [{ state: "frozen", xSplit: 2, ySplit: 3, showGridLines: false }],
    pageSetup: {
      orientation: "landscape",
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      printTitlesRow: "1:3",
    },
  });
  const date = (v: string) => v.split("-").reverse().join(".");
  const banner = (row: number, text: string) => {
    sheet.mergeCells(row, 1, row, fields.length);
    const cell = sheet.getCell(row, 1);
    cell.value = text;
    cell.fill = fill(row === 1 ? "142542" : "E8EFFF");
    cell.font = font(
      row === 1 ? "FFFFFF" : "304773",
      true,
      row === 1 ? 15 : 10,
    );
    cell.alignment = { vertical: "middle", indent: 1 };
    sheet.getRow(row).height = row === 1 ? 33 : 24;
  };
  banner(1, "EXPIM    /    Экономика товаров");
  banner(
    2,
    [
      date(options.start) + " — " + date(options.end),
      options.market || "Все площадки",
      options.selection ? "Выборка" : "Полный отчёт",
      products.length + " SKU",
    ].join("     •     "),
  );
  const header = sheet.getRow(3);
  header.height = 34;
  fields.forEach((field, i) => {
    const col = sheet.getColumn(i + 1);
    col.width =
      field.label === "Товар"
        ? 43
        : field.kind === "text"
          ? 16
          : Math.max(17, field.label.length + 6);
    const cell = header.getCell(i + 1);
    cell.value = field.label;
    cell.font = font("FFFFFF", true);
    cell.fill = fill(field.emphasis ? "067861" : "3159C6");
    cell.alignment = {
      vertical: "middle",
      horizontal: "left",
      indent: 1,
      wrapText: true,
    };
  });
  products.forEach((item, index) => {
    const row = sheet.getRow(4 + index);
    row.height = Math.max(24, 16 * Math.ceil(item.name.length / 36));
    fields.forEach(({ read, kind, emphasis }, i) => {
      const cell = row.getCell(i + 1);
      const raw = read(item);
      cell.value =
        typeof raw === "number" && kind === "percent"
          ? raw / 100
          : (raw ?? "—");
      const negative = typeof raw === "number" && raw < 0;
      cell.numFmt = formats[kind];
      cell.font = font(
        negative ? "B22343" : emphasis ? "075D4D" : "1C2A42",
        emphasis || i === 1,
      );
      cell.fill = fill(
        emphasis
          ? negative
            ? "FFECEF"
            : "E6F7F1"
          : index % 2
            ? "F1F5FC"
            : "FFFFFF",
      );
      cell.alignment = {
        vertical: "middle",
        horizontal: kind === "text" ? "left" : "right",
        indent: 1,
        wrapText: kind === "text",
      };
    });
  });
  sheet.autoFilter = {
    from: { row: 3, column: 1 },
    to: { row: products.length + 3, column: fields.length },
  };
  const data = await book.xlsx.writeBuffer();
  return new Blob([new Uint8Array(data)], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}
