"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, CalendarX2, ChevronLeft, ChevronRight, MapPin } from "lucide-react";

import type { ActivityType, PublicActivity } from "@/features/ecosystem";
import { ACTIVITY_MODALITY_LABELS, ACTIVITY_SCOPE_LABELS, ACTIVITY_TYPE_LABELS } from "@/lib/ecosystem";
import { cn } from "@/lib/utils";

import {
  boDayKey,
  buildMonthGrid,
  groupByDay,
  monthOfKey,
  nextEventDay,
  sameMonth,
  shiftMonth,
  type MonthRef,
} from "../calendar";
import { CTA } from "../content";
import { FairRegistrationSheet, type FairRegisterHandler } from "./fair-registration-sheet";
import { Container, SectionHeading } from "./primitives";

const TZ = "America/La_Paz";
const timeFmt = new Intl.DateTimeFormat("es-BO", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: TZ });
const shortDateFmt = new Intl.DateTimeFormat("es-BO", { day: "numeric", month: "short", timeZone: TZ });
const monthFmt = new Intl.DateTimeFormat("es-BO", { month: "long", year: "numeric", timeZone: "UTC" });
const longDayFmt = new Intl.DateTimeFormat("es-BO", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const cellLabelFmt = new Intl.DateTimeFormat("es-BO", { day: "numeric", month: "long", timeZone: "UTC" });

const WEEKDAYS = [
  { short: "L", full: "lunes" },
  { short: "M", full: "martes" },
  { short: "M", full: "miércoles" },
  { short: "J", full: "jueves" },
  { short: "V", full: "viernes" },
  { short: "S", full: "sábado" },
  { short: "D", full: "domingo" },
] as const;

/** El tipo se distingue por forma y color, nunca solo por color. */
const TYPE_MARK: Record<ActivityType, string> = {
  feria: "rounded-full bg-accent-bright",
  convocatoria: "rounded-[2px] bg-primary",
  evento: "rotate-45 rounded-[2px] bg-ink-2",
};

const utcDate = (key: string) => new Date(`${key}T00:00:00Z`);
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function TypeMark({ type, className }: { type: ActivityType; className?: string }) {
  return <span aria-hidden="true" className={cn("inline-block size-2 shrink-0", TYPE_MARK[type], className)} />;
}

/**
 * Agenda pública: título y un calendario mensual. Al tocar un día con actividades el calendario se
 * desliza a un lado y el detalle de ese día (hora, lugar, cupos y la acción de cada actividad) ocupa su
 * lugar; «Volver al calendario» o Esc regresan. Las ferias con registro abierto llevan al formulario rápido.
 */
export function PublicCalendar({
  activities,
  onRegisterFair,
}: {
  activities: PublicActivity[];
  onRegisterFair: FairRegisterHandler;
}) {
  const [today] = useState(() => boDayKey(new Date()));
  const [visible, setVisible] = useState<MonthRef>(() => monthOfKey(boDayKey(new Date())));
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  /** Verdadero tras volver del detalle: el calendario entra desde la izquierda. */
  const [returning, setReturning] = useState(false);
  /** Sentido del último cambio de mes: el mes nuevo entra desde ese lado. */
  const [monthDir, setMonthDir] = useState<"next" | "prev">("next");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selectedFairId, setSelectedFairId] = useState<number | null>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const lastDayRef = useRef<string | null>(null);

  const openFairs = useMemo(
    () => activities.filter((a) => a.tipo === "feria" && a.registro_feria_abierto),
    [activities],
  );
  const byDay = useMemo(() => groupByDay(activities), [activities]);
  const grid = useMemo(() => buildMonthGrid(visible), [visible]);

  const monthHasEvents = grid.some((c) => c.inMonth && byDay.has(c.key));
  const nextDay = nextEventDay(byDay.keys(), today);
  const dayEvents = selectedDay ? (byDay.get(selectedDay) ?? []) : [];
  const showDetail = selectedDay !== null && dayEvents.length > 0;

  const goToDay = (key: string) => {
    setVisible(monthOfKey(key));
    lastDayRef.current = key;
    setReturning(false);
    setSelectedDay(key);
  };
  const backToCalendar = () => {
    setReturning(true);
    setSelectedDay(null);
  };
  const changeMonth = (delta: 1 | -1) => {
    setMonthDir(delta === 1 ? "next" : "prev");
    setVisible((v) => shiftMonth(v, delta));
  };
  const openFairForm = (fairId: number) => {
    setSelectedFairId(fairId);
    setSheetOpen(true);
  };

  // Esc vuelve al calendario, salvo que el formulario de la feria esté abierto (ese ya lo cierra con Esc).
  useEffect(() => {
    if (!showDetail || sheetOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") backToCalendar();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showDetail, sheetOpen]);

  // El foco acompaña el cambio de vista: al botón «Volver» y, al regresar, al día que se abrió.
  useEffect(() => {
    if (showDetail) {
      backRef.current?.focus({ preventScroll: true });
    } else if (returning && lastDayRef.current) {
      viewRef.current?.querySelector<HTMLElement>(`[data-day="${lastDayRef.current}"]`)?.focus({ preventScroll: true });
    }
  }, [showDetail, returning]);

  const monthTitle = capitalize(monthFmt.format(new Date(Date.UTC(visible.year, visible.month, 1))));
  const isCurrentMonth = sameMonth(visible, monthOfKey(today));

  return (
    <section id="agenda" aria-labelledby="agenda-title" className="scroll-mt-20 overflow-x-clip bg-background py-24 sm:py-28">
      <Container>
        <SectionHeading id="agenda-title" size="md" className="mx-auto max-w-[18ch] text-center">
          Agenda pública y ferias.
        </SectionHeading>

        <div ref={viewRef} className="mx-auto mt-10 max-w-4xl">
          {showDetail && selectedDay ? (
            <div key="detail" className="landing-view-from-right">
              <button
                ref={backRef}
                type="button"
                onClick={backToCalendar}
                className="-ml-2 inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-lg px-2 text-sm font-semibold text-primary outline-none hover:bg-card focus-visible:ring-3 focus-visible:ring-primary/30"
              >
                <ChevronLeft aria-hidden="true" className="size-5" />
                Volver al calendario
              </button>
              <p className="mt-4 text-sm font-semibold text-primary">
                {dayEvents.length} {dayEvents.length === 1 ? "actividad" : "actividades"}
              </p>
              <h3 className="mt-1 font-heading text-2xl font-bold tracking-[-.02em] text-navy-950 first-letter:uppercase">
                {longDayFmt.format(utcDate(selectedDay))}
              </h3>
              <ol className="mt-6 divide-y divide-border border-y border-border">
                {dayEvents.map((act) => (
                  <li key={act.actividad_id} className="py-6">
                    <ActivityDetail activity={act} onRegister={openFairForm} />
                  </li>
                ))}
              </ol>
            </div>
          ) : (
            <div key="calendar" className={returning ? "landing-view-from-left" : undefined}>
              <div className="flex items-center justify-between gap-3">
                <h3
                  key={monthTitle}
                  aria-live="polite"
                  className={cn(
                    "font-heading text-2xl font-bold tracking-[-.02em] text-navy-950",
                    monthDir === "next" ? "landing-view-from-right" : "landing-view-from-left",
                  )}
                >
                  {monthTitle}
                </h3>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMonthDir(monthOfKey(today).year * 12 + monthOfKey(today).month > visible.year * 12 + visible.month ? "next" : "prev");
                      setVisible(monthOfKey(today));
                    }}
                    disabled={isCurrentMonth}
                    className="min-h-11 cursor-pointer rounded-lg px-3 text-sm font-semibold text-primary outline-none hover:bg-card focus-visible:ring-3 focus-visible:ring-primary/30 disabled:cursor-default disabled:text-muted-foreground disabled:hover:bg-transparent"
                  >
                    Hoy
                  </button>
                  <button
                    type="button"
                    aria-label="Mes anterior"
                    onClick={() => changeMonth(-1)}
                    className="inline-flex size-11 cursor-pointer items-center justify-center rounded-lg text-ink-2 outline-none hover:bg-card focus-visible:ring-3 focus-visible:ring-primary/30"
                  >
                    <ChevronLeft aria-hidden="true" className="size-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Mes siguiente"
                    onClick={() => changeMonth(1)}
                    className="inline-flex size-11 cursor-pointer items-center justify-center rounded-lg text-ink-2 outline-none hover:bg-card focus-visible:ring-3 focus-visible:ring-primary/30"
                  >
                    <ChevronRight aria-hidden="true" className="size-5" />
                  </button>
                </div>
              </div>

              <table className="mt-4 w-full table-fixed border-separate border-spacing-1">
                <caption className="sr-only">Calendario de {monthTitle}. Los días con actividades son botones.</caption>
                <thead>
                  <tr>
                    {WEEKDAYS.map((d) => (
                      <th key={d.full} scope="col" abbr={d.full} className="pb-1 text-xs font-semibold text-muted-foreground">
                        <span aria-hidden="true">{d.short}</span>
                        <span className="sr-only">{d.full}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody key={`${visible.year}-${visible.month}`}>
                  {Array.from({ length: 6 }, (_, week) => (
                    <tr key={week}>
                      {grid.slice(week * 7, week * 7 + 7).map((cell, col) => {
                        const index = week * 7 + col;
                        const events = byDay.get(cell.key);
                        const isToday = cell.key === today;
                        const types = events ? [...new Set(events.map((e) => e.tipo))] : [];
                        const base = cn(
                          "landing-day-in relative flex h-12 w-full flex-col items-center justify-center rounded-xl text-[15px] tabular-nums sm:h-16",
                          !cell.inMonth && "text-muted-foreground/50",
                          isToday && "font-bold text-primary ring-2 ring-primary/40 ring-inset",
                        );
                        const tipId = `agenda-tip-${cell.key}`;
                        const tipAlign = col <= 1 ? "left-0" : col >= 5 ? "right-0" : "left-1/2 -translate-x-1/2";
                        return (
                          <td key={cell.key} className="p-0">
                            {events ? (
                              <button
                                type="button"
                                data-day={cell.key}
                                style={{ "--i": index } as CSSProperties}
                                aria-label={`${cellLabelFmt.format(utcDate(cell.key))}, ${events.length} ${events.length === 1 ? "actividad" : "actividades"}`}
                                aria-describedby={tipId}
                                onClick={() => goToDay(cell.key)}
                                className={cn(
                                  base,
                                  "group/day cursor-pointer bg-card font-semibold text-navy-950 outline-none transition-[transform,background-color,box-shadow] duration-200 ease-out hover:z-30 hover:-translate-y-0.5 hover:scale-105 hover:bg-blue-50 hover:shadow-card-deep focus-visible:z-30 focus-visible:ring-3 focus-visible:ring-primary/40 active:scale-95",
                                )}
                              >
                                {cell.day}
                                <span className="mt-1 flex h-2 items-center gap-1">
                                  {types.map((t) => (
                                    <TypeMark key={t} type={t} className="landing-day-pulse landing-ambient size-1.5" />
                                  ))}
                                </span>
                                <span
                                  id={tipId}
                                  role="tooltip"
                                  className={cn(
                                    "pointer-events-none invisible absolute bottom-full mb-2 w-60 translate-y-1 rounded-xl bg-navy-950 p-3 text-left text-white opacity-0 shadow-overlay transition-[opacity,transform,visibility] duration-150 ease-out group-hover/day:visible group-hover/day:translate-y-0 group-hover/day:opacity-100 group-focus-visible/day:visible group-focus-visible/day:translate-y-0 group-focus-visible/day:opacity-100",
                                    tipAlign,
                                  )}
                                >
                                  <span className="block text-xs font-semibold text-white/70 first-letter:uppercase">
                                    {longDayFmt.format(utcDate(cell.key))}
                                  </span>
                                  <span className="mt-1.5 flex flex-col gap-1.5">
                                    {events.slice(0, 3).map((e) => (
                                      <span key={e.actividad_id} className="flex items-start gap-2 text-[13px] font-medium leading-snug">
                                        <TypeMark type={e.tipo} className="mt-1.5 ring-1 ring-white/70" />
                                        <span className="min-w-0">
                                          <span className="block truncate">{e.titulo}</span>
                                          <span className="block text-xs font-normal tabular-nums text-white/70">
                                            {timeFmt.format(new Date(e.fecha_inicio))} · {ACTIVITY_TYPE_LABELS[e.tipo]}
                                          </span>
                                        </span>
                                      </span>
                                    ))}
                                    {events.length > 3 && (
                                      <span className="text-xs font-semibold text-white/70">+{events.length - 3} más</span>
                                    )}
                                  </span>
                                </span>
                              </button>
                            ) : (
                              <span style={{ "--i": index } as CSSProperties} className={cn(base, "text-ink-2")}>
                                {cell.day}
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>

              {!monthHasEvents && (
                <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-5 text-[15px] text-muted-foreground">
                  <CalendarX2 aria-hidden="true" className="size-5 shrink-0" />
                  <span>No hay actividades en {monthTitle.toLowerCase()}.</span>
                  {nextDay && (
                    <button
                      type="button"
                      onClick={() => goToDay(nextDay)}
                      className="min-h-11 cursor-pointer text-sm font-semibold text-primary outline-none hover:underline focus-visible:underline"
                    >
                      Ir a la próxima actividad
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </Container>

      <FairRegistrationSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        openFairs={openFairs}
        selectedFairId={selectedFairId}
        onRegisterFair={onRegisterFair}
      />
    </section>
  );
}


function ActivityDetail({ activity: act, onRegister }: { activity: PublicActivity; onRegister: (id: number) => void }) {
  const isOpenFair = act.tipo === "feria" && act.registro_feria_abierto;
  const isFull = act.cupos !== null && act.inscritos >= act.cupos;
  const start = timeFmt.format(new Date(act.fecha_inicio));
  const endsOtherDay = act.fecha_fin && boDayKey(act.fecha_fin) !== boDayKey(act.fecha_inicio);
  const when = act.fecha_fin
    ? endsOtherDay
      ? `${start} · hasta el ${shortDateFmt.format(new Date(act.fecha_fin)).replace(".", "")}`
      : `${start} a ${timeFmt.format(new Date(act.fecha_fin))}`
    : start;

  return (
    <article>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-primary">
        <TypeMark type={act.tipo} />
        {ACTIVITY_TYPE_LABELS[act.tipo]}
        <span className="font-normal text-muted-foreground">
          · {ACTIVITY_SCOPE_LABELS[act.alcance]} · {ACTIVITY_MODALITY_LABELS[act.modalidad]}
        </span>
      </p>
      <h4 className="mt-1.5 font-heading text-xl font-bold tracking-[-.015em] text-foreground">{act.titulo}</h4>
      <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-medium text-ink-2">
        <span className="tabular-nums">{when}</span>
        {act.lugar && (
          <span className="inline-flex items-center gap-1">
            <MapPin aria-hidden="true" className="size-3.5" />
            {act.lugar}
          </span>
        )}
      </p>
      {act.descripcion && (
        <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-muted-foreground">{act.descripcion}</p>
      )}

      {act.cupos !== null && (
        <div className="mt-4">
          <div className="flex justify-between text-xs font-medium text-muted-foreground tabular-nums">
            <span>Stands ocupados</span>
            <span>
              {act.inscritos} de {act.cupos}
            </span>
          </div>
          <div
            role="meter"
            aria-label="Stands ocupados"
            aria-valuemin={0}
            aria-valuemax={act.cupos}
            aria-valuenow={Math.min(act.inscritos, act.cupos)}
            className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-border"
          >
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${act.cupos > 0 ? Math.min(100, (act.inscritos / act.cupos) * 100) : 0}%` }}
            />
          </div>
        </div>
      )}

      <div className="mt-5">
        {isOpenFair ? (
          <button
            type="button"
            disabled={isFull}
            onClick={() => onRegister(act.actividad_id)}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-xl bg-primary px-5 text-sm font-bold text-white outline-none transition-colors hover:bg-primary-hover focus-visible:ring-3 focus-visible:ring-primary/35 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isFull ? "Cupos completos" : CTA.registerFair}
          </button>
        ) : act.enlace_externo ? (
          <a
            href={act.enlace_externo}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary outline-none hover:underline focus-visible:underline"
          >
            Ver bases
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
        ) : (
          <span className="text-xs font-medium text-muted-foreground">Acceso abierto</span>
        )}
      </div>
    </article>
  );
}
