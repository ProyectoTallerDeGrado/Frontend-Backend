import type { z } from "zod";

import type {
  activityModalitySchema,
  activityScopeSchema,
  activityTypeSchema,
  allySchema,
  allyTypeSchema,
  fairOriginSchema,
  fairRegistrationReceivedSchema,
  fairRegistrationSchema,
  fairStatsSchema,
  fairStatusSchema,
  mentorRoleSchema,
  publicActivitySchema,
  publicEcosystemSchema,
  publicMentorSchema,
  sectorSchema,
  showcaseProjectSchema,
} from "./schemas/ecosystem-schemas";

export type MentorRole = z.infer<typeof mentorRoleSchema>;
export type AllyType = z.infer<typeof allyTypeSchema>;
export type EcosystemSector = z.infer<typeof sectorSchema>;
export type ActivityType = z.infer<typeof activityTypeSchema>;
export type ActivityScope = z.infer<typeof activityScopeSchema>;
export type ActivityModality = z.infer<typeof activityModalitySchema>;
export type FairOrigin = z.infer<typeof fairOriginSchema>;
export type FairStatus = z.infer<typeof fairStatusSchema>;

export type PublicMentor = z.infer<typeof publicMentorSchema>;
export type Ally = z.infer<typeof allySchema>;
export type ShowcaseProject = z.infer<typeof showcaseProjectSchema>;
export type PublicActivity = z.infer<typeof publicActivitySchema>;
export type PublicEcosystem = z.infer<typeof publicEcosystemSchema>;
export type FairRegistrationReceived = z.infer<typeof fairRegistrationReceivedSchema>;
export type FairRegistration = z.infer<typeof fairRegistrationSchema>;
export type FairStats = z.infer<typeof fairStatsSchema>;

export type FairRegisterResult =
  | { ok: true; receipt: FairRegistrationReceived }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

export type EcosystemMutationResult =
  | { ok: true; message: string }
  | { ok: false; message: string };
