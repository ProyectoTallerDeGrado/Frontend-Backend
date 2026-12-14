"use client";

import { useRunner } from "@/components/forms/form-bits";
import { Button } from "@/components/ui/button";

import { setKnowledgeOfflineAction } from "../server/actions";

export function KnowledgeOfflineButton({
  id, title, available,
}: {
  id: number;
  title: string;
  available: boolean;
}) {
  const { pending, run } = useRunner();
  const label = available ? "Retirar de la app" : "Publicar en la app";
  return (
    <Button
      type="button"
      variant="outline"
      disabled={pending}
      aria-label={`${label}: ${title}`}
      onClick={() => run(() => setKnowledgeOfflineAction(id, !available))}
      className="min-h-11 whitespace-nowrap"
    >
      {label}
    </Button>
  );
}
