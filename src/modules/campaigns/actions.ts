"use server";

import { revalidatePath } from "next/cache";
import { handleActionError, str, uuidField as uuid } from "@/lib/action-helpers";
import { getAppTimeZone } from "@/lib/env";
import { campaignScheduleForDate, parseFolioList } from "@/lib/raffle-primitives";
import { requireUser } from "@/modules/auth/session";
import { AuthorizationError } from "@/modules/organizations/permissions";
import { getDb } from "@/platform/db/client";
import { MAX_SELLER_IMPORT_BYTES } from "./import-types";
import { CampaignError, assignBooklets, createSeller, extendSalesClose, revokeSeller, unassignBooklets } from "./service";
import { importSellerRows, parseSellerWorkbook, previewSellerImport } from "./seller-import";

export interface CampaignFormState {
  error?: string;
  ok?: string;
}

function toState(e: unknown): CampaignFormState {
  return handleActionError<CampaignFormState>(e, (err) =>
    err instanceof CampaignError ? { error: err.message } : null,
  );
}

async function run(fd: FormData, fn: (userId: string, raffleId: string) => Promise<string>): Promise<CampaignFormState> {
  const user = await requireUser();
  const raffleId = uuid(fd, "raffleId");
  if (!raffleId) return { error: "Rifa no válida." };
  try {
    const ok = await fn(user.id, raffleId);
    revalidatePath(`/panel/rifas/${raffleId}/responsables`);
    revalidatePath(`/panel/rifas/${raffleId}`);
    return { ok };
  } catch (e) {
    return toState(e);
  }
}

export async function createSellerAction(_: CampaignFormState, fd: FormData) {
  return run(fd, async (u, r) => {
    await createSeller(getDb(), u, r, str(fd, "displayName"));
    return "Responsable creado.";
  });
}

function importFormValues(fd: FormData) {
  const raffleId = uuid(fd, "raffleId");
  const file = fd.get("file");
  if (!raffleId) throw new CampaignError("invalid", "Rifa no válida.");
  if (!(file instanceof File)) throw new CampaignError("invalid", "Selecciona un archivo .xlsx.");
  if (file.size === 0 || file.size > MAX_SELLER_IMPORT_BYTES) {
    throw new CampaignError(
      "invalid",
      `El archivo debe pesar entre 1 byte y ${MAX_SELLER_IMPORT_BYTES / 1024 / 1024} MB.`,
    );
  }
  return { raffleId, file };
}

function importError(e: unknown) {
  if (e instanceof CampaignError) return e.message;
  if (e instanceof AuthorizationError) return "Tu rol no permite importar responsables.";
  throw e;
}

export async function previewSellerImportAction(fd: FormData) {
  const user = await requireUser();
  try {
    const { raffleId, file } = importFormValues(fd);
    const rows = await parseSellerWorkbook(file.name, Buffer.from(await file.arrayBuffer()));
    return { preview: await previewSellerImport(getDb(), user.id, raffleId, rows) };
  } catch (e) {
    return { error: importError(e) };
  }
}

export async function importSellerWorkbookAction(fd: FormData) {
  const user = await requireUser();
  try {
    const { raffleId, file } = importFormValues(fd);
    const rows = await parseSellerWorkbook(file.name, Buffer.from(await file.arrayBuffer()));
    const result = await importSellerRows(getDb(), user.id, raffleId, rows);
    revalidatePath(`/panel/rifas/${raffleId}/responsables`);
    revalidatePath(`/panel/rifas/${raffleId}`);
    return { result };
  } catch (e) {
    return { error: importError(e) };
  }
}

export async function assignBookletsAction(_: CampaignFormState, fd: FormData) {
  return run(fd, async (u, r) => {
    const sellerId = uuid(fd, "sellerId");
    if (!sellerId) throw new CampaignError("invalid", "Seleccione un responsable.");
    const folios = parseFolioList(str(fd, "folios"));
    if (!folios || folios.length === 0) throw new CampaignError("invalid", "Folios no válidos. Ejemplo: 1-5, 8.");
    const res = await assignBooklets(getDb(), u, r, sellerId, folios, {
      allowReassign: str(fd, "allowReassign") === "on",
    });
    return `Asignados: ${res.assigned.length}, reasignados: ${res.reassigned.length}, sin cambios: ${res.unchanged.length}.`;
  });
}

export async function unassignBookletsAction(_: CampaignFormState, fd: FormData) {
  return run(fd, async (u, r) => {
    const folios = parseFolioList(str(fd, "folios"));
    if (!folios || folios.length === 0) throw new CampaignError("invalid", "Folios no válidos. Ejemplo: 1-5, 8.");
    const done = await unassignBooklets(getDb(), u, r, folios);
    return `Talonarios sin responsable: ${done.length}.`;
  });
}

export async function revokeSellerAction(_: CampaignFormState, fd: FormData) {
  return run(fd, async (u, r) => {
    const sellerId = uuid(fd, "sellerId");
    if (!sellerId) throw new CampaignError("invalid", "Responsable no válido.");
    await revokeSeller(getDb(), u, r, sellerId);
    return "Responsable revocado.";
  });
}

export async function extendSalesAction(_: CampaignFormState, fd: FormData) {
  return run(fd, async (u, r) => {
    const schedule = campaignScheduleForDate(str(fd, "drawDate"), getAppTimeZone());
    if (!schedule) throw new CampaignError("invalid", "Selecciona una fecha válida para el cierre.");
    if (schedule.salesClosesAt.getTime() <= Date.now()) throw new CampaignError("invalid", "El cierre de ventas debe estar en el futuro.");
    await extendSalesClose(getDb(), u, r, { ...schedule, reason: str(fd, "reason") });
    return "Plazo extendido y registrado en auditoría.";
  });
}
