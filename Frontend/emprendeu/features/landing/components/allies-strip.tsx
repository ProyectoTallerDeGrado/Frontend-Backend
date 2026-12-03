import type { Ally } from "@/features/ecosystem";
import { ALLY_TYPE_LABELS, initialsOf } from "@/lib/ecosystem";

import { ALLIES_STRIP } from "../content";
import { Container } from "./primitives";

function AllyChip({ ally }: { ally: Ally }) {
  const inner = (
    <>
      <span className="flex size-12 shrink-0 items-center justify-center rounded-full border border-border bg-surface-head">
        {ally.logo_url ? (
          // eslint-disable-next-line @next/next/no-img-element -- Logotipos externos administrables desde el panel.
          <img src={ally.logo_url} alt="" className="size-8 object-contain" />
        ) : (
          <span aria-hidden="true" className="font-heading text-sm font-semibold text-primary">
            {initialsOf(ally.nombre)}
          </span>
        )}
      </span>
      <span className="leading-tight">
        <span className="block text-[15px] font-semibold whitespace-nowrap text-ink-2">{ally.nombre}</span>
        <span className="block text-xs whitespace-nowrap text-muted-foreground">{ALLY_TYPE_LABELS[ally.tipo]}</span>
      </span>
    </>
  );
  const classes =
    "flex items-center gap-3 rounded-full py-1 pr-4 pl-1 outline-none transition-colors hover:bg-surface-head focus-visible:ring-3 focus-visible:ring-primary/40";

  if (!ally.sitio_web_url) return <div className={classes}>{inner}</div>;
  return (
    <a href={ally.sitio_web_url} target="_blank" rel="noopener noreferrer" className={classes}>
      {inner}
    </a>
  );
}

/**
 * Aliados: franja delgada bajo el hero. La lista se desplaza en bucle (CSS, dos copias; la segunda se oculta
 * a lectores de pantalla), se detiene al pasar el cursor y con «Pausar animaciones». Con «reducir
 * movimiento» queda quieta y en varias líneas. Los bordes se desvanecen con una máscara.
 */
export function AlliesStrip({ allies }: { allies: Ally[] }) {
  if (allies.length === 0) return null;

  return (
    <section id="aliados" aria-labelledby="aliados-title" className="border-b border-border bg-card py-10 sm:py-12">
      <Container>
        <h2 id="aliados-title" className="text-center text-sm font-semibold tracking-[.12em] text-muted-foreground uppercase">
          {ALLIES_STRIP.title}
        </h2>
      </Container>
      <div className="mt-7 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)] motion-reduce:[mask-image:none]">
        <div
          className="landing-marquee landing-ambient flex w-max gap-4 motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center"
          style={{ "--marquee-duration": `${Math.max(24, allies.length * 7)}s` } as React.CSSProperties}
        >
          {[0, 1].map((copy) => (
            <ul
              key={copy}
              aria-hidden={copy === 1 || undefined}
              inert={copy === 1 || undefined}
              className="flex shrink-0 gap-4 pr-4 motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:pr-0 [&[inert]]:motion-reduce:hidden"
            >
              {allies.map((ally) => (
                <li key={ally.aliado_id}>
                  <AllyChip ally={ally} />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
