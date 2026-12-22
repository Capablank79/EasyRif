import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/plantilla-responsables/route";

describe("API /api/plantilla-responsables", () => {
  it("genera un archivo XLSX válido con cabeceras de descarga y seguridad", async () => {
    const res = await GET();

    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toBe(
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
    expect(res.headers.get("Content-Disposition")).toBe(
      'attachment; filename="plantilla-responsables-easyrif.xlsx"',
    );
    expect(res.headers.get("Cache-Control")).toBe("public, max-age=86400");
    expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff");

    const buf = Buffer.from(await res.arrayBuffer());
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buf as unknown as ArrayBuffer);

    const sheet = wb.getWorksheet("Responsables");
    expect(sheet).toBeDefined();
    expect(sheet!.getRow(1).values).toEqual([undefined, "nombre", "email", "teléfono", "folios"]);
  });
});
