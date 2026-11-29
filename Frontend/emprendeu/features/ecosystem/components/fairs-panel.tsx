"use client";

import { useTransition } from "react";
import { Check, X } from "lucide-react";

import { toast } from "@/components/layout/toast-store";
import { Button } from "@/components/ui/button";
import { formatDateTime, formatWhen } from "@/lib/format";
import { cn } from "@/lib/utils";

import {
  FAIR_ORIGIN_LABELS,
  FAIR_STATUS_LABELS,
  SECTOR_BY_KEY,
  SECTORS,
} from "../constants";
import { updateFairRegistrationStatusAction } from "../server/actions";
import type { FairRegistration, FairStats, FairStatus } from "../types";

/** Pestaña de ferias: estadísticas de participación por feria/sector y listado de inscripciones. */
export function FairsPanel({
  stats,
  registrations,
  canEdit,
}: {
  stats: FairStats;
  registrations: FairRegistration[];
  canEdit: boolean;
}) {
  const [pending, start] = useTransition();

  const maxSector = Math.max(1, ...stats.por_sector.map((s) => s.total));

  const setStatus = (id: number, estado: FairStatus) => {
    start(async () => {
      const res = await updateFairRegistrationStatusAction(id, estado);
      if (res.ok) toast.success(res.message);
      else toast.error(res.message);
    });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* KPIs principales */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-sm font-semibold text-muted-foreground">Inscripciones activas</p>
          <p className="mt-2 font-heading text-4xl font-bold tracking-[-.02em] text-foreground tabular-nums">
            {stats.total_inscripciones}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Registradas y confirmadas en ferias</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-sm font-semibold text-muted-foreground">Stands confirmados</p>
          <p className="mt-2 font-heading text-4xl font-bold tracking-[-.02em] text-success-foreground tabular-nums">
            {stats.total_confirmadas}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Equipos validados por coordinación</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-sm font-semibold text-muted-foreground">Ferias con registro abierto</p>
          <p className="mt-2 font-heading text-4xl font-bold tracking-[-.02em] text-primary tabular-nums">
            {stats.ferias_abiertas}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Recibiendo postulaciones en la portada</p>
        </div>
      </div>

      {/* Estadísticas por sector y por feria */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-6">
          <h2 className="font-heading text-lg font-bold text-foreground">Participación por sector</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Distribución de emprendimientos inscritos según las cuatro áreas del ecosistema.
          </p>
          <ul className="mt-5 flex flex-col gap-4">
            {SECTORS.map((sec) => {
              const count = stats.por_sector.find((item) => item.sector === sec.key)?.total ?? 0;
              const pct = Math.round((count / maxSector) * 100);
              return (
                <li key={sec.key} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-foreground">{sec.label}</span>
                    <span className="font-heading font-bold text-foreground tabular-nums">{count}</span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn("h-full rounded-full transition-[width] duration-500", sec.barClass)}
                      style={{ width: `${count > 0 ? Math.max(pct, 6) : 0}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-2xl border border-border bg-card p-6">
          <h2 className="font-heading text-lg font-bold text-foreground">Resumen por feria</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Ferias universitarias y municipales activas o cerradas.
          </p>
          {stats.por_feria.length === 0 ? (
            <p className="mt-6 text-sm text-muted-foreground">Aún no hay ferias registradas en la agenda.</p>
          ) : (
            <ul className="mt-5 divide-y divide-border">
              {stats.por_feria.map((fair) => (
                <li key={fair.actividad_id} className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">{fair.titulo}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDateTime(fair.fecha_inicio)} ·{" "}
                      {fair.registro_feria_abierto ? "Registro abierto" : "Registro cerrado"}
                    </p>
                  </div>
                  <div className="shrink-0 text-right tabular-nums">
                    <p className="font-heading text-base font-bold text-foreground">
                      {fair.total}
                      {fair.cupos ? ` / ${fair.cupos}` : ""}
                    </p>
                    <p className="text-xs text-success-foreground">{fair.confirmadas} confirmadas</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Tabla de inscripciones */}
      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="border-b border-border px-6 py-4">
          <h2 className="font-heading text-lg font-bold text-foreground">Postulaciones a ferias</h2>
          <p className="text-sm text-muted-foreground">
            Revisa cada emprendimiento inscrito y confirma o cancela su stand.
          </p>
        </div>
        {registrations.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">
            Todavía no llegaron inscripciones desde el formulario de ferias.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-border bg-surface-head text-xs font-semibold text-muted-foreground">
                <tr>
                  <th className="px-6 py-3">Emprendimiento</th>
                  <th className="px-4 py-3">Feria</th>
                  <th className="px-4 py-3">Sector</th>
                  <th className="px-4 py-3">Responsable</th>
                  <th className="px-4 py-3">Estado</th>
                  {canEdit && <th className="px-6 py-3 text-right">Acciones</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-soft">
                {registrations.map((reg) => {
                  const sec = SECTOR_BY_KEY[reg.sector];
                  return (
                    <tr key={reg.postulacion_feria_id} className="hover:bg-row-hover">
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-foreground">{reg.nombre_emprendimiento}</p>
                        <p className="text-xs text-muted-foreground">
                          {FAIR_ORIGIN_LABELS[reg.origen]}
                          {reg.requiere_energia ? " · Requiere energía" : ""} · {formatWhen(reg.fecha_registro)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-ink-2">{reg.actividad_titulo}</td>
                      <td className="px-4 py-3.5">
                        <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold", sec.pillClass)}>
                          {sec.shortLabel}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-foreground">{reg.nombre_contacto}</p>
                        <p className="text-xs text-muted-foreground">
                          {reg.email}
                          {reg.telefono ? ` · ${reg.telefono}` : ""}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold",
                            reg.estado === "confirmada"
                              ? "bg-success-tint text-success-foreground"
                              : reg.estado === "cancelada"
                                ? "bg-danger-tint text-danger-foreground"
                                : "bg-blue-100 text-info-foreground",
                          )}
                        >
                          {FAIR_STATUS_LABELS[reg.estado]}
                        </span>
                      </td>
                      {canEdit && (
                        <td className="px-6 py-3.5 text-right">
                          <div className="inline-flex gap-2">
                            {reg.estado !== "confirmada" && (
                              <Button
                                type="button"
                                size="sm"
                                disabled={pending}
                                onClick={() => setStatus(reg.postulacion_feria_id, "confirmada")}
                                className="h-9 gap-1 rounded-lg px-3 text-xs font-semibold"
                              >
                                <Check aria-hidden="true" className="size-3.5" />
                                Confirmar
                              </Button>
                            )}
                            {reg.estado !== "cancelada" && (
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={pending}
                                onClick={() => setStatus(reg.postulacion_feria_id, "cancelada")}
                                className="h-9 gap-1 rounded-lg px-3 text-xs font-semibold"
                              >
                                <X aria-hidden="true" className="size-3.5" />
                                Cancelar
                              </Button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
