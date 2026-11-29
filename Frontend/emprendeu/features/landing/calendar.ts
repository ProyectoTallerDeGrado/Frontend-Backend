import type { PublicActivity } from "@/features/ecosystem";

/**
 * Lógica pura del calendario público. Bolivia es UTC−4 fijo (sin horario de verano), así que
 * desplazamos el instante 4 h y leemos los getters UTC para obtener la fecha local sin librerías.
 */

const BO_OFFSET_MS = 4 * 60 * 60 * 1000;
const MAX_SPAN_DAYS = 62;

export interface MonthRef {
  year: number;
  /** 0-11 */
  month: number;
}

export interface GridCell {
  /** `YYYY-MM-DD` en hora de Bolivia. */
  key: string;
  day: number;
  inMonth: boolean;
}

const pad = (n: number) => String(n).padStart(2, "0");
const toKey = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;

/** Fecha local de Bolivia (`YYYY-MM-DD`) de un instante ISO o `Date`. */
export function boDayKey(value: string | Date): string {
  const d = new Date((value instanceof Date ? value.getTime() : Date.parse(value)) - BO_OFFSET_MS);
  return toKey(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

export function monthOfKey(key: string): MonthRef {
  const [y, m] = key.split("-").map(Number);
  return { year: y, month: m - 1 };
}

export function shiftMonth(ref: MonthRef, delta: number): MonthRef {
  const index = ref.year * 12 + ref.month + delta;
  return { year: Math.floor(index / 12), month: ((index % 12) + 12) % 12 };
}

export function sameMonth(a: MonthRef, b: MonthRef): boolean {
  return a.year === b.year && a.month === b.month;
}

/** Rejilla de 6 semanas (42 celdas) que arranca en lunes. */
export function buildMonthGrid({ year, month }: MonthRef): GridCell[] {
  const first = new Date(Date.UTC(year, month, 1));
  const lead = (first.getUTCDay() + 6) % 7;
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(Date.UTC(year, month, 1 - lead + i));
    return {
      key: toKey(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()),
      day: d.getUTCDate(),
      inMonth: d.getUTCMonth() === month,
    };
  });
}

/** Agrupa por día; una actividad con `fecha_fin` aparece en cada día del rango. */
export function groupByDay(activities: PublicActivity[]): Map<string, PublicActivity[]> {
  const byDay = new Map<string, PublicActivity[]>();
  const push = (key: string, act: PublicActivity) => {
    const list = byDay.get(key);
    if (list) list.push(act);
    else byDay.set(key, [act]);
  };
  for (const act of activities) {
    const startKey = boDayKey(act.fecha_inicio);
    push(startKey, act);
    if (!act.fecha_fin) continue;
    const endKey = boDayKey(act.fecha_fin);
    if (endKey <= startKey) continue;
    const cursor = new Date(`${startKey}T00:00:00Z`);
    for (let i = 0; i < MAX_SPAN_DAYS; i++) {
      cursor.setUTCDate(cursor.getUTCDate() + 1);
      const key = cursor.toISOString().slice(0, 10);
      if (key > endKey) break;
      push(key, act);
    }
  }
  for (const list of byDay.values()) list.sort((a, b) => Date.parse(a.fecha_inicio) - Date.parse(b.fecha_inicio));
  return byDay;
}

/** Primer día con eventos igual o posterior a `fromKey` (o `null`). */
export function nextEventDay(days: Iterable<string>, fromKey: string): string | null {
  let best: string | null = null;
  for (const key of days) if (key >= fromKey && (best === null || key < best)) best = key;
  return best;
}
