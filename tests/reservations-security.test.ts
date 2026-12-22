import { describe, expect, it, vi } from "vitest";
import type { Database } from "@/platform/db/types";

const redirectMock = vi.fn();
const headersMock = vi.fn(async () => new Headers({ "x-forwarded-for": "127.0.0.1" }));
const reserveNumbersMock = vi.fn();

vi.mock("next/navigation", () => ({
  redirect: (...args: unknown[]) => redirectMock(...args),
}));

vi.mock("next/headers", () => ({
  headers: () => headersMock(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/platform/db/client", () => ({
  getDb: () => ({}),
}));

describe("P0.1 seguridad de tokens en reservas", () => {
  it("generateAccessToken genera tokens aleatorios de 43 caracteres base64url", async () => {
    const { generateAccessToken, TOKEN_RE } = await import("@/modules/reservations/service");
    const tokens = new Set(Array.from({ length: 10 }, () => generateAccessToken()));
    expect(tokens.size).toBe(10);
    for (const t of tokens) {
      expect(t).toMatch(TOKEN_RE);
    }
  });

  it("reserveNumbers en replay idempotente devuelve token: null y no filtra el token original", async () => {
    const { reserveNumbers } = await import("@/modules/reservations/service");
    let call = 0;
    const tx = {
      execute: vi.fn(async () => {
        call += 1;
        if (call === 1) {
          return [{ id: "raffle-1", organization_id: "org-1", price_cents: 1000, currency: "CLP", numbering_mode: "individual", closed: false }];
        }
        if (call === 2) {
          return [{ id: "order-1" }];
        }
        if (call === 3) {
          return [{
            id: "order-1",
            status: "pending",
            total_cents: 1000,
            currency: "CLP",
            expires_at: new Date(Date.now() + 60_000),
            seller_id: null,
            title: "Rifa Demo",
            slug: "rifa-demo",
            price_cents: 1000,
            raffle_status: "published",
            sales_open: true,
            simulation_confirmed_at: null,
            simulation_paid_at: null,
          }];
        }
        return [{ number: "001", local_number: null, participant_name: "Ana" }];
      }),
    };
    const db = {
      transaction: async <T>(fn: (tx: unknown) => Promise<T>) => fn(tx),
    } as unknown as Database;

    const res = await reserveNumbers(db, {
      slug: "rifa-demo",
      numbers: ["001"],
      requestKey: "request-key-1234567890",
      buyer: { name: "Comprador", email: "c@example.invalid" },
    });

    expect(res.replay).toBe(true);
    expect(res.token).toBeNull();
    expect(res.reservation.orderId).toBe("order-1");
  });

  it("reserveAction en replay no redirige ni expone el token", async () => {
    vi.resetModules();
    redirectMock.mockClear();
    reserveNumbersMock.mockResolvedValueOnce({
      token: null,
      replay: true,
      reservation: {
        orderId: "order-1",
        status: "pending",
        numbers: ["001"],
        labels: ["001"],
        participants: [],
        unitPriceCents: 1000,
        totalCents: 1000,
        currency: "CLP",
        expiresAt: new Date(),
        raffleTitle: "Rifa",
        raffleSlug: "rifa",
        isDemo: true,
        canConfirmSimulation: true,
        simulationConfirmedAt: null,
        simulationPaidAt: null,
      },
    });
    vi.doMock("@/modules/reservations/service", async (importOriginal) => {
      const actual = await importOriginal<typeof import("@/modules/reservations/service")>();
      return { ...actual, reserveNumbers: reserveNumbersMock };
    });

    const { reserveAction } = await import("@/modules/reservations/actions");
    const fd = new FormData();
    fd.set("slug", "rifa");
    fd.set("numbers", "001");
    fd.set("requestKey", "request-key-1234567890");
    fd.set("name", "Comprador");
    fd.set("email", "c@example.invalid");
    fd.set("consent", "on");

    const state = await reserveAction({}, fd);
    expect(redirectMock).not.toHaveBeenCalled();
    expect(state.error).toBeTruthy();
  });
});
