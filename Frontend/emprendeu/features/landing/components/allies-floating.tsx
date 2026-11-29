import type { Ally } from "@/features/ecosystem";
import { ALLY_TYPE_LABELS, initialsOf } from "@/lib/ecosystem";

import { FloatingElements } from "@/components/ui/floating-elements";

import { Container } from "./primitives";

function AllyBadge({ ally }: { ally: Ally }) {
  const inner = (
    <>
      <span className="relative flex size-32 items-center justify-center rounded-full border border-border bg-surface-head shadow-raised transition duration-500 ease-in-out group-hover:scale-105 sm:size-36">
        {ally.logo_url ? (
          // eslint-disable-next-line @next/next/no-img-element -- Logotipos externos administrables desde el panel.
          <img src={ally.logo_url} alt={`Logotipo de ${ally.nombre}`} className="size-20 object-contain sm:size-24" />
        ) : (
          <span aria-hidden="true" className="font-heading text-3xl font-semibold tracking-tight text-primary">
            {initialsOf(ally.nombre)}
          </span>
        )}
      </span>
      <span className="mt-3 block max-w-[16ch] text-center text-sm font-semibold text-balance text-ink-2">
        {ally.nombre}
      </span>
      <span className="block text-center text-xs text-muted-foreground">{ALLY_TYPE_LABELS[ally.tipo]}</span>
    </>
  );

  const classes = "group flex flex-col items-center rounded-3xl outline-none focus-visible:ring-3 focus-visible:ring-primary/40";

  if (!ally.sitio_web_url) return <div className={classes}>{inner}</div>;
  return (
    <a href={ally.sitio_web_url} target="_blank" rel="noopener noreferrer" className={classes}>
      {inner}
    </a>
  );
}

/** Aliados institucionales: logos circulares que flotan con suavidad (se detienen con «Pausar animaciones»). */
export function AlliesFloating({ allies }: { allies: Ally[] }) {
  if (allies.length === 0) return null;

  return (
    <section id="aliados" aria-label="Aliados institucionales" className="border-b border-border bg-card">
      <Container className="flex justify-center">
        <FloatingElements
          title="Con el respaldo de entidades colaboradoras y ONGs"
          titleClassName="max-w-[24ch] text-center font-heading text-[clamp(28px,3.4vw,42px)] leading-[1.1] font-semibold tracking-[-.02em] text-balance text-navy-950"
          className="max-w-3xl py-20"
          gridClassName="gap-x-10 gap-y-12"
          animationConfig={{ maxDistance: 24, duration: 3500 }}
        >
          {allies.map((ally) => (
            <AllyBadge key={ally.aliado_id} ally={ally} />
          ))}
        </FloatingElements>
      </Container>
    </section>
  );
}
