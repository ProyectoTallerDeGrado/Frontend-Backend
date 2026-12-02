import type { Metadata } from "next";

import { NoAccess } from "@/components/layout/no-access";
import { PageHeader } from "@/components/layout/page-header";
import { hasPermission, requireSession } from "@/features/auth";
import { BroadcastScreen, getBroadcastOverview } from "@/features/notifications";
import { listStages, listVentureOptions } from "@/features/ventures";

export const metadata: Metadata = { title: "Notificaciones móviles · CIE-U" };

export default async function NotificationsPage() {
  const user = await requireSession();
  if (!hasPermission(user, "config:consulta")) return <NoAccess section="Notificaciones móviles" />;

  const [overview, stages, ventures] = await Promise.all([
    getBroadcastOverview(),
    listStages(),
    listVentureOptions(),
  ]);

  return (
    <>
      <PageHeader
        title="Notificaciones móviles"
        subtitle="Envía noticias y avisos directos al celular de los emprendedores eligiendo la expresión de Foki."
      />
      <BroadcastScreen
        overview={overview}
        stages={stages.filter((s) => s.estado === "activa").map((s) => ({ id: s.etapa_id, name: s.nombre }))}
        ventures={ventures}
        canSend={hasPermission(user, "config:modificacion")}
      />
    </>
  );
}
