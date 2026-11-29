"use client";

import { useState, useTransition } from "react";
import { CircleCheck, LoaderCircle } from "lucide-react";

import { Field, FormError, inputClass, textareaClass } from "@/components/forms/form-bits";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type {
  EcosystemSector,
  FairOrigin,
  FairRegisterResult,
  PublicActivity,
} from "@/features/ecosystem";
import { FAIR_ORIGIN_LABELS, SECTORS } from "@/lib/ecosystem";

export type FairRegisterHandler = (input: {
  actividadId: number;
  nombreEmprendimiento: string;
  sector: EcosystemSector;
  nombreContacto: string;
  email: string;
  telefono?: string;
  origen: FairOrigin;
  descripcionProducto?: string;
  requiereEnergia: boolean;
}) => Promise<FairRegisterResult>;

type FormState = {
  actividadId: number;
  nombreEmprendimiento: string;
  sector: EcosystemSector;
  nombreContacto: string;
  email: string;
  telefono: string;
  origen: FairOrigin;
  descripcionProducto: string;
  requiereEnergia: boolean;
};

/**
 * Formulario rápido para inscribir un emprendimiento en ferias universitarias y municipales
 * (ej. Distrito Emprende). Centraliza las postulaciones en el backend para generar estadísticas.
 */
export function FairRegistrationSheet({
  open,
  onOpenChange,
  openFairs,
  selectedFairId,
  onRegisterFair,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  openFairs: PublicActivity[];
  selectedFairId: number | null;
  onRegisterFair: FairRegisterHandler;
}) {
  const defaultFairId = selectedFairId ?? openFairs[0]?.actividad_id ?? 0;
  const [form, setForm] = useState<FormState>({
    actividadId: defaultFairId,
    nombreEmprendimiento: "",
    sector: "tecnologica",
    nombreContacto: "",
    email: "",
    telefono: "",
    origen: "uagrm",
    descripcionProducto: "",
    requiereEnergia: false,
  });
  const [lastSelected, setLastSelected] = useState<number | null>(selectedFairId);
  const [result, setResult] = useState<FairRegisterResult | null>(null);
  const [pending, start] = useTransition();

  if (selectedFairId !== lastSelected) {
    setLastSelected(selectedFairId);
    if (selectedFairId) {
      setForm((prev) => ({ ...prev, actividadId: selectedFairId }));
      setResult(null);
    }
  }

  const errors = result && !result.ok ? (result.fieldErrors ?? {}) : {};
  const selectedFair = openFairs.find((f) => f.actividad_id === form.actividadId) ?? openFairs[0];

  const resetAndClose = () => {
    setResult(null);
    setForm((prev) => ({
      ...prev,
      nombreEmprendimiento: "",
      nombreContacto: "",
      email: "",
      telefono: "",
      descripcionProducto: "",
      requiereEnergia: false,
    }));
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-[460px]!">
        <SheetHeader className="border-b border-border pb-5">
          <SheetTitle className="font-heading text-2xl font-bold tracking-[-.02em]">
            Registro a feria
          </SheetTitle>
          <SheetDescription className="text-sm leading-relaxed text-muted-foreground">
            Completa estos datos para reservar tu espacio y registrar la participación de tu emprendimiento.
          </SheetDescription>
        </SheetHeader>

        <div className="p-6">
          {result?.ok ? (
            <div role="status" className="flex flex-col gap-4 rounded-2xl bg-success-tint p-6 text-success-foreground">
              <CircleCheck aria-hidden="true" className="size-8" />
              <div>
                <p className="font-heading text-xl font-bold">Inscripción registrada</p>
                <p className="mt-1 text-sm leading-relaxed">{result.receipt.mensaje}</p>
              </div>
              <dl className="grid gap-2 rounded-xl bg-card/90 p-4 text-sm text-foreground">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Código</dt>
                  <dd className="font-heading font-bold tabular-nums">{result.receipt.codigo_registro}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Feria</dt>
                  <dd className="text-right font-semibold">{result.receipt.actividad_titulo}</dd>
                </div>
              </dl>
              <Button type="button" onClick={resetAndClose} className="mt-1 h-12 rounded-xl font-bold">
                Volver a la agenda
              </Button>
            </div>
          ) : (
            <form
              noValidate
              className="flex flex-col gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                start(async () => {
                  const res = await onRegisterFair({
                    ...form,
                    actividadId: selectedFair?.actividad_id ?? form.actividadId,
                  });
                  setResult(res);
                });
              }}
            >
              <Field label="Feria">
                {(id) => (
                  <select
                    id={id}
                    value={selectedFair?.actividad_id ?? form.actividadId}
                    onChange={(e) => setForm({ ...form, actividadId: Number(e.target.value) })}
                    className={inputClass}
                  >
                    {openFairs.map((fair) => (
                      <option key={fair.actividad_id} value={fair.actividad_id}>
                        {fair.titulo}
                      </option>
                    ))}
                  </select>
                )}
              </Field>

              <Field label="Nombre del emprendimiento">
                {(id) => (
                  <>
                    <input
                      id={id}
                      type="text"
                      required
                      value={form.nombreEmprendimiento}
                      placeholder="Ej. Café Altiplano"
                      onChange={(e) => setForm({ ...form, nombreEmprendimiento: e.target.value })}
                      className={inputClass}
                    />
                    {errors.nombreEmprendimiento && (
                      <span className="text-xs font-semibold text-destructive">{errors.nombreEmprendimiento}</span>
                    )}
                  </>
                )}
              </Field>

              <Field label="Sector">
                {(id) => (
                  <select
                    id={id}
                    value={form.sector}
                    onChange={(e) => setForm({ ...form, sector: e.target.value as EcosystemSector })}
                    className={inputClass}
                  >
                    {SECTORS.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.key === "gastronomica" ? `${s.label} (hotelería y cafeterías)` : s.label}
                      </option>
                    ))}
                  </select>
                )}
              </Field>

              <Field label="Persona responsable">
                {(id) => (
                  <>
                    <input
                      id={id}
                      type="text"
                      required
                      value={form.nombreContacto}
                      placeholder="Nombre y apellidos"
                      onChange={(e) => setForm({ ...form, nombreContacto: e.target.value })}
                      className={inputClass}
                    />
                    {errors.nombreContacto && (
                      <span className="text-xs font-semibold text-destructive">{errors.nombreContacto}</span>
                    )}
                  </>
                )}
              </Field>

              <Field label="Correo electrónico">
                {(id) => (
                  <>
                    <input
                      id={id}
                      type="email"
                      required
                      value={form.email}
                      placeholder="nombre@uagrm.edu.bo"
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className={inputClass}
                    />
                    {errors.email && <span className="text-xs font-semibold text-destructive">{errors.email}</span>}
                  </>
                )}
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Teléfono / WhatsApp">
                  {(id) => (
                    <input
                      id={id}
                      type="tel"
                      value={form.telefono}
                      placeholder="70000000"
                      onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                      className={inputClass}
                    />
                  )}
                </Field>

                <Field label="Procedencia">
                  {(id) => (
                    <select
                      id={id}
                      value={form.origen}
                      onChange={(e) => setForm({ ...form, origen: e.target.value as FairOrigin })}
                      className={inputClass}
                    >
                      {(Object.entries(FAIR_ORIGIN_LABELS) as [FairOrigin, string][]).map(([key, label]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      ))}
                    </select>
                  )}
                </Field>
              </div>

              <Field label="Qué mostrarás en tu stand (opcional)">
                {(id) => (
                  <textarea
                    id={id}
                    value={form.descripcionProducto}
                    placeholder="Breve descripción de tu producto o prototipo."
                    onChange={(e) => setForm({ ...form, descripcionProducto: e.target.value })}
                    className={textareaClass}
                  />
                )}
              </Field>

              <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-border bg-surface-head px-4 py-2.5 text-sm font-medium text-foreground">
                <input
                  type="checkbox"
                  checked={form.requiereEnergia}
                  onChange={(e) => setForm({ ...form, requiereEnergia: e.target.checked })}
                  className="size-4 accent-primary"
                />
                Necesito punto de energía eléctrica en el stand
              </label>

              <FormError message={result && !result.ok && !result.fieldErrors ? result.message : null} />

              <Button type="submit" disabled={pending || openFairs.length === 0} className="mt-1 h-12 gap-2 rounded-xl text-base font-bold">
                {pending && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
                Enviar inscripción
              </Button>
            </form>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
