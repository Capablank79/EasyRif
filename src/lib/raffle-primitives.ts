import { DEFAULT_TIME_ZONE } from "./env";

const MIN_FOLIO_WIDTH = 4;
const KEY_RE = /^T(\d{4,5})N(\d{2,4})$/;

export function formatFolio(folio: number, width = MIN_FOLIO_WIDTH): string {
  return String(folio).padStart(width, "0");
}

export function parseParticipationKey(key: string): { folio: string; local: string } | null {
  const m = KEY_RE.exec(key);
  return m ? { folio: m[1], local: m[2] } : null;
}

/** Referencia visible "T-0007 / N-14". En rifas individuales devuelve el número tal cual. */
export function participationLabel(key: string, isBooklet: boolean): string {
  if (!isBooklet) return key;
  const p = parseParticipationKey(key);
  return p ? `T-${p.folio} / N-${p.local}` : key;
}

function partsIn(ms: number, tz: string) {
  const f = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const p: Record<string, number> = {};
  for (const x of f.formatToParts(new Date(ms))) if (x.type !== "literal") p[x.type] = Number(x.value);
  return p;
}

function offsetMs(ms: number, tz: string): number {
  const p = partsIn(ms, tz);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000;
}

/** "2026-12-31T18:00" interpretado en la zona del proyecto → instante UTC. null si es inválido. */
export function zonedLocalToUtc(local: string, tz: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(local.trim());
  if (!m) return null;
  const [y, mo, d, h, mi] = m.slice(1).map(Number);
  const naive = Date.UTC(y, mo - 1, d, h, mi);
  const check = new Date(naive);
  if (check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== d || h > 23 || mi > 59) return null;
  let guess = naive - offsetMs(naive, tz);
  guess = naive - offsetMs(guess, tz);
  const out = new Date(guess);
  return Number.isNaN(out.getTime()) ? null : out;
}

/** Genera el calendario comercial fijo para una fecha local de Santiago. */
export function campaignScheduleForDate(
  date: string,
  tz = DEFAULT_TIME_ZONE,
): { salesClosesAt: Date; drawAt: Date } | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const salesClosesAt = zonedLocalToUtc(`${date}T22:00`, tz);
  const drawAt = zonedLocalToUtc(`${date}T22:30`, tz);
  return salesClosesAt && drawAt ? { salesClosesAt, drawAt } : null;
}

/** Instante UTC → valor para `<input type="datetime-local">` en la zona del proyecto. */
export function utcToZonedInput(date: Date | null, tz: string): string {
  if (!date) return "";
  const p = partsIn(date.getTime(), tz);
  const z = (n: number, w = 2) => String(n).padStart(w, "0");
  return `${z(p.year, 4)}-${z(p.month)}-${z(p.day)}T${z(p.hour)}:${z(p.minute)}`;
}

export interface CampaignCounts {
  total: number;
  available: number;
  reservedDemo: number;
  sold: number;
}

export type CampaignPhase = "sin_fechas" | "ventas_abiertas" | "cerrada_incompleta" | "cerrada_completa";

export interface CampaignState {
  phase: CampaignPhase;
  salesOpen: boolean;
  /** Siempre false en BUILD-008: el sorteo real no existe todavía. */
  drawEnabled: false;
  /** Motivos por los que el sorteo futuro seguiría bloqueado (informativo). */
  drawBlockers: string[];
}

export function computeCampaignState(
  c: { salesClosesAt: Date | null; drawAt: Date | null },
  counts: CampaignCounts,
  now: Date = new Date(),
): CampaignState {
  const blockers = ["El sorteo real no está disponible en esta fase."];
  if (!c.salesClosesAt || !c.drawAt) {
    return {
      phase: "sin_fechas",
      salesOpen: true,
      drawEnabled: false,
      drawBlockers: [...blockers, "Faltan las fechas de la campaña."],
    };
  }
  const closed = now.getTime() >= c.salesClosesAt.getTime();
  const complete = counts.total > 0 && counts.sold === counts.total;
  if (!closed) blockers.push("Las ventas siguen abiertas.");
  if (now.getTime() < c.drawAt.getTime()) blockers.push("Aún no llega la fecha del sorteo.");
  if (!complete) blockers.push(`Faltan ${counts.total - counts.sold} participaciones por estar vendidas.`);
  return {
    phase: !closed ? "ventas_abiertas" : complete ? "cerrada_completa" : "cerrada_incompleta",
    salesOpen: !closed,
    drawEnabled: false,
    drawBlockers: blockers,
  };
}

/** "1-5, 8, 10-12" → [1,2,3,4,5,8,10,11,12] (sin duplicados, ordenado, tope de elementos). */
export function parseFolioList(raw: string, max = 2000): number[] | null {
  const out = new Set<number>();
  for (const part of raw.split(/[,\s;]+/).filter(Boolean)) {
    const m = /^(\d{1,5})(?:-(\d{1,5}))?$/.exec(part);
    if (!m) return null;
    const a = Number(m[1]);
    const b = m[2] === undefined ? a : Number(m[2]);
    if (a < 1 || b < a || b - a >= max) return null;
    for (let i = a; i <= b; i++) {
      out.add(i);
      if (out.size > max) return null;
    }
  }
  return out.size > 0 ? [...out].sort((x, y) => x - y) : null;
}
