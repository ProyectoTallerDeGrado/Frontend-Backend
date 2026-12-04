import Link from "next/link";

import { APPLY_STEPS, CTA } from "../content";
import { Container, PathNode, SectionHeading } from "./primitives";

/**
 * «Cómo postular» como línea de tiempo horizontal sobre navy: la línea coral que sale del «TÚ.» baja por el nodo
 * del título (`apply-path.tsx`), corre de izquierda a derecha por encima de los tres pasos encendiendo cada nodo,
 * baja por la derecha y termina en «Postula tu emprendimiento»: hasta entonces el botón está «apagado» (solo borde
 * coral) y, cuando la línea le llega (`data-lit`), se enciende en coral con letras blancas. En celular los pasos se
 * apilan y la línea baja por la izquierda hasta el botón.
 */
export function ApplySteps() {
  return (
    <section id="postular" aria-labelledby="postular-title" className="scroll-mt-20 pt-28 pb-24 text-white sm:pt-32">
      <Container>
        <div className="relative pl-12 sm:pl-20">
          <PathNode className="top-[.9rem] left-0 sm:top-[1.1rem]" />
          <SectionHeading id="postular-title" className="max-w-[14ch]">
            Postular es sencillo.
          </SectionHeading>
        </div>

        <ol data-path-row className="mt-14 grid gap-6 pl-12 sm:mt-16 sm:pl-20 md:mt-24 md:grid-cols-3 md:gap-8">
          {APPLY_STEPS.map((step, i) => (
            <li key={step.title} className="relative md:pt-12">
              {/* En celular el nodo va a la izquierda del paso; desde `md`, sobre la línea horizontal. */}
              <PathNode className="top-8 -left-12 sm:-left-20 md:top-0 md:left-8 md:-translate-y-1/2" />
              <div className="h-full rounded-2xl border border-white/10 bg-white/[.04] p-6 sm:p-7">
                <span aria-hidden="true" className="font-heading text-sm font-semibold text-accent-bright">
                  Paso {i + 1}
                </span>
                <h3 className="mt-2 font-heading text-xl font-semibold tracking-[-.01em]">{step.title}</h3>
                <p className="mt-2 max-w-[48ch] text-[16px] leading-relaxed text-on-navy-muted">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-12 flex pl-12 sm:pl-20 md:mt-14 md:justify-end">
          <Link
            href="/apply"
            data-path-end
            className="inline-flex min-h-14 items-center rounded-xl border-2 border-accent-bright px-7 text-base font-bold text-white/75 outline-none transition-[background-color,color,box-shadow] duration-500 hover:bg-accent-bright/10 focus-visible:ring-4 focus-visible:ring-white/50 data-[lit=true]:bg-accent-bright data-[lit=true]:text-white data-[lit=true]:shadow-glow-accent data-[lit=true]:hover:brightness-95"
          >
            {CTA.apply}
          </Link>
        </div>
      </Container>
    </section>
  );
}
