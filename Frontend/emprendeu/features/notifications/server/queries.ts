import "server-only";

import { authedFetch } from "@/features/auth";

import { broadcastOverviewSchema } from "../schemas/notification-schemas";
import type { BroadcastOverview } from "../types";

/** Dispositivos push registrados y últimos avisos manuales enviados a celulares. */
export async function getBroadcastOverview(): Promise<BroadcastOverview> {
  const data = await authedFetch("/notifications/broadcasts");
  return broadcastOverviewSchema.parse(data);
}
