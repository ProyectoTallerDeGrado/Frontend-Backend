import type { Metadata } from "next";

import { EcosystemScreen } from "@/features/ecosystem";

export const metadata: Metadata = { title: "Portal del ecosistema · CIE-U" };

export default async function EcosystemPage({ searchParams }: PageProps<"/ecosystem">) {
  const { tab } = await searchParams;
  return <EcosystemScreen tab={typeof tab === "string" ? tab : undefined} />;
}
