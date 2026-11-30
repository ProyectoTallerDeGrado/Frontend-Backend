import type { z } from "zod";

import type {
  broadcastHistoryItemSchema,
  broadcastInputSchema,
  broadcastOverviewSchema,
  broadcastResultSchema,
} from "./schemas/notification-schemas";

export type BroadcastInput = z.infer<typeof broadcastInputSchema>;
export type BroadcastResult = z.infer<typeof broadcastResultSchema>;
export type BroadcastHistoryItem = z.infer<typeof broadcastHistoryItemSchema>;
export type BroadcastOverview = z.infer<typeof broadcastOverviewSchema>;
export type BroadcastActionResult = { ok: true; message: string; result: BroadcastResult } | { ok: false; message: string };
