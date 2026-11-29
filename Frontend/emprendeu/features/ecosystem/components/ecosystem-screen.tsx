import Link from "next/link";

import { NoAccess } from "@/components/layout/no-access";
import { PageHeader } from "@/components/layout/page-header";
import { hasPermission, requireSession } from "@/features/auth";

import {
  getFairStats,
  listAllies,
  listFairRegistrations,
  listPublicActivities,
  listPublicMentors,
  listShowcaseProjects,
} from "../server/queries";
import {
  ActivitiesAdminList,
  AlliesAdminList,
  MentorsAdminList,
  ShowcaseAdminList,
} from "./ecosystem-lists";
import { FairsPanel } from "./fairs-panel";

const TABS = [
  { key: "ferias", label: "Ferias y estadísticas" },
  { key: "agenda", label: "Agenda pública" },
  { key: "mentores", label: "Mentores y jurados" },
  { key: "aliados", label: "Aliados" },
  { key: "vitrina", label: "Vitrina sectorial" },
] as const;

export async function EcosystemScreen({ tab }: { tab?: string }) {
  const user = await requireSession();
  if (user.rol === "emprendedor" || !hasPermission(user, "config:consulta")) {
    return <NoAccess section="Portal del ecosistema" />;
  }

  const current = TABS.find((t) => t.key === tab)?.key ?? "ferias";
  const canEdit = hasPermission(user, "config:modificacion");

  return (
    <>
      <PageHeader
        title="Portal del ecosistema"
        subtitle="Administra el directorio de mentores, aliados, vitrina por sectores, agenda pública y registro a ferias."
      />
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Secciones del portal del ecosistema">
          {TABS.map((t) => (
            <Link
              key={t.key}
              href={`/ecosystem?tab=${t.key}`}
              aria-current={t.key === current ? "true" : undefined}
              className={`inline-flex min-h-[46px] items-center rounded-xl border-[1.5px] px-5 text-[15px] font-semibold outline-none transition-all focus-visible:ring-3 focus-visible:ring-primary/30 ${t.key === current ? "border-primary bg-primary text-white" : "border-border-strong bg-card hover:bg-blue-50"}`}
            >
              {t.label}
            </Link>
          ))}
        </div>

        {current === "ferias" && (
          <FairsPanel
            stats={await getFairStats()}
            registrations={await listFairRegistrations()}
            canEdit={canEdit}
          />
        )}
        {current === "agenda" && (
          <ActivitiesAdminList activities={await listPublicActivities()} canEdit={canEdit} />
        )}
        {current === "mentores" && (
          <MentorsAdminList mentors={await listPublicMentors()} canEdit={canEdit} />
        )}
        {current === "aliados" && <AlliesAdminList allies={await listAllies()} canEdit={canEdit} />}
        {current === "vitrina" && (
          <ShowcaseAdminList projects={await listShowcaseProjects()} canEdit={canEdit} />
        )}
      </div>
    </>
  );
}
