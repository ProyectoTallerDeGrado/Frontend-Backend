"use client";

import { useState, useTransition } from "react";
import { LoaderCircle, Plus, Trash2 } from "lucide-react";

import { Field, inputClass, textareaClass } from "@/components/forms/form-bits";
import { toast } from "@/components/layout/toast-store";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ToggleSwitch } from "@/components/ui/toggle-switch";
import { boDay, formatDateTime, toBoIso } from "@/lib/format";
import { cn } from "@/lib/utils";

import {
  ACTIVITY_MODALITY_LABELS,
  ACTIVITY_SCOPE_LABELS,
  ACTIVITY_TYPE_LABELS,
  ALLY_TYPE_LABELS,
  MENTOR_ROLE_LABELS,
  SECTOR_BY_KEY,
  SECTORS,
} from "../constants";
import {
  createAllyAction,
  createPublicActivityAction,
  createPublicMentorAction,
  createShowcaseProjectAction,
  deleteAllyAction,
  deletePublicActivityAction,
  deletePublicMentorAction,
  deleteShowcaseProjectAction,
  toggleAllyAction,
  toggleFairOpenAction,
  togglePublicMentorAction,
  toggleShowcaseProjectAction,
} from "../server/actions";
import type {
  ActivityModality,
  ActivityScope,
  ActivityType,
  Ally,
  AllyType,
  EcosystemSector,
  MentorRole,
  PublicActivity,
  PublicMentor,
  ShowcaseProject,
} from "../types";

// --- Agenda pública ------------------------------------------------------------------

export function ActivitiesAdminList({
  activities,
  canEdit,
}: {
  activities: PublicActivity[];
  canEdit: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const [form, setForm] = useState({
    titulo: "",
    tipo: "feria" as ActivityType,
    alcance: "local" as ActivityScope,
    day: boDay(),
    time: "09:00",
    lugar: "",
    modalidad: "presencial" as ActivityModality,
    descripcion: "",
    enlaceExterno: "",
    registroFeriaAbierto: true,
    cupos: "40",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const res = await createPublicActivityAction({
        titulo: form.titulo,
        tipo: form.tipo,
        alcance: form.alcance,
        fechaInicio: toBoIso(form.day, form.time),
        lugar: form.lugar,
        modalidad: form.modalidad,
        descripcion: form.descripcion,
        enlaceExterno: form.enlaceExterno,
        registroFeriaAbierto: form.registroFeriaAbierto,
        cupos: form.cupos ? Number(form.cupos) : null,
      });
      if (res.ok) {
        toast.success(res.message);
        setOpen(false);
        setForm((p) => ({ ...p, titulo: "", lugar: "", descripcion: "", enlaceExterno: "" }));
      } else {
        toast.error(res.message);
      }
    });
  };

  return (
    <div className="flex flex-col gap-4">
      {canEdit && (
        <div className="flex justify-end">
          <Button type="button" onClick={() => setOpen(true)} className="h-11 gap-2 rounded-xl font-semibold">
            <Plus aria-hidden="true" className="size-4" />
            Nueva actividad o feria
          </Button>
        </div>
      )}
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        {activities.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">No hay actividades cargadas en el calendario.</p>
        ) : (
          <ul className="divide-y divide-border-soft">
            {activities.map((act) => (
              <li key={act.actividad_id} className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-blue-100 px-2.5 py-0.5 font-bold text-info-foreground">
                      {ACTIVITY_TYPE_LABELS[act.tipo]}
                    </span>
                    <span className="rounded-full bg-muted px-2.5 py-0.5 font-semibold text-ink-2">
                      {ACTIVITY_SCOPE_LABELS[act.alcance]}
                    </span>
                    <span className="text-muted-foreground">{formatDateTime(act.fecha_inicio)}</span>
                    {!act.activo && (
                      <span className="rounded-full bg-danger-tint px-2 py-0.5 font-bold text-danger-foreground">
                        Oculta
                      </span>
                    )}
                  </div>
                  <p className="mt-1 font-semibold text-foreground">{act.titulo}</p>
                  <p className="text-xs text-muted-foreground">
                    {act.lugar ?? ACTIVITY_MODALITY_LABELS[act.modalidad]}
                    {act.tipo === "feria" ? ` · ${act.inscritos}${act.cupos ? ` / ${act.cupos}` : ""} inscritos` : ""}
                  </p>
                </div>
                {canEdit && (
                  <div className="flex items-center gap-4">
                    {act.tipo === "feria" && act.activo && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-muted-foreground">Registro abierto</span>
                        <ToggleSwitch
                          checked={act.registro_feria_abierto}
                          disabled={pending}
                          label={`Registro abierto para ${act.titulo}`}
                          onCheckedChange={(next: boolean) =>
                            start(async () => {
                              const r = await toggleFairOpenAction(act.actividad_id, next);
                              if (r.ok) toast.success(r.message);
                              else toast.error(r.message);
                            })
                          }
                        />
                      </div>
                    )}
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      disabled={pending}
                      aria-label={`Retirar ${act.titulo}`}
                      onClick={() =>
                        start(async () => {
                          const r = await deletePublicActivityAction(act.actividad_id);
                          if (r.ok) toast.success(r.message);
                          else toast.error(r.message);
                        })
                      }
                    >
                      <Trash2 className="size-4 text-muted-foreground" />
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-[460px]">
          <SheetHeader className="border-b border-border pb-4">
            <SheetTitle className="font-heading text-xl font-bold">Nueva actividad pública</SheetTitle>
            <SheetDescription>Publica una feria, evento o convocatoria en el calendario de la portada.</SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6">
            <Field label="Título">
              {(id) => (
                <input
                  id={id}
                  required
                  value={form.titulo}
                  placeholder="Ej. Feria Distrito Emprende"
                  onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                  className={inputClass}
                />
              )}
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Tipo">
                {(id) => (
                  <select
                    id={id}
                    value={form.tipo}
                    onChange={(e) => setForm({ ...form, tipo: e.target.value as ActivityType })}
                    className={inputClass}
                  >
                    {(Object.entries(ACTIVITY_TYPE_LABELS) as [ActivityType, string][]).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                )}
              </Field>
              <Field label="Alcance">
                {(id) => (
                  <select
                    id={id}
                    value={form.alcance}
                    onChange={(e) => setForm({ ...form, alcance: e.target.value as ActivityScope })}
                    className={inputClass}
                  >
                    {(Object.entries(ACTIVITY_SCOPE_LABELS) as [ActivityScope, string][]).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                )}
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Fecha">
                {(id) => (
                  <input
                    id={id}
                    type="date"
                    required
                    value={form.day}
                    onChange={(e) => setForm({ ...form, day: e.target.value })}
                    className={inputClass}
                  />
                )}
              </Field>
              <Field label="Hora (Bolivia)">
                {(id) => (
                  <input
                    id={id}
                    type="time"
                    required
                    value={form.time}
                    onChange={(e) => setForm({ ...form, time: e.target.value })}
                    className={inputClass}
                  />
                )}
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Modalidad">
                {(id) => (
                  <select
                    id={id}
                    value={form.modalidad}
                    onChange={(e) => setForm({ ...form, modalidad: e.target.value as ActivityModality })}
                    className={inputClass}
                  >
                    {(Object.entries(ACTIVITY_MODALITY_LABELS) as [ActivityModality, string][]).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                )}
              </Field>
              <Field label="Lugar">
                {(id) => (
                  <input
                    id={id}
                    value={form.lugar}
                    placeholder="Campus FCEE · UAGRM"
                    onChange={(e) => setForm({ ...form, lugar: e.target.value })}
                    className={inputClass}
                  />
                )}
              </Field>
            </div>
            {form.tipo === "feria" ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Cupos de stands (opcional)">
                  {(id) => (
                    <input
                      id={id}
                      type="number"
                      min={1}
                      value={form.cupos}
                      onChange={(e) => setForm({ ...form, cupos: e.target.value })}
                      className={inputClass}
                    />
                  )}
                </Field>
                <label className="mt-6 flex min-h-11 items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={form.registroFeriaAbierto}
                    onChange={(e) => setForm({ ...form, registroFeriaAbierto: e.target.checked })}
                    className="size-4 accent-primary"
                  />
                  Abrir registro en portada
                </label>
              </div>
            ) : (
              <Field label="Enlace externo / bases (opcional)">
                {(id) => (
                  <input
                    id={id}
                    type="url"
                    value={form.enlaceExterno}
                    placeholder="https://..."
                    onChange={(e) => setForm({ ...form, enlaceExterno: e.target.value })}
                    className={inputClass}
                  />
                )}
              </Field>
            )}
            <Field label="Descripción breve">
              {(id) => (
                <textarea
                  id={id}
                  value={form.descripcion}
                  onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                  className={textareaClass}
                />
              )}
            </Field>
            <Button type="submit" disabled={pending} className="h-12 gap-2 rounded-xl font-bold">
              {pending && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
              Publicar actividad
            </Button>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}

// --- Mentores públicos ---------------------------------------------------------------

export function MentorsAdminList({ mentors, canEdit }: { mentors: PublicMentor[]; canEdit: boolean }) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const [form, setForm] = useState({
    nombre: "",
    rol: "docente" as MentorRole,
    especialidad: "",
    institucion: "",
    biografia: "",
    fotoUrl: "",
    linkedinUrl: "",
    instagramUrl: "",
    sitioWebUrl: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const res = await createPublicMentorAction(form);
      if (res.ok) {
        toast.success(res.message);
        setOpen(false);
        setForm({
          nombre: "",
          rol: "docente",
          especialidad: "",
          institucion: "",
          biografia: "",
          fotoUrl: "",
          linkedinUrl: "",
          instagramUrl: "",
          sitioWebUrl: "",
        });
      } else {
        toast.error(res.message);
      }
    });
  };

  return (
    <div className="flex flex-col gap-4">
      {canEdit && (
        <div className="flex justify-end">
          <Button type="button" onClick={() => setOpen(true)} className="h-11 gap-2 rounded-xl font-semibold">
            <Plus aria-hidden="true" className="size-4" />
            Nuevo mentor o jurado
          </Button>
        </div>
      )}
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        {mentors.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">No hay perfiles cargados en el directorio.</p>
        ) : (
          <ul className="divide-y divide-border-soft">
            {mentors.map((m) => (
              <li key={m.mentor_publico_id} className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-foreground">{m.nombre}</p>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-xs font-bold",
                        m.rol === "jurado"
                          ? "bg-danger-tint text-danger-foreground"
                          : "bg-blue-100 text-info-foreground",
                      )}
                    >
                      {MENTOR_ROLE_LABELS[m.rol]}
                    </span>
                  </div>
                  <p className="text-sm text-primary">{m.especialidad}</p>
                  <p className="text-xs text-muted-foreground">
                    {m.institucion ?? "CIE-U"} · {m.foto_url ? "Con foto" : "Recuadro temporal de foto"}
                  </p>
                </div>
                {canEdit && (
                  <div className="flex items-center gap-3">
                    <ToggleSwitch
                      checked={m.activo}
                      disabled={pending}
                      label={`Mostrar a ${m.nombre}`}
                      onCheckedChange={(next: boolean) =>
                        start(async () => {
                          const r = await togglePublicMentorAction(m.mentor_publico_id, next);
                          if (r.ok) toast.success(r.message);
                          else toast.error(r.message);
                        })
                      }
                    />
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      disabled={pending}
                      aria-label={`Eliminar a ${m.nombre}`}
                      onClick={() =>
                        start(async () => {
                          const r = await deletePublicMentorAction(m.mentor_publico_id);
                          if (r.ok) toast.success(r.message);
                          else toast.error(r.message);
                        })
                      }
                    >
                      <Trash2 className="size-4 text-muted-foreground" />
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-[460px]">
          <SheetHeader className="border-b border-border pb-4">
            <SheetTitle className="font-heading text-xl font-bold">Nuevo mentor o jurado</SheetTitle>
            <SheetDescription>Aparecerá en el directorio público de la landing con sus redes sociales.</SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6">
            <Field label="Nombre completo">
              {(id) => (
                <input
                  id={id}
                  required
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  className={inputClass}
                />
              )}
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Tipo de perfil">
                {(id) => (
                  <select
                    id={id}
                    value={form.rol}
                    onChange={(e) => setForm({ ...form, rol: e.target.value as MentorRole })}
                    className={inputClass}
                  >
                    <option value="docente">Docente especialista</option>
                    <option value="jurado">Jurado especialista</option>
                  </select>
                )}
              </Field>
              <Field label="Institución">
                {(id) => (
                  <input
                    id={id}
                    value={form.institucion}
                    placeholder="FCEE · UAGRM"
                    onChange={(e) => setForm({ ...form, institucion: e.target.value })}
                    className={inputClass}
                  />
                )}
              </Field>
            </div>
            <Field label="Especialidad">
              {(id) => (
                <input
                  id={id}
                  required
                  value={form.especialidad}
                  placeholder="Finanzas, producto digital, marketing..."
                  onChange={(e) => setForm({ ...form, especialidad: e.target.value })}
                  className={inputClass}
                />
              )}
            </Field>
            <Field label="Biografía breve">
              {(id) => (
                <textarea
                  id={id}
                  value={form.biografia}
                  onChange={(e) => setForm({ ...form, biografia: e.target.value })}
                  className={textareaClass}
                />
              )}
            </Field>
            <Field label="URL de fotografía (opcional — si se deja vacío muestra recuadro)">
              {(id) => (
                <input
                  id={id}
                  type="url"
                  value={form.fotoUrl}
                  placeholder="https://..."
                  onChange={(e) => setForm({ ...form, fotoUrl: e.target.value })}
                  className={inputClass}
                />
              )}
            </Field>
            <Field label="LinkedIn (opcional)">
              {(id) => (
                <input
                  id={id}
                  type="url"
                  value={form.linkedinUrl}
                  placeholder="https://linkedin.com/in/..."
                  onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                  className={inputClass}
                />
              )}
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Instagram (opcional)">
                {(id) => (
                  <input
                    id={id}
                    type="url"
                    value={form.instagramUrl}
                    placeholder="https://instagram.com/..."
                    onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
                    className={inputClass}
                  />
                )}
              </Field>
              <Field label="Sitio web (opcional)">
                {(id) => (
                  <input
                    id={id}
                    type="url"
                    value={form.sitioWebUrl}
                    placeholder="https://..."
                    onChange={(e) => setForm({ ...form, sitioWebUrl: e.target.value })}
                    className={inputClass}
                  />
                )}
              </Field>
            </div>
            <Button type="submit" disabled={pending} className="h-12 gap-2 rounded-xl font-bold">
              {pending && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
              Guardar perfil
            </Button>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}

// --- Aliados institucionales ---------------------------------------------------------

export function AlliesAdminList({ allies, canEdit }: { allies: Ally[]; canEdit: boolean }) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const [form, setForm] = useState({
    nombre: "",
    tipo: "entidad" as AllyType,
    descripcion: "",
    logoUrl: "",
    sitioWebUrl: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const res = await createAllyAction(form);
      if (res.ok) {
        toast.success(res.message);
        setOpen(false);
        setForm({ nombre: "", tipo: "entidad", descripcion: "", logoUrl: "", sitioWebUrl: "" });
      } else {
        toast.error(res.message);
      }
    });
  };

  return (
    <div className="flex flex-col gap-4">
      {canEdit && (
        <div className="flex justify-end">
          <Button type="button" onClick={() => setOpen(true)} className="h-11 gap-2 rounded-xl font-semibold">
            <Plus aria-hidden="true" className="size-4" />
            Nuevo aliado institucional
          </Button>
        </div>
      )}
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        {allies.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">No hay aliados institucionales registrados.</p>
        ) : (
          <ul className="divide-y divide-border-soft">
            {allies.map((a) => (
              <li key={a.aliado_id} className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-foreground">{a.nombre}</p>
                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-ink-2">
                      {ALLY_TYPE_LABELS[a.tipo]}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {a.logo_url ? "Con logotipo" : "Recuadro temporal de logotipo"}
                    {a.descripcion ? ` · ${a.descripcion}` : ""}
                  </p>
                </div>
                {canEdit && (
                  <div className="flex items-center gap-3">
                    <ToggleSwitch
                      checked={a.activo}
                      disabled={pending}
                      label={`Mostrar ${a.nombre}`}
                      onCheckedChange={(next: boolean) =>
                        start(async () => {
                          const r = await toggleAllyAction(a.aliado_id, next);
                          if (r.ok) toast.success(r.message);
                          else toast.error(r.message);
                        })
                      }
                    />
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      disabled={pending}
                      aria-label={`Eliminar ${a.nombre}`}
                      onClick={() =>
                        start(async () => {
                          const r = await deleteAllyAction(a.aliado_id);
                          if (r.ok) toast.success(r.message);
                          else toast.error(r.message);
                        })
                      }
                    >
                      <Trash2 className="size-4 text-muted-foreground" />
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-[460px]">
          <SheetHeader className="border-b border-border pb-4">
            <SheetTitle className="font-heading text-xl font-bold">Nuevo aliado institucional</SheetTitle>
            <SheetDescription>Aparecerá en el carrusel de entidades colaboradoras y ONGs de la portada.</SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6">
            <Field label="Nombre de la entidad u ONG">
              {(id) => (
                <input
                  id={id}
                  required
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  className={inputClass}
                />
              )}
            </Field>
            <Field label="Tipo">
              {(id) => (
                <select
                  id={id}
                  value={form.tipo}
                  onChange={(e) => setForm({ ...form, tipo: e.target.value as AllyType })}
                  className={inputClass}
                >
                  {(Object.entries(ALLY_TYPE_LABELS) as [AllyType, string][]).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field label="URL del logotipo (opcional — vacío muestra recuadro)">
              {(id) => (
                <input
                  id={id}
                  type="url"
                  value={form.logoUrl}
                  placeholder="https://..."
                  onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                  className={inputClass}
                />
              )}
            </Field>
            <Field label="Sitio web (opcional)">
              {(id) => (
                <input
                  id={id}
                  type="url"
                  value={form.sitioWebUrl}
                  placeholder="https://..."
                  onChange={(e) => setForm({ ...form, sitioWebUrl: e.target.value })}
                  className={inputClass}
                />
              )}
            </Field>
            <Field label="Descripción corta (opcional)">
              {(id) => (
                <input
                  id={id}
                  value={form.descripcion}
                  onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                  className={inputClass}
                />
              )}
            </Field>
            <Button type="submit" disabled={pending} className="h-12 gap-2 rounded-xl font-bold">
              {pending && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
              Guardar aliado
            </Button>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}

// --- Vitrina sectorial ---------------------------------------------------------------

export function ShowcaseAdminList({
  projects,
  canEdit,
}: {
  projects: ShowcaseProject[];
  canEdit: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const [form, setForm] = useState({
    nombre: "",
    sector: "tecnologica" as EcosystemSector,
    subsector: "",
    resumen: "",
    etapa: "Incubación",
    equipo: "FCEE · UAGRM",
    imagenUrl: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const res = await createShowcaseProjectAction(form);
      if (res.ok) {
        toast.success(res.message);
        setOpen(false);
        setForm({
          nombre: "",
          sector: "tecnologica",
          subsector: "",
          resumen: "",
          etapa: "Incubación",
          equipo: "FCEE · UAGRM",
          imagenUrl: "",
        });
      } else {
        toast.error(res.message);
      }
    });
  };

  return (
    <div className="flex flex-col gap-4">
      {canEdit && (
        <div className="flex justify-end">
          <Button type="button" onClick={() => setOpen(true)} className="h-11 gap-2 rounded-xl font-semibold">
            <Plus aria-hidden="true" className="size-4" />
            Nuevo proyecto en vitrina
          </Button>
        </div>
      )}
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        {projects.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">No hay proyectos publicados en la vitrina.</p>
        ) : (
          <ul className="divide-y divide-border-soft">
            {projects.map((p) => {
              const sec = SECTOR_BY_KEY[p.sector];
              return (
                <li key={p.proyecto_vitrina_id} className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-foreground">{p.nombre}</p>
                      <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", sec.pillClass)}>
                        {sec.shortLabel}
                      </span>
                      {p.subsector && <span className="text-xs text-muted-foreground">{p.subsector}</span>}
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{p.resumen}</p>
                  </div>
                  {canEdit && (
                    <div className="flex items-center gap-3">
                      <ToggleSwitch
                        checked={p.activo}
                        disabled={pending}
                        label={`Mostrar ${p.nombre}`}
                        onCheckedChange={(next: boolean) =>
                          start(async () => {
                            const r = await toggleShowcaseProjectAction(p.proyecto_vitrina_id, next);
                            if (r.ok) toast.success(r.message);
                            else toast.error(r.message);
                          })
                        }
                      />
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        disabled={pending}
                        aria-label={`Eliminar ${p.nombre}`}
                        onClick={() =>
                          start(async () => {
                            const r = await deleteShowcaseProjectAction(p.proyecto_vitrina_id);
                            if (r.ok) toast.success(r.message);
                            else toast.error(r.message);
                          })
                        }
                      >
                        <Trash2 className="size-4 text-muted-foreground" />
                      </Button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-[460px]">
          <SheetHeader className="border-b border-border pb-4">
            <SheetTitle className="font-heading text-xl font-bold">Nuevo proyecto de vitrina</SheetTitle>
            <SheetDescription>Visible en la sección de filtros sectoriales de la portada pública.</SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6">
            <Field label="Nombre del proyecto">
              {(id) => (
                <input
                  id={id}
                  required
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  className={inputClass}
                />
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
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Subsector (opcional)">
                {(id) => (
                  <input
                    id={id}
                    value={form.subsector}
                    placeholder="Cafetería, IoT, moda..."
                    onChange={(e) => setForm({ ...form, subsector: e.target.value })}
                    className={inputClass}
                  />
                )}
              </Field>
              <Field label="Etapa">
                {(id) => (
                  <input
                    id={id}
                    value={form.etapa}
                    onChange={(e) => setForm({ ...form, etapa: e.target.value })}
                    className={inputClass}
                  />
                )}
              </Field>
            </div>
            <Field label="Resumen">
              {(id) => (
                <textarea
                  id={id}
                  required
                  value={form.resumen}
                  onChange={(e) => setForm({ ...form, resumen: e.target.value })}
                  className={textareaClass}
                />
              )}
            </Field>
            <Field label="URL de foto (opcional — vacío muestra recuadro)">
              {(id) => (
                <input
                  id={id}
                  type="url"
                  value={form.imagenUrl}
                  placeholder="https://..."
                  onChange={(e) => setForm({ ...form, imagenUrl: e.target.value })}
                  className={inputClass}
                />
              )}
            </Field>
            <Button type="submit" disabled={pending} className="h-12 gap-2 rounded-xl font-bold">
              {pending && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
              Publicar proyecto
            </Button>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
