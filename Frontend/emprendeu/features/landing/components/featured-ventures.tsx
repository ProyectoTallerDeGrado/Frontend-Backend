import type { ShowcaseProject } from "@/features/ecosystem";

import { FEATURED } from "../content";
import { Container, SectionHeading } from "./primitives";
import { ScrollReveal } from "./scroll-reveal";
import { VenturesGrid } from "./ventures-grid";

/**
 * «Emprendedores destacados»: la vitrina del ecosistema (`proyectos`, administrada desde el panel; si no hay,
 * los de respaldo de `content.ts`) como una cuadrícula de marcas separadas por líneas finas que se dibujan al
 * entrar en pantalla. Al pasar el cursor (o tocar) una marca, el resto se atenúa y salta una tarjeta inclinada
 * con el proyecto, que sigue al cursor (`VenturesGrid`).
 */
export function FeaturedVentures({ projects }: { projects: ShowcaseProject[] }) {
  const shown = projects.filter((p) => p.activo).slice(0, 9);
  if (shown.length === 0) return null;

  return (
    <section
      id="destacados"
      aria-labelledby="destacados-title"
      className="scroll-mt-20 overflow-x-clip border-t border-white/10 bg-navy-950 py-20 text-white sm:py-24"
    >
      <Container>
        <ScrollReveal>
          <div data-reveal className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <span className="text-sm font-semibold tracking-[.14em] text-sky uppercase">{FEATURED.label}</span>
            <SectionHeading id="destacados-title" size="md" className="mt-4">
              {FEATURED.title}
            </SectionHeading>
            <p className="mt-5 max-w-[52ch] text-lg leading-relaxed text-on-navy-muted">{FEATURED.lead}</p>
            <p className="mt-6 text-xs font-semibold tracking-[.14em] text-on-navy-faint uppercase">{FEATURED.hint}</p>
          </div>
          <VenturesGrid projects={shown} />
        </ScrollReveal>
      </Container>
    </section>
  );
}
