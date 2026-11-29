import { describe, expect, it } from "vitest";

import type { PublicActivity } from "@/features/ecosystem";

import { boDayKey, buildMonthGrid, groupByDay, nextEventDay, shiftMonth } from "./calendar";

const act = (id: number, inicio: string, fin: string | null = null): PublicActivity =>
  ({ actividad_id: id, fecha_inicio: inicio, fecha_fin: fin }) as PublicActivity;

describe("calendario público", () => {
  it("la rejilla tiene 42 celdas y arranca en lunes", () => {
    const grid = buildMonthGrid({ year: 2026, month: 10 }); // noviembre 2026: 1 es domingo
    expect(grid).toHaveLength(42);
    expect(grid[0].key).toBe("2026-10-26");
    expect(grid[6]).toMatchObject({ key: "2026-11-01", day: 1, inMonth: true });
  });

  it("febrero bisiesto tiene 29 días en el mes", () => {
    const days = buildMonthGrid({ year: 2028, month: 1 }).filter((c) => c.inMonth);
    expect(days).toHaveLength(29);
  });

  it("usa la fecha de Bolivia (UTC−4)", () => {
    expect(boDayKey("2026-12-13T02:00:00Z")).toBe("2026-12-12");
  });

  it("agrupa por día y expande rangos", () => {
    const map = groupByDay([act(1, "2026-12-12T14:00:00Z"), act(2, "2026-12-12T13:00:00Z", "2026-12-14T20:00:00Z")]);
    expect(map.get("2026-12-12")?.map((a) => a.actividad_id)).toEqual([2, 1]);
    expect([...map.keys()].sort()).toEqual(["2026-12-12", "2026-12-13", "2026-12-14"]);
  });

  it("navega entre meses cruzando años y halla el próximo evento", () => {
    expect(shiftMonth({ year: 2026, month: 11 }, 1)).toEqual({ year: 2027, month: 0 });
    expect(shiftMonth({ year: 2026, month: 0 }, -1)).toEqual({ year: 2025, month: 11 });
    expect(nextEventDay(["2026-12-19", "2026-12-12"], "2026-11-28")).toBe("2026-12-12");
    expect(nextEventDay(["2026-12-12"], "2027-01-01")).toBeNull();
  });
});
