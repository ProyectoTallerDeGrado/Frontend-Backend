"use server";

import { revalidatePath } from "next/cache";

import { authedFetch } from "@/features/auth";
import { ApiError, apiFetch } from "@/lib/api-client";

import {
  fairRegistrationInputSchema,
  fairRegistrationReceivedSchema,
} from "../schemas/ecosystem-schemas";
import type {
  ActivityModality,
  ActivityScope,
  ActivityType,
  AllyType,
  EcosystemMutationResult,
  EcosystemSector,
  FairRegisterResult,
  FairStatus,
  MentorRole,
} from "../types";

const opt = (value?: string) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

/** Registro público rápido a una feria abierta (sin sesión). */
export async function registerFairAction(input: {
  actividadId: number;
  nombreEmprendimiento: string;
  sector: EcosystemSector;
  nombreContacto: string;
  email: string;
  telefono?: string;
  origen: "uagrm" | "egresado" | "externo";
  descripcionProducto?: string;
  requiereEnergia: boolean;
}): Promise<FairRegisterResult> {
  const parsed = fairRegistrationInputSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      if (!(key in fieldErrors)) fieldErrors[key] = issue.message;
    }
    return { ok: false, message: "Revisa los campos marcados.", fieldErrors };
  }

  try {
    const receipt = fairRegistrationReceivedSchema.parse(
      await apiFetch(`/ecosystem/fairs/${parsed.data.actividadId}/register`, {
        method: "POST",
        body: {
          nombre_emprendimiento: parsed.data.nombreEmprendimiento,
          sector: parsed.data.sector,
          nombre_contacto: parsed.data.nombreContacto,
          email: parsed.data.email,
          telefono: opt(parsed.data.telefono),
          origen: parsed.data.origen,
          descripcion_producto: opt(parsed.data.descripcionProducto),
          requiere_energia: parsed.data.requiereEnergia,
        },
      }),
    );
    revalidatePath("/");
    revalidatePath("/ecosystem");
    return { ok: true, receipt };
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.code === "fair_registration_duplicate") {
        return {
          ok: false,
          message: "Ese correo ya tiene una inscripción activa en esta feria.",
          fieldErrors: { email: "Ya registraste este correo en esta feria." },
        };
      }
      if (error.code === "fair_full") {
        return { ok: false, message: "Los cupos para esta feria ya se completaron." };
      }
      if (error.code === "fair_registration_closed") {
        return { ok: false, message: "El registro para esta feria está cerrado." };
      }
      if (error.code === "rate_limited") {
        return { ok: false, message: "Demasiados intentos seguidos. Espera unos minutos." };
      }
      if (error.code === "ecosystem_item_not_found") {
        return {
          ok: false,
          message: "Esta feria aún es de vista previa o ya no está disponible. Confirma su publicación en el panel.",
        };
      }
    }
    return { ok: false, message: "No se pudo enviar tu inscripción. Intenta nuevamente." };
  }
}

function handleAdminError(error: unknown, fallback: string): EcosystemMutationResult {
  if (error instanceof ApiError) {
    if (error.status === 403) return { ok: false, message: "No tienes permiso para modificar el portal del ecosistema." };
    if (error.code === "invalid_date_range") return { ok: false, message: "La fecha de fin no puede ser anterior al inicio." };
    return { ok: false, message: error.message || fallback };
  }
  return { ok: false, message: fallback };
}

function revalidateEcosystem() {
  revalidatePath("/");
  revalidatePath("/ecosystem");
}

// --- Mentores públicos ---------------------------------------------------------------

export async function createPublicMentorAction(input: {
  nombre: string;
  rol: MentorRole;
  especialidad: string;
  institucion?: string;
  biografia?: string;
  fotoUrl?: string;
  linkedinUrl?: string;
  instagramUrl?: string;
  sitioWebUrl?: string;
  orden?: number;
}): Promise<EcosystemMutationResult> {
  if (input.nombre.trim().length < 2 || input.especialidad.trim().length < 2) {
    return { ok: false, message: "Ingresa el nombre y la especialidad." };
  }
  try {
    await authedFetch("/ecosystem/mentors", {
      method: "POST",
      body: {
        nombre: input.nombre.trim(),
        rol: input.rol,
        especialidad: input.especialidad.trim(),
        institucion: opt(input.institucion),
        biografia: opt(input.biografia),
        foto_url: opt(input.fotoUrl),
        linkedin_url: opt(input.linkedinUrl),
        instagram_url: opt(input.instagramUrl),
        sitio_web_url: opt(input.sitioWebUrl),
        orden: input.orden ?? 0,
      },
    });
    revalidateEcosystem();
    return { ok: true, message: "Mentor agregado al directorio público." };
  } catch (error) {
    return handleAdminError(error, "No se pudo registrar al mentor.");
  }
}

export async function togglePublicMentorAction(id: number, activo: boolean): Promise<EcosystemMutationResult> {
  try {
    await authedFetch(`/ecosystem/mentors/${id}`, { method: "PATCH", body: { activo } });
    revalidateEcosystem();
    return { ok: true, message: activo ? "Mentor visible en la portada." : "Mentor ocultado de la portada." };
  } catch (error) {
    return handleAdminError(error, "No se pudo actualizar al mentor.");
  }
}

export async function deletePublicMentorAction(id: number): Promise<EcosystemMutationResult> {
  try {
    await authedFetch(`/ecosystem/mentors/${id}`, { method: "DELETE" });
    revalidateEcosystem();
    return { ok: true, message: "Mentor eliminado del directorio." };
  } catch (error) {
    return handleAdminError(error, "No se pudo eliminar al mentor.");
  }
}

// --- Aliados institucionales ---------------------------------------------------------

export async function createAllyAction(input: {
  nombre: string;
  tipo: AllyType;
  descripcion?: string;
  logoUrl?: string;
  sitioWebUrl?: string;
  orden?: number;
}): Promise<EcosystemMutationResult> {
  if (input.nombre.trim().length < 2) return { ok: false, message: "Ingresa el nombre de la entidad aliada." };
  try {
    await authedFetch("/ecosystem/allies", {
      method: "POST",
      body: {
        nombre: input.nombre.trim(),
        tipo: input.tipo,
        descripcion: opt(input.descripcion),
        logo_url: opt(input.logoUrl),
        sitio_web_url: opt(input.sitioWebUrl),
        orden: input.orden ?? 0,
      },
    });
    revalidateEcosystem();
    return { ok: true, message: "Aliado institucional agregado." };
  } catch (error) {
    return handleAdminError(error, "No se pudo registrar el aliado.");
  }
}

export async function toggleAllyAction(id: number, activo: boolean): Promise<EcosystemMutationResult> {
  try {
    await authedFetch(`/ecosystem/allies/${id}`, { method: "PATCH", body: { activo } });
    revalidateEcosystem();
    return { ok: true, message: activo ? "Aliado visible en el carrusel." : "Aliado ocultado." };
  } catch (error) {
    return handleAdminError(error, "No se pudo actualizar el aliado.");
  }
}

export async function deleteAllyAction(id: number): Promise<EcosystemMutationResult> {
  try {
    await authedFetch(`/ecosystem/allies/${id}`, { method: "DELETE" });
    revalidateEcosystem();
    return { ok: true, message: "Aliado eliminado." };
  } catch (error) {
    return handleAdminError(error, "No se pudo eliminar el aliado.");
  }
}

// --- Vitrina sectorial ---------------------------------------------------------------

export async function createShowcaseProjectAction(input: {
  nombre: string;
  sector: EcosystemSector;
  subsector?: string;
  resumen: string;
  etapa?: string;
  equipo?: string;
  imagenUrl?: string;
  sitioWebUrl?: string;
  orden?: number;
}): Promise<EcosystemMutationResult> {
  if (input.nombre.trim().length < 2 || input.resumen.trim().length < 5) {
    return { ok: false, message: "Ingresa el nombre y un resumen del proyecto." };
  }
  try {
    await authedFetch("/ecosystem/showcase", {
      method: "POST",
      body: {
        nombre: input.nombre.trim(),
        sector: input.sector,
        subsector: opt(input.subsector),
        resumen: input.resumen.trim(),
        etapa: opt(input.etapa),
        equipo: opt(input.equipo),
        imagen_url: opt(input.imagenUrl),
        sitio_web_url: opt(input.sitioWebUrl),
        orden: input.orden ?? 0,
      },
    });
    revalidateEcosystem();
    return { ok: true, message: "Proyecto agregado a la vitrina sectorial." };
  } catch (error) {
    return handleAdminError(error, "No se pudo registrar el proyecto.");
  }
}

export async function toggleShowcaseProjectAction(id: number, activo: boolean): Promise<EcosystemMutationResult> {
  try {
    await authedFetch(`/ecosystem/showcase/${id}`, { method: "PATCH", body: { activo } });
    revalidateEcosystem();
    return { ok: true, message: activo ? "Proyecto visible en la vitrina." : "Proyecto ocultado." };
  } catch (error) {
    return handleAdminError(error, "No se pudo actualizar el proyecto.");
  }
}

export async function deleteShowcaseProjectAction(id: number): Promise<EcosystemMutationResult> {
  try {
    await authedFetch(`/ecosystem/showcase/${id}`, { method: "DELETE" });
    revalidateEcosystem();
    return { ok: true, message: "Proyecto eliminado de la vitrina." };
  } catch (error) {
    return handleAdminError(error, "No se pudo eliminar el proyecto.");
  }
}

// --- Actividades públicas y ferias ---------------------------------------------------

export async function createPublicActivityAction(input: {
  titulo: string;
  tipo: ActivityType;
  alcance: ActivityScope;
  fechaInicio: string;
  fechaFin?: string;
  lugar?: string;
  modalidad: ActivityModality;
  descripcion?: string;
  enlaceExterno?: string;
  registroFeriaAbierto: boolean;
  cupos?: number | null;
}): Promise<EcosystemMutationResult> {
  if (input.titulo.trim().length < 3 || !input.fechaInicio) {
    return { ok: false, message: "Ingresa título y fecha de inicio." };
  }
  try {
    await authedFetch("/ecosystem/activities", {
      method: "POST",
      body: {
        titulo: input.titulo.trim(),
        tipo: input.tipo,
        alcance: input.alcance,
        fecha_inicio: input.fechaInicio,
        fecha_fin: opt(input.fechaFin),
        lugar: opt(input.lugar),
        modalidad: input.modalidad,
        descripcion: opt(input.descripcion),
        enlace_externo: opt(input.enlaceExterno),
        registro_feria_abierto: input.tipo === "feria" ? input.registroFeriaAbierto : false,
        cupos: input.tipo === "feria" && input.cupos ? input.cupos : null,
      },
    });
    revalidateEcosystem();
    return { ok: true, message: "Actividad publicada en el calendario." };
  } catch (error) {
    return handleAdminError(error, "No se pudo crear la actividad.");
  }
}

export async function toggleFairOpenAction(
  id: number,
  registroFeriaAbierto: boolean,
): Promise<EcosystemMutationResult> {
  try {
    await authedFetch(`/ecosystem/activities/${id}`, {
      method: "PATCH",
      body: { registro_feria_abierto: registroFeriaAbierto },
    });
    revalidateEcosystem();
    return {
      ok: true,
      message: registroFeriaAbierto ? "Inscripción a feria abierta." : "Inscripción a feria cerrada.",
    };
  } catch (error) {
    return handleAdminError(error, "No se pudo actualizar la feria.");
  }
}

export async function deletePublicActivityAction(id: number): Promise<EcosystemMutationResult> {
  try {
    await authedFetch(`/ecosystem/activities/${id}`, { method: "DELETE" });
    revalidateEcosystem();
    return { ok: true, message: "Actividad retirada del calendario." };
  } catch (error) {
    return handleAdminError(error, "No se pudo retirar la actividad.");
  }
}

export async function updateFairRegistrationStatusAction(
  id: number,
  estado: FairStatus,
): Promise<EcosystemMutationResult> {
  try {
    await authedFetch(`/ecosystem/fairs/registrations/${id}`, {
      method: "PATCH",
      body: { estado },
    });
    revalidateEcosystem();
    return { ok: true, message: `Inscripción marcada como ${estado}.` };
  } catch (error) {
    return handleAdminError(error, "No se pudo actualizar la inscripción.");
  }
}
