import { afterEach, describe, expect, it, vi } from "vitest";
import { isMailConfigured, sendMail } from "@/platform/mail";

describe("correo (modo demostración sin SMTP)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("isMailConfigured es falso sin SMTP_HOST", () => {
    expect(isMailConfigured({})).toBe(false);
    expect(isMailConfigured({ SMTP_HOST: "  " })).toBe(false);
  });

  it("isMailConfigured es verdadero con SMTP_HOST definido", () => {
    expect(isMailConfigured({ SMTP_HOST: "smtp.ejemplo.com" })).toBe(true);
  });

  it("sin SMTP configurado, registra el contenido en consola en vez de enviarlo", async () => {
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    await sendMail(
      { to: "ana@example.invalid", subject: "Recupera tu contraseña", text: "Enlace: https://x/restablecer-contrasena?token=abc" },
      {},
    );
    expect(info).toHaveBeenCalledTimes(1);
    const [logged] = info.mock.calls[0] as [string];
    expect(logged).toContain("ana@example.invalid");
    expect(logged).toContain("Recupera tu contraseña");
    expect(logged).toContain("token=abc");
  });
});
