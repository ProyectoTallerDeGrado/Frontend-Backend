"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowUpRight, CalendarDays, CalendarX2, ChevronLeft, ChevronRight, Clock, Info, MapPin, Users } from "lucide-react";

import type { ActivityType, PublicActivity } from "@/features/ecosystem";
import { ACTIVITY_MODALITY_LABELS, ACTIVITY_SCOPE_LABELS, ACTIVITY_TYPE_LABELS } from "@/lib/ecosystem";
import { cn } from "@/lib/utils";

import {
  boDayKey,
  buildMonthGrid,
  groupByDay,
  monthOfKey,
  nextEventDay,
  shiftMonth,
  type MonthRef,
} from "../calendar";
import { AGENDA, CTA } from "../content";
import { FairRegistrationSheet, type FairRegisterHandler } from "./fair-registration-sheet";
import { Container, SectionHeading } from "./primitives";

const TZ = "America/La_Paz";
const timeFmt = new Intl.DateTimeFormat("es-BO", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: TZ });
const shortDateFmt = new Intl.DateTimeFormat("es-BO", { day: "numeric", month: "short", timeZone: TZ });
const monthFmt = new Intl.DateTimeFormat("es-BO", { month: "long", year: "numeric", timeZone: "UTC" });
const longDayFmt = new Intl.DateTimeFormat("es-BO", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const cellLabelFmt = new Intl.DateTimeFormat("es-BO", { day: "numeric", month: "long", timeZone: "UTC" });
const dayNumFmt = new Intl.DateTimeFormat("es-BO", { day: "numeric", timeZone: TZ });
const monthShortFmt = new Intl.DateTimeFormat("es-BO", { month: "short", timeZone: TZ });
const cardDateFmt = new Intl.DateTimeFormat("es-BO", { weekday: "short", day: "numeric", month: "short", timeZone: TZ });
const fullDateFmt = new Intl.DateTimeFormat("es-BO", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: TZ });

/** Foto de referencia por tipo (la actividad no trae imagen propia). */
const TYPE_PHOTO: Record<ActivityType, string> = {
  convocatoria: "/brand/agenda/convocatoria.jpg",
  evento: "/brand/agenda/evento.jpg",
  feria: "/brand/agenda/feria.jpg",
};
/** Cuántos eventos lista «Próximos eventos». */
const UPCOMING = 3;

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
 * Agenda pública: a la izquierda el calendario del mes (días con actividades marcados, leyenda de tipos) y a la
 * derecha «Próximos eventos». El primero va destacado; al pasar el cursor (o enfocar) un evento, se abre en una
 * tarjeta con foto, descripción, fecha, hora y lugar, y su flecha lleva al detalle del día. Al tocar un día con
 * actividades, el detalle de ese día (hora, lugar, cupos y la acción de cada actividad) ocupa el lugar de todo;
 * «Volver al calendario» o Esc regresan. Las ferias con registro abierto llevan al formulario rápido.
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
  const upcoming = useMemo(
    () =>
      [...byDay.entries()]
        .filter(([key]) => key >= today)
        .sort(([a], [b]) => a.localeCompare(b))
        .flatMap(([, list]) => [...list].sort((a, b) => a.fecha_inicio.localeCompare(b.fecha_inicio)))
        .slice(0, UPCOMING),
    [byDay, today],
  );
  /** El evento abierto (cursor o foco); sin ninguno, el primero va destacado. */
  const [openEvent, setOpenEvent] = useState<number | null>(null);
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

  return (
    <section id="agenda" aria-labelledby="agenda-title" className="scroll-mt-20 overflow-x-clip bg-background py-24 sm:py-28">
      <Container>
        <SectionHeading id="agenda-title" size="md" className="mx-auto max-w-[18ch] text-center">
          {AGENDA.title}
        </SectionHeading>
        <p className="mx-auto mt-4 max-w-[56ch] text-center text-lg leading-relaxed text-muted-foreground">{AGENDA.lead}</p>

        <div ref={viewRef} className="mx-auto mt-10 max-w-5xl">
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
              <ol aria-label={capitalize(longDayFmt.format(utcDate(selectedDay)))} className="divide-y divide-border">
                {dayEvents.map((act) => (
                  <li key={act.actividad_id} className="py-8 first:pt-6">
                    <ActivityDetail activity={act} onRegister={openFairForm} />
                  </li>
                ))}
              </ol>
            </div>
          ) : (
            <div
              key="calendar"
              className={cn(
                "grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]",
                returning && "landing-view-from-left",
              )}
            >
              {/* Calendario del mes. */}
              <div className="rounded-3xl bg-card p-5 shadow-raised sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <h3
                    key={monthTitle}
                    aria-live="polite"
                    className={cn(
                      "font-heading text-lg font-bold tracking-[-.01em] text-navy-950",
                      monthDir === "next" ? "landing-view-from-right" : "landing-view-from-left",
                    )}
                  >
                    {monthTitle}
                  </h3>
                  <div className="flex items-center">
                    <button
                      type="button"
                      aria-label="Mes anterior"
                      onClick={() => changeMonth(-1)}
                      className="inline-flex size-11 cursor-pointer items-center justify-center rounded-lg text-navy-950 outline-none hover:bg-background focus-visible:ring-3 focus-visible:ring-primary/30"
                    >
                      <ChevronLeft aria-hidden="true" className="size-5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Mes siguiente"
                      onClick={() => changeMonth(1)}
                      className="inline-flex size-11 cursor-pointer items-center justify-center rounded-lg text-navy-950 outline-none hover:bg-background focus-visible:ring-3 focus-visible:ring-primary/30"
                    >
                      <ChevronRight aria-hidden="true" className="size-5" />
                    </button>
                  </div>
                </div>

                <table className="mt-3 w-full table-fixed border-separate border-spacing-1">
                  <caption className="sr-only">Calendario de {monthTitle}. Los días con actividades son botones.</caption>
                  <thead>
                    <tr>
                      {WEEKDAYS.map((d) => (
                        <th key={d.full} scope="col" abbr={d.full} className="pb-2 text-sm font-medium text-muted-foreground">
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
                            "landing-day-in relative flex h-11 w-full flex-col items-center justify-center rounded-xl text-[15px] tabular-nums sm:h-12",
                            !cell.inMonth && "invisible",
                            isToday && "bg-primary font-bold text-white",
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
                                    !isToday && "bg-blue-50 font-bold text-navy-950",
                                    "group/day cursor-pointer outline-none transition-[transform,box-shadow] duration-200 ease-out hover:z-30 hover:-translate-y-0.5 hover:shadow-card-deep focus-visible:z-30 focus-visible:ring-3 focus-visible:ring-primary/40 active:scale-95",
                                  )}
                                >
                                  {cell.day}
                                  <span className="mt-0.5 flex h-1.5 items-center gap-1">
                                    {types.map((t) => (
                                      <TypeMark key={t} type={t} className={cn("size-1.5", isToday && "ring-1 ring-white")} />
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
                                <span style={{ "--i": index } as CSSProperties} className={cn(base, !isToday && "text-navy-950")}>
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
                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                    <CalendarX2 aria-hidden="true" className="size-4 shrink-0" />
                    <span>No hay actividades en {monthTitle.toLowerCase()}.</span>
                    {nextDay && (
                      <button
                        type="button"
                        onClick={() => goToDay(nextDay)}
                        className="min-h-11 cursor-pointer font-semibold text-primary outline-none hover:underline focus-visible:underline"
                      >
                        Ir a la próxima actividad
                      </button>
                    )}
                  </div>
                )}

                <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-4 text-sm text-muted-foreground">
                  {(Object.keys(AGENDA.legend) as ActivityType[]).map((t) => (
                    <li key={t} className="inline-flex items-center gap-2">
                      <TypeMark type={t} />
                      {AGENDA.legend[t]}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Próximos eventos. */}
              <div>
                <div className="flex items-center justify-between px-1">
                  <h3 className="font-heading text-lg font-bold text-navy-950">{AGENDA.upcoming}</h3>
                  <CalendarDays aria-hidden="true" className="size-5 text-primary" />
                </div>
                {upcoming.length > 0 ? (
                  <ol className="mt-4 flex flex-col gap-3" onPointerLeave={() => setOpenEvent(null)}>
                    {upcoming.map((act, k) => (
                      <UpcomingEvent
                        key={act.actividad_id}
                        activity={act}
                        open={openEvent === act.actividad_id}
                        featured={openEvent === null && k === 0}
                        onActivate={() => setOpenEvent(act.actividad_id)}
                        onDeactivate={() => setOpenEvent(null)}
                        onShowDay={() => goToDay(boDayKey(act.fecha_inicio))}
                      />
                    ))}
                  </ol>
                ) : (
                  <p className="mt-4 rounded-2xl bg-card p-5 text-sm text-muted-foreground shadow-raised">{AGENDA.empty}</p>
                )}
              </div>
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


/**
 * Un evento de «Próximos eventos». Cerrado: la fecha en un cuadro, el tipo, el título y la hora (el primero,
 * destacado en navy). Abierto (cursor o foco): la fecha se vuelve la foto, el tipo una etiqueta, aparecen la
 * descripción, fecha, hora y lugar con iconos, y la flecha de la esquina lleva al detalle del día.
 */
function UpcomingEvent({
  activity: act,
  open,
  featured,
  onActivate,
  onDeactivate,
  onShowDay,
}: {
  activity: PublicActivity;
  open: boolean;
  featured: boolean;
  onActivate: () => void;
  onDeactivate: () => void;
  onShowDay: () => void;
}) {
  const start = new Date(act.fecha_inicio);
  const time = `${timeFmt.format(start)} h`;
  return (
    <li
      onPointerEnter={onActivate}
      onFocus={onActivate}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) onDeactivate();
      }}
    >
      <article
        data-open={open ? "" : undefined}
        data-featured={featured ? "" : undefined}
        className="group/ev relative flex gap-4 rounded-2xl bg-card p-2.5 text-navy-950 shadow-raised transition-[background-color,color,box-shadow] duration-300 data-[featured]:bg-navy-950 data-[featured]:text-white data-[open]:shadow-overlay"
      >
        {/* La fecha, que al abrirse se vuelve la foto. */}
        <div className="relative w-16 shrink-0 self-stretch overflow-hidden rounded-xl transition-[width] duration-500 ease-out group-data-[open]/ev:w-[42%] sm:w-[4.5rem]">
          {/* eslint-disable-next-line @next/next/no-img-element -- Foto de referencia estática. */}
          <img
            src={TYPE_PHOTO[act.tipo]}
            alt=""
            className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-500 group-data-[open]/ev:opacity-100"
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-blue-50 transition-[opacity,background-color] duration-300 group-data-[featured]/ev:bg-white/10 group-data-[open]/ev:opacity-0">
            <span className="font-heading text-2xl leading-none font-bold tabular-nums">{dayNumFmt.format(start)}</span>
            <span className="mt-1.5 text-xs font-medium uppercase opacity-70">{monthShortFmt.format(start).replace(".", "")}</span>
          </div>
        </div>

        <div className="min-w-0 flex-1 py-2 pr-1">
          <span
            className={cn(
              "inline-block text-xs font-medium transition-[background-color,padding] duration-300",
              act.tipo === "feria" ? "text-accent-bright" : "text-ink-2",
              "group-data-[featured]/ev:text-white/75",
              "group-data-[open]/ev:rounded-full group-data-[open]/ev:bg-background group-data-[open]/ev:px-2.5 group-data-[open]/ev:py-1 group-data-[open]/ev:text-navy-950",
            )}
          >
            {ACTIVITY_TYPE_LABELS[act.tipo]}
          </span>
          <button
            type="button"
            onClick={onShowDay}
            aria-label={`${AGENDA.open}: ${act.titulo}`}
            className="absolute top-3 right-3 flex size-10 cursor-pointer items-center justify-center rounded-full bg-background text-navy-950 opacity-0 outline-none transition-opacity duration-300 hover:bg-blue-50 focus-visible:opacity-100 focus-visible:ring-3 focus-visible:ring-primary/40 group-data-[open]/ev:opacity-100"
          >
            <ArrowUpRight aria-hidden="true" className="size-4.5" />
          </button>
          <h4 className="mt-1 pr-10 font-heading text-base leading-snug font-bold transition-[font-size] duration-300 group-data-[open]/ev:mt-3 group-data-[open]/ev:text-xl">
            {act.titulo}
          </h4>

          {/* Cerrado: solo la hora. */}
          <div className="grid grid-rows-[1fr] transition-[grid-template-rows] duration-300 group-data-[open]/ev:grid-rows-[0fr]">
            <p className="overflow-hidden text-sm tabular-nums opacity-75">{time}</p>
          </div>

          {/* Abierto: descripción, fecha, hora y lugar. */}
          <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-500 ease-out group-data-[open]/ev:grid-rows-[1fr]">
            <div className="overflow-hidden">
              <div className="opacity-0 transition-opacity delay-100 duration-500 group-data-[open]/ev:opacity-100">
                {act.descripcion && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{act.descripcion}</p>}
                <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm font-medium">
                  <span className="inline-flex items-center gap-1.5 first-letter:uppercase">
                    <CalendarDays aria-hidden="true" className="size-4" />
                    {capitalize(cardDateFmt.format(start).replace(/\./g, ""))}
                  </span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Clock aria-hidden="true" className="size-4" />
                    {time}
                  </span>
                </p>
                {act.lugar && (
                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-medium">
                    <MapPin aria-hidden="true" className="size-4" />
                    {act.lugar}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </article>
    </li>
  );
}

/** Una fila de datos del detalle: icono en un cuadro y, al lado, el dato y su aclaración. */
function DetailRow({ icon, title, note }: { icon: ReactNode; title: string; note?: string }) {
  return (
    <li className="flex items-center gap-4">
      <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-card text-navy-950">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block font-semibold text-navy-950">{title}</span>
        {note && <span className="block text-sm text-muted-foreground">{note}</span>}
      </span>
    </li>
  );
}

/**
 * Detalle de una actividad (al tocar un día), como la ficha de un evento: la foto a la izquierda y, a la
 * derecha, el título, la fecha y la hora, el lugar, «Detalles» (descripción, tipo y alcance, cupos) y la acción.
 */
function ActivityDetail({ activity: act, onRegister }: { activity: PublicActivity; onRegister: (id: number) => void }) {
  const isOpenFair = act.tipo === "feria" && act.registro_feria_abierto;
  const isFull = act.cupos !== null && act.inscritos >= act.cupos;
  const startDate = new Date(act.fecha_inicio);
  const start = `${timeFmt.format(startDate)} h`;
  const endsOtherDay = act.fecha_fin && boDayKey(act.fecha_fin) !== boDayKey(act.fecha_inicio);
  const when = act.fecha_fin
    ? endsOtherDay
      ? `${start} · hasta el ${shortDateFmt.format(new Date(act.fecha_fin)).replace(".", "")}`
      : `${start} a ${timeFmt.format(new Date(act.fecha_fin))} h`
    : start;
  const month = capitalize(monthShortFmt.format(startDate).replace(".", ""));

  return (
    <article className="grid gap-8 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] md:gap-12">
      {/* eslint-disable-next-line @next/next/no-img-element -- Foto de referencia estática. */}
      <img
        src={TYPE_PHOTO[act.tipo]}
        alt=""
        className="aspect-square w-full max-w-[22rem] rounded-3xl object-cover shadow-raised md:self-center"
      />

      <div className="min-w-0">
        <p className="flex items-center gap-2 text-sm font-semibold text-primary">
          <TypeMark type={act.tipo} />
          {ACTIVITY_TYPE_LABELS[act.tipo]}
        </p>
        <h3 className="mt-2 font-heading text-[clamp(28px,3.4vw,40px)] leading-[1.08] font-bold tracking-[-.02em] text-navy-950">
          {act.titulo}
        </h3>

        <ul className="mt-6 space-y-4">
          <DetailRow
            icon={
              <span className="flex size-full flex-col text-center">
                <span className="bg-background py-0.5 text-[11px] font-semibold">{month}</span>
                <span className="flex flex-1 items-center justify-center font-heading text-lg leading-none font-bold">
                  {dayNumFmt.format(startDate)}
                </span>
              </span>
            }
            title={capitalize(fullDateFmt.format(startDate))}
            note={when}
          />
          <DetailRow
            icon={<MapPin aria-hidden="true" className="size-5" />}
            title={act.lugar ?? AGENDA.placeTbd}
            note={ACTIVITY_MODALITY_LABELS[act.modalidad]}
          />
        </ul>

        <h4 className="mt-8 font-heading text-xl font-bold text-navy-950">{AGENDA.details}</h4>
        {act.descripcion && <p className="mt-3 max-w-[60ch] text-[17px] leading-relaxed text-ink-2">{act.descripcion}</p>}

        <ul className="mt-5 space-y-3 text-[15px] text-muted-foreground">
          <li className="flex items-start gap-3">
            <Info aria-hidden="true" className="mt-0.5 size-4.5 shrink-0" />
            <span>
              {ACTIVITY_TYPE_LABELS[act.tipo]} de alcance {ACTIVITY_SCOPE_LABELS[act.alcance].toLowerCase()} ·{" "}
              {ACTIVITY_MODALITY_LABELS[act.modalidad].toLowerCase()}
            </span>
          </li>
          {act.cupos !== null && (
            <li className="flex items-start gap-3">
              <Users aria-hidden="true" className="mt-0.5 size-4.5 shrink-0" />
              <span className="flex-1">
                <span className="tabular-nums">
                  {act.inscritos} de {act.cupos} stands ocupados
                </span>
                <span
                  role="meter"
                  aria-label="Stands ocupados"
                  aria-valuemin={0}
                  aria-valuemax={act.cupos}
                  aria-valuenow={Math.min(act.inscritos, act.cupos)}
                  className="mt-2 block h-1.5 max-w-xs overflow-hidden rounded-full bg-border"
                >
                  <span
                    className="block h-full rounded-full bg-primary"
                    style={{ width: `${act.cupos > 0 ? Math.min(100, (act.inscritos / act.cupos) * 100) : 0}%` }}
                  />
                </span>
              </span>
            </li>
          )}
        </ul>

        <div className="mt-7">
          {isOpenFair ? (
            <button
              type="button"
              disabled={isFull}
              onClick={() => onRegister(act.actividad_id)}
              className="inline-flex min-h-12 cursor-pointer items-center rounded-xl bg-primary px-6 text-sm font-bold text-white outline-none transition-colors hover:bg-primary-hover focus-visible:ring-3 focus-visible:ring-primary/35 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isFull ? "Cupos completos" : CTA.registerFair}
            </button>
          ) : act.enlace_externo ? (
            <a
              href={act.enlace_externo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center gap-1 rounded-xl border border-border bg-card px-5 text-sm font-semibold text-primary outline-none hover:bg-blue-50 focus-visible:ring-3 focus-visible:ring-primary/30"
            >
              Ver bases
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1.5 text-xs font-semibold text-muted-foreground">
              <Clock aria-hidden="true" className="size-3.5" />
              Acceso abierto
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
