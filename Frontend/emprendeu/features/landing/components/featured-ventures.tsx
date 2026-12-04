import type { ShowcaseProject } from "@/features/ecosystem";

import { FeaturedBridge } from "./featured-bridge";
import { Container } from "./primitives";
import { ScrollReveal } from "./scroll-reveal";
import { VenturesGrid } from "./ventures-grid";

/**
 * «Emprendedores destacados». Empieza con el puente desde «El camino» (`FeaturedBridge`): la línea coral sigue,
 * termina en un nodo que se vuelve un círculo blanco con el título y cubre la pantalla. Sobre ese blanco sigue la
 * vitrina del ecosistema (`proyectos`, administrada desde el panel; si no hay, los de respaldo de `content.ts`):
 * la cuadrícula de marcas con su tarjeta al pasar el cursor (`VenturesGrid`). En escritorio con movimiento la
 * cuadrícula sube sobre el final del escenario fijado (`-mt-[46vh]`), así entra apenas el blanco cubre todo.
 */
export function FeaturedVentures({ projects }: { projects: ShowcaseProject[] }) {
  const shown = projects.filter((p) => p.activo).slice(0, 9);
  if (shown.length === 0) return null;

  return (
    <section id="destacados" aria-labelledby="destacados-title" className="scroll-mt-0 overflow-x-clip bg-white text-navy-950">
      <FeaturedBridge />
      <div className="relative z-10 bg-white pt-6 pb-20 sm:pb-24 lg:motion-safe:-mt-[46vh]">
        <Container>
          <ScrollReveal>
            <VenturesGrid projects={shown} />
          </ScrollReveal>
        </Container>
      </div>
    </section>
  );
}
