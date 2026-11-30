"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Bell, Check, Info, LoaderCircle, Send, Smartphone } from "lucide-react";

import { MASCOT_MOODS, getMascotMood, type MascotState } from "@/components/mascot/moods";
import { toast } from "@/components/layout/toast-store";
import { Button } from "@/components/ui/button";
import { formatWhen } from "@/lib/format";
import { cn } from "@/lib/utils";

import { MOBILE_ROUTE_OPTIONS } from "../schemas/notification-schemas";
import { sendBroadcastAction } from "../server/actions";
import type { BroadcastOverview } from "../types";

type StageOption = { id: number; name: string };
type VentureOption = { id: number; name: string };

type Props = {
  overview: BroadcastOverview;
  stages: StageOption[];
  ventures: VentureOption[];
  canSend: boolean;
};

const card = "rounded-2xl border border-border bg-card p-6";
const inputCls =
  "w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none transition-colors focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-ring/20 disabled:opacity-60";

const SCOPE_OPTIONS: { id: "todos" | "etapa" | "emprendimiento"; label: string; hint: string }[] = [
  { id: "todos", label: "Todos los emprendedores", hint: "Difusión general a todas las cuentas activas." },
  { id: "etapa", label: "Por etapa", hint: "Solo equipos que hoy están en esa etapa." },
  { id: "emprendimiento", label: "Un emprendimiento", hint: "Integrantes de un emprendimiento específico." },
];

export function BroadcastScreen({ overview, stages, ventures, canSend }: Props) {
  const [mood, setMood] = useState<MascotState>("feliz");
  const [titulo, setTitulo] = useState("");
  const [cuerpo, setCuerpo] = useState("");
  const [alcance, setAlcance] = useState<"todos" | "etapa" | "emprendimiento">("todos");
  const [etapaId, setEtapaId] = useState<number | null>(stages[0]?.id ?? null);
  const [emprendimientoId, setEmprendimientoId] = useState<number | null>(ventures[0]?.id ?? null);
  const [ruta, setRuta] = useState<string>("/home");
  const [pending, startTransition] = useTransition();

  const selectedMood = getMascotMood(mood);
  const selectedRouteLabel = MOBILE_ROUTE_OPTIONS.find((r) => r.value === ruta)?.label ?? "Inicio";
  const scopeLabel =
    alcance === "todos"
      ? "Todos los emprendedores activos"
      : alcance === "etapa"
        ? `Etapa: ${stages.find((s) => s.id === etapaId)?.name ?? "Sin seleccionar"}`
        : `Emprendimiento: ${ventures.find((v) => v.id === emprendimientoId)?.name ?? "Sin seleccionar"}`;

  const canSubmit =
    canSend &&
    !pending &&
    titulo.trim().length >= 2 &&
    cuerpo.trim().length >= 2 &&
    (alcance !== "etapa" || etapaId !== null) &&
    (alcance !== "emprendimiento" || emprendimientoId !== null);

  const submit = () => {
    if (!canSubmit) return;
    startTransition(async () => {
      const res = await sendBroadcastAction({
        titulo,
        cuerpo,
        mood,
        alcance,
        etapa_id: alcance === "etapa" ? etapaId : null,
        emprendimiento_id: alcance === "emprendimiento" ? emprendimientoId : null,
        ruta,
      });
      if (res.ok) {
        toast.success(res.message);
        setTitulo("");
        setCuerpo("");
      } else {
        toast.error(res.message);
      }
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[1_1_520px] flex-col gap-5">
          {/* 1. Expresión de Foki */}
          <section className={card}>
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h2 className="mb-1 font-heading text-lg font-semibold">Expresión de Foki</h2>
                <p className="text-sm leading-normal text-muted-foreground">
                  Elige la cara de la mascota que aparecerá junto al mensaje en el celular y en la bandeja de la app.
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-primary">
                {selectedMood.label}
              </span>
            </div>

            <div role="radiogroup" aria-label="Expresión de Foki" className="grid grid-cols-3 gap-2.5 sm:grid-cols-3">
              {MASCOT_MOODS.map((item) => {
                const active = item.id === mood;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    disabled={!canSend}
                    onClick={() => setMood(item.id)}
                    className={cn(
                      "group relative flex flex-col items-center gap-2 rounded-xl border p-3 text-center outline-none transition-all focus-visible:ring-3 focus-visible:ring-primary/30 disabled:opacity-60",
                      active
                        ? "border-primary bg-blue-50 shadow-raised"
                        : "border-border bg-background hover:border-border-strong hover:bg-muted/50",
                    )}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute top-2 right-2 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground"
                      >
                        <Check className="size-3" strokeWidth={3} />
                      </span>
                    )}
                    {/* eslint-disable-next-line @next/next/no-img-element -- Avatar estático cuadrado de Foki. */}
                    <img
                      src={item.image}
                      alt=""
                      aria-hidden="true"
                      width={64}
                      height={64}
                      className="size-14 rounded-xl object-cover transition-transform group-hover:scale-105"
                    />
                    <span className={cn("text-xs font-semibold leading-tight", active ? "text-primary" : "text-foreground")}>
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">{selectedMood.hint}</p>
          </section>

          {/* 2. Contenido del aviso */}
          <section className={card}>
            <h2 className="mb-1 font-heading text-lg font-semibold">Contenido de la notificación</h2>
            <p className="mb-4 text-sm leading-normal text-muted-foreground">
              Redacta una noticia, recordatorio o anuncio breve. Llega como notificación push y también queda guardado en
              la bandeja de la app.
            </p>
            <div className="flex flex-col gap-4">
              <div>
                <div className="mb-1.5 flex items-baseline justify-between">
                  <label htmlFor="broadcast-title" className="text-sm font-semibold">
                    Título
                  </label>
                  <span className="text-xs text-muted-foreground">{titulo.length} / 120</span>
                </div>
                <input
                  id="broadcast-title"
                  type="text"
                  maxLength={120}
                  disabled={!canSend}
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Ej. ¡Nueva feria emprendedora este viernes!"
                  className={inputCls}
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-baseline justify-between">
                  <label htmlFor="broadcast-body" className="text-sm font-semibold">
                    Mensaje
                  </label>
                  <span className="text-xs text-muted-foreground">{cuerpo.length} / 500</span>
                </div>
                <textarea
                  id="broadcast-body"
                  rows={3}
                  maxLength={500}
                  disabled={!canSend}
                  value={cuerpo}
                  onChange={(e) => setCuerpo(e.target.value)}
                  placeholder="Ej. Inscribe tu emprendimiento antes del jueves a las 18:00 desde la app."
                  className={cn(inputCls, "resize-y")}
                />
              </div>

              <div>
                <label htmlFor="broadcast-route" className="mb-1.5 block text-sm font-semibold">
                  Pantalla que abre al tocar la notificación
                </label>
                <select
                  id="broadcast-route"
                  disabled={!canSend}
                  value={ruta}
                  onChange={(e) => setRuta(e.target.value)}
                  className={inputCls}
                >
                  {MOBILE_ROUTE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* 3. Destinatarios */}
          <section className={card}>
            <h2 className="mb-1 font-heading text-lg font-semibold">Destinatarios</h2>
            <p className="mb-4 text-sm leading-normal text-muted-foreground">
              Elige a qué emprendedores llegará este aviso. Para configurar los recordatorios automáticos por ausencia,{" "}
              <Link href="/settings/tracking" className="font-semibold text-primary underline-offset-4 hover:underline">
                revisa Parámetros de seguimiento
              </Link>
              .
            </p>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {SCOPE_OPTIONS.map((opt) => {
                const active = alcance === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={!canSend}
                    onClick={() => setAlcance(opt.id)}
                    className={cn(
                      "rounded-xl border p-3.5 text-left outline-none transition-colors focus-visible:ring-3 focus-visible:ring-primary/30 disabled:opacity-60",
                      active ? "border-primary bg-blue-50" : "border-border bg-background hover:bg-muted/50",
                    )}
                  >
                    <div className={cn("text-sm font-semibold", active ? "text-primary" : "text-foreground")}>
                      {opt.label}
                    </div>
                    <div className="mt-0.5 text-xs leading-snug text-muted-foreground">{opt.hint}</div>
                  </button>
                );
              })}
            </div>

            {alcance === "etapa" && (
              <div className="mt-4">
                <label htmlFor="broadcast-stage" className="mb-1.5 block text-sm font-semibold">
                  Etapa del programa
                </label>
                <select
                  id="broadcast-stage"
                  disabled={!canSend || stages.length === 0}
                  value={etapaId ?? ""}
                  onChange={(e) => setEtapaId(e.target.value ? Number(e.target.value) : null)}
                  className={inputCls}
                >
                  {stages.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {alcance === "emprendimiento" && (
              <div className="mt-4">
                <label htmlFor="broadcast-venture" className="mb-1.5 block text-sm font-semibold">
                  Emprendimiento
                </label>
                <select
                  id="broadcast-venture"
                  disabled={!canSend || ventures.length === 0}
                  value={emprendimientoId ?? ""}
                  onChange={(e) => setEmprendimientoId(e.target.value ? Number(e.target.value) : null)}
                  className={inputCls}
                >
                  {ventures.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </section>
        </div>

        {/* Columna derecha: vista previa estilo celular + resumen + CTA (idéntica a Parámetros) */}
        <aside className="flex min-w-[290px] flex-[0_1_360px] flex-col gap-5 rounded-2xl bg-navy-900 p-6 text-white">
          <div>
            <div className="flex items-center gap-2 text-[13px] font-semibold text-on-navy-dim">
              <Smartphone aria-hidden="true" className="size-4" />
              Vista previa en el celular
            </div>
            <p className="mt-1 text-xs text-on-navy-muted">Así verá el emprendedor la notificación con Foki.</p>
          </div>

          {/* Simulación de notificación móvil */}
          <div className="rounded-2xl bg-card p-3.5 text-card-foreground shadow-overlay">
            <div className="mb-2 flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Bell aria-hidden="true" className="size-3.5 text-primary" />
                EmprendeU · ahora
              </span>
              <span>{selectedMood.label}</span>
            </div>
            <div className="flex items-start gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- Vista previa del avatar push de Foki. */}
              <img
                src={selectedMood.image}
                alt={`Foki ${selectedMood.label}`}
                width={52}
                height={52}
                className="size-13 shrink-0 rounded-xl border border-border object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold leading-snug">
                  {titulo.trim() || "Título de tu notificación"}
                </div>
                <p className="mt-0.5 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
                  {cuerpo.trim() || "Aquí aparecerá el mensaje que escribas para los emprendedores."}
                </p>
              </div>
            </div>
          </div>

          <dl className="flex flex-col gap-3">
            {[
              ["Expresión de Foki", selectedMood.label],
              ["Alcance", scopeLabel],
              ["Al tocar abre", selectedRouteLabel],
              ["Celulares registrados", `${overview.dispositivos_registrados} (${overview.usuarios_con_push} cuentas)`],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 border-b border-white/[.12] pb-3 text-sm">
                <dt className="text-on-navy-muted">{k}</dt>
                <dd className="text-right font-bold">{v}</dd>
              </div>
            ))}
          </dl>

          {!overview.fcm_configurado && (
            <div className="flex items-start gap-2.5 rounded-xl bg-white/10 p-3 text-xs leading-relaxed text-on-navy-muted">
              <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent-bright" />
              <span>
                Firebase (FCM) no está configurado en este entorno. Los avisos se guardarán igual en la bandeja interna
                de la app móvil.
              </span>
            </div>
          )}

          <Button
            type="button"
            disabled={!canSubmit}
            onClick={submit}
            className="h-13 gap-2 rounded-xl bg-accent-bright text-[15px] font-bold text-on-accent hover:bg-accent-bright/90 disabled:opacity-50"
          >
            {pending ? (
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            ) : (
              <Send aria-hidden="true" className="size-4" />
            )}
            Enviar notificación
          </Button>
          {!canSend && (
            <p className="text-center text-xs text-on-navy-muted">
              Tu rol solo permite consultar envíos recientes.
            </p>
          )}
        </aside>
      </div>

      {/* Historial de envíos manuales recientes */}
      <section className={card}>
        <h2 className="mb-1 font-heading text-lg font-semibold">Envíos recientes</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Últimas notificaciones manuales enviadas desde el panel a los emprendedores.
        </p>
        {overview.envios_recientes.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            Todavía no se enviaron notificaciones manuales desde el panel.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {overview.envios_recientes.map((item) => {
              const meta = getMascotMood(item.mood);
              return (
                <li key={item.clave} className="flex items-start gap-3.5 py-3.5 first:pt-0 last:pb-0">
                  {/* eslint-disable-next-line @next/next/no-img-element -- Avatar de expresión enviada. */}
                  <img
                    src={meta.image}
                    alt={`Foki ${meta.label}`}
                    width={44}
                    height={44}
                    className="size-11 shrink-0 rounded-xl border border-border object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold">{item.titulo}</span>
                      <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                        {meta.label}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm text-muted-foreground">{item.cuerpo}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="text-xs font-semibold text-primary">
                      {item.destinatarios} {item.destinatarios === 1 ? "emprendedor" : "emprendedores"}
                    </div>
                    <div className="mt-0.5 text-xs text-muted-foreground">{formatWhen(item.enviado_en)}</div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
