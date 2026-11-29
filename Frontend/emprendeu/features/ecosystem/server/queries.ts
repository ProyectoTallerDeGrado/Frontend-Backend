import "server-only";

import { authedFetch } from "@/features/auth";
import { apiFetch } from "@/lib/api-client";

import {
  allySchema,
  fairRegistrationSchema,
  fairStatsSchema,
  publicActivitySchema,
  publicEcosystemSchema,
  publicMentorSchema,
  showcaseProjectSchema,
} from "../schemas/ecosystem-schemas";
import type {
  Ally,
  FairRegistration,
  FairStats,
  PublicActivity,
  PublicEcosystem,
  PublicMentor,
  ShowcaseProject,
} from "../types";

/**
 * Datos públicos de la landing. Si el backend no responde a tiempo, devuelve `null` para que
 * la portada siga funcionando con sus datos de respaldo.
 */
export async function getPublicEcosystem(): Promise<PublicEcosystem | null> {
  try {
    return publicEcosystemSchema.parse(await apiFetch("/ecosystem/public", { timeoutMs: 2500 }));
  } catch {
    return null;
  }
}

export async function listPublicMentors(): Promise<PublicMentor[]> {
  return publicMentorSchema.array().parse(await authedFetch("/ecosystem/mentors"));
}

export async function listAllies(): Promise<Ally[]> {
  return allySchema.array().parse(await authedFetch("/ecosystem/allies"));
}

export async function listShowcaseProjects(): Promise<ShowcaseProject[]> {
  return showcaseProjectSchema.array().parse(await authedFetch("/ecosystem/showcase"));
}

export async function listPublicActivities(): Promise<PublicActivity[]> {
  return publicActivitySchema.array().parse(await authedFetch("/ecosystem/activities"));
}

export async function listFairRegistrations(filters?: {
  actividadId?: number;
  sector?: string;
}): Promise<FairRegistration[]> {
  const qs = new URLSearchParams();
  if (filters?.actividadId) qs.set("actividad_id", String(filters.actividadId));
  if (filters?.sector) qs.set("sector", filters.sector);
  const suffix = qs.size > 0 ? `?${qs.toString()}` : "";
  return fairRegistrationSchema.array().parse(await authedFetch(`/ecosystem/fairs/registrations${suffix}`));
}

export async function getFairStats(): Promise<FairStats> {
  return fairStatsSchema.parse(await authedFetch("/ecosystem/fairs/stats"));
}
